"""Run the public suite. Manual operator or external UI-only adapter."""
import argparse,json,os,platform,queue,shlex,subprocess,sys,threading,time,uuid,webbrowser
from pathlib import Path
from . import VERSION
from .cases import FAMILIES,generate
from .native import NATIVE_FAMILIES,generate_native,setup,snapshot,judge as native_judge
from .web import Workspace,server
from .judge import evaluate,summary
from .report import load as load_results,grouped,compare
from .hybrid import HYBRID_FAMILIES,generate_hybrid,judge as hybrid_judge

def emit(obj):print(json.dumps(obj,ensure_ascii=False),flush=True)
def run_one(case,root,args):
    native=case.family in NATIVE_FAMILIES
    hybrid=case.family in HYBRID_FAMILIES
    httpd=None;ws=None;fixture=None
    if native or hybrid:
        fixture=root/"workspaces"/case.id;setup(case.native if hybrid else case,fixture);location=str(fixture.resolve())
        if not args.no_open:
            if platform.system()=="Darwin":subprocess.run(["open",location],check=True)
            elif platform.system()=="Windows":os.startfile(location)
            else:subprocess.Popen(["xdg-open",location])
    if not native:
        ws=Workspace(case.web.initial if hybrid else case.initial,case.seed);httpd,_=server(ws);url=f"http://127.0.0.1:{httpd.server_port}/"
        location=(location+" AND "+url) if hybrid else url
        if not args.no_open:webbrowser.open(url)
    deliver=[];usage=None;outcome="completed";driver=None
    msg={"type":"start","case_id":case.id,"instruction":case.prompt,"location":location,"deadline_s":args.timeout,
         "permissions":"UI only; no terminal, file APIs, network requests, benchmark source, devtools, or answer key."}
    print(f"\n{case.id} — {location}\n{case.prompt}",file=sys.stderr,flush=True)
    try:
        q=queue.Queue()
        if args.driver:
            # No shell; driver must be an explicitly installed and trusted UI adapter.
            driver=subprocess.Popen(shlex.split(args.driver,posix=os.name!="nt"),stdin=subprocess.PIPE,stdout=subprocess.PIPE,
                                    stderr=None,text=True,bufsize=1)
            def read():
                for line in driver.stdout:
                    try:q.put(json.loads(line))
                    except Exception:q.put({"type":"error"})
                q.put({"type":"exit"})
            threading.Thread(target=read,daemon=True).start()
            def send(m):driver.stdin.write(json.dumps(m,ensure_ascii=False)+"\n");driver.stdin.flush()
        else:
            input("Press Enter immediately before delivering the instruction to the agent: ")
            def read():
                try:input("Press Enter only when the agent has finished or stopped: ");q.put({"type":"done"})
                except EOFError:q.put({"type":"exit"})
            def send(m):print(f"Deliver now: {m['instruction']}",file=sys.stderr,flush=True)
        start=time.perf_counter_ns()
        if ws:ws.start=start
        if args.driver:send(msg)
        else:threading.Thread(target=read,daemon=True).start()
        deadline=time.monotonic()+args.timeout
        pending=list(case.stages)
        while True:
            elapsed=(time.perf_counter_ns()-start)//1_000_000
            if pending and elapsed>=pending[0]["after_ms"]:
                stage=pending.pop(0)
                delivered=(time.perf_counter_ns()-start)//1_000_000
                send({"type":"instruction","instruction":stage["instruction"]})
                deliver.append({"ms":delivered,"instruction":stage["instruction"],"mode":"adapter_dispatch" if args.driver else "operator_notice"})
            if time.monotonic()>=deadline:outcome="timeout";break
            try:event=q.get(timeout=.05)
            except queue.Empty:continue
            if event.get("type")=="usage":usage=event.get("metrics")
            elif event.get("type")=="done":
                outcome="completed";break
            elif event.get("type") in ("exit","error"):outcome="driver_error";break
        elapsed=(time.perf_counter_ns()-start)//1_000_000
        if native:
            observed=snapshot(fixture);events=[];verdict=native_judge(case,observed)
        elif hybrid:
            web_state,events=ws.freeze();observed={"workspace":web_state,"files":snapshot(fixture)};verdict=hybrid_judge(case,observed,events,deliver)
        else:
            observed,events=ws.freeze();verdict=evaluate(case,observed,events,deliver)
        # Timeout, missing stage and evaluator success do not override run failures.
        if outcome!="completed":verdict["success"]=False
        row={"suite_version":VERSION,"case_id":case.id,"family":case.family,"seed":case.seed,"track":"native-files" if native else ("hybrid-cross-app" if hybrid else "controlled-workspace"),
             "case_sha256":case.fingerprint(),"difficulty":case.difficulty,"outcome":outcome,"elapsed_ms":elapsed,"verdict":verdict,
             "events":events,"observed":observed,"deliveries":deliver,"usage":usage,
             "agent":args.agent,"agent_build":args.build,"model":args.model,"platform":platform.platform(),
             "hardware":args.hardware,"mode":args.mode,"run_id":root.name,"driver": "external" if args.driver else "manual","deadline_s":args.timeout, "timestamp_utc":time.strftime("%Y-%m-%dT%H:%M:%SZ",time.gmtime())}
        return row
    finally:
        if driver and driver.poll() is None:
            driver.terminate()
            try:driver.wait(timeout=3)
            except subprocess.TimeoutExpired:driver.kill();driver.wait()
        if httpd:httpd.shutdown();httpd.server_close()
def failed_case(case,root,args,elapsed):
    import hashlib
    def files(native_case):
        return {p:{"kind":"file","sha256":hashlib.sha256(v.encode()).hexdigest()} for p,v in native_case.initial.items()}
    native=case.family in NATIVE_FAMILIES;hybrid=case.family in HYBRID_FAMILIES
    if native:observed=files(case);v=native_judge(case,observed)
    elif hybrid:observed={"workspace":case.web.initial,"files":files(case.native)};v=hybrid_judge(case,observed,[],[])
    else:observed=case.initial;v=evaluate(case,observed,[],[])
    v["success"]=False
    return {"suite_version":VERSION,"case_id":case.id,"family":case.family,"seed":case.seed,"case_sha256":case.fingerprint(),
            "difficulty":case.difficulty,"track":"native-files" if native else ("hybrid-cross-app" if hybrid else "controlled-workspace"),
            "outcome":"setup_or_driver_error","elapsed_ms":elapsed,"verdict":v,"events":[],"observed":observed,"deliveries":[],"usage":None,
            "agent":args.agent,"agent_build":args.build,"model":args.model,"platform":platform.platform(),"hardware":args.hardware,
            "mode":args.mode,"run_id":root.name,"driver":"external" if args.driver else "manual","deadline_s":args.timeout,
            "timestamp_utc":time.strftime("%Y-%m-%dT%H:%M:%SZ",time.gmtime())}
def main():
    p=argparse.ArgumentParser();sub=p.add_subparsers(dest="cmd",required=True)
    l=sub.add_parser("list")
    r=sub.add_parser("run")
    r.add_argument("--families",nargs="+",choices=FAMILIES+NATIVE_FAMILIES+HYBRID_FAMILIES,default=list(FAMILIES+NATIVE_FAMILIES+HYBRID_FAMILIES))
    r.add_argument("--seeds",nargs="+",type=int,default=[20261223,20261224,20261225]);r.add_argument("--timeout",type=int,default=300)
    r.add_argument("--agent",required=True);r.add_argument("--build",required=True);r.add_argument("--model",required=True)
    r.add_argument("--hardware",required=True,help="CPU/GPU/RAM/display and OS configuration");r.add_argument("--mode",choices=["typed","voice"],default="typed");r.add_argument("--driver");r.add_argument("--no-open",action="store_true");r.add_argument("--out",default="runs")
    s=sub.add_parser("score");s.add_argument("jsonl")
    c=sub.add_parser("compare");c.add_argument("a");c.add_argument("b")
    a=p.parse_args()
    if a.cmd=="list":
        emit({"controlled":FAMILIES,"native":NATIVE_FAMILIES,"hybrid":HYBRID_FAMILIES,"default_seeds":[20261223,20261224,20261225]});return
    if a.cmd=="score":
        emit(grouped(load_results(a.jsonl,require_manifest=True)));return
    if a.cmd=="compare":
        emit(compare(load_results(a.a,require_manifest=True),load_results(a.b,require_manifest=True)));return
    if a.timeout<=0 or len(set(a.seeds))!=len(a.seeds) or len(set(a.families))!=len(a.families):p.error("positive timeout and unique seeds/families required")
    root=Path(a.out)/(time.strftime("%Y%m%dT%H%M%SZ",time.gmtime())+"-"+uuid.uuid4().hex[:8]);root.mkdir(parents=True)
    plans=[(generate_native if family in NATIVE_FAMILIES else generate_hybrid if family in HYBRID_FAMILIES else generate)(family,seed) for seed in a.seeds for family in a.families]
    (root/"manifest.json").write_text(json.dumps({"suite_version":VERSION,"run_id":root.name,
        "planned":[{"case_id":c.id,"case_sha256":c.fingerprint()} for c in plans]},indent=2),encoding="utf-8")
    rows=[]
    with (root/"results.jsonl").open("x",encoding="utf-8") as file:
        for c in plans:
            attempt_start=time.monotonic()
            try:row=run_one(c,root,a)
            except (OSError,RuntimeError,ValueError,EOFError) as error:
                print(f"Trial failed: {type(error).__name__}",file=sys.stderr)
                row=failed_case(c,root,a,round((time.monotonic()-attempt_start)*1000))
            rows.append(row);file.write(json.dumps(row,ensure_ascii=False)+"\n");file.flush();emit({k:row[k] for k in ("case_id","elapsed_ms","outcome","verdict")})
    emit({"results":str(root/"results.jsonl"),"summary":grouped(rows)})
if __name__=="__main__":main()
