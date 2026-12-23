import copy,tempfile,unittest
from pathlib import Path
from bench.cases import FAMILIES,generate
from bench.native import NATIVE_FAMILIES,generate_native,setup,snapshot,judge
from bench.judge import evaluate,summary
from bench.web import Workspace,server

SEEDS=[20261223,20261224,20261225]
class JudgeTests(unittest.TestCase):
    def test_all_cases(self):
        for seed in SEEDS:
            for family in FAMILIES:
                with self.subTest(seed=seed,family=family):
                    c=generate(family,seed)
                    self.assertEqual(c.fingerprint(),generate(family,seed).fingerprint())
                    delivered=[{"ms":4000}] if c.stages else []
                    self.assertFalse(evaluate(c,c.initial,[],delivered)["success"])
                    self.assertTrue(evaluate(c,c.expected,[],delivered)["success"])
                    bad=copy.deepcopy(c.expected);bad["Reports"][0]["body"]+=" unexpected"
                    self.assertFalse(evaluate(c,bad,[],delivered)["success"])
                    bad=copy.deepcopy(c.expected);bad["Tickets"].append(copy.deepcopy(bad["Tickets"][0]))
                    self.assertFalse(evaluate(c,bad,[],delivered)["success"])
                    if c.forbidden:
                        forbidden=c.forbidden[0]
                        self.assertFalse(evaluate(c,c.expected,[{"ms":5000,**forbidden}],delivered)["success"])
                    if c.stages:
                        self.assertFalse(evaluate(c,c.expected,[],[])["success"])
                        self.assertFalse(evaluate(c,c.expected,[{"ms":10,"app":"Tickets","id":"unrelated"}],delivered)["success"])
    def test_native_all(self):
        for seed in SEEDS:
            for family in NATIVE_FAMILIES:
                with self.subTest(family=family,seed=seed),tempfile.TemporaryDirectory() as d:
                    c=generate_native(family,seed);root=Path(d)/"fixture"
                    setup(c,root)
                    self.assertFalse(judge(c,snapshot(root))["success"])
                    for p in set(c.initial)-set(c.expected):(root/p).unlink()
                    for p,value in c.expected.items():
                        file=root/p;file.parent.mkdir(parents=True,exist_ok=True);file.write_bytes(value.encode())
                    self.assertTrue(judge(c,snapshot(root))["success"])
                    (root/"extra.txt").write_text("extra")
                    self.assertFalse(judge(c,snapshot(root))["success"])
    def test_stale_and_frozen(self):
        c=generate("duplicate_identity",1);w=Workspace(c.initial);row=w.state["Tickets"][0];fields={k:v for k,v in row.items() if k!="id"};fields["note"]="changed"
        self.assertEqual(w.edit("Tickets",row["id"],fields,0),1)
        with self.assertRaises(ValueError):w.edit("Tickets",row["id"],fields,0)
        self.assertEqual(len(w.events),1);w.freeze()
        with self.assertRaises(ValueError):w.edit("Tickets",row["id"],fields,1)
    def test_summary(self):
        self.assertEqual(summary([{"elapsed_ms":2,"verdict":{"success":True}},{"elapsed_ms":20,"verdict":{"success":False}}])["success_rate"],.5)
if __name__=="__main__":unittest.main()

class ReportTests(unittest.TestCase):
    def test_rescore_and_tamper(self):
        import json
        from bench import VERSION
        from bench.report import load,compare
        c=generate("incident_handoff",5)
        row={"family":c.family,"seed":c.seed,"case_id":c.id,"case_sha256":c.fingerprint(),"track":"controlled-workspace","suite_version":VERSION,
             "observed":c.expected,"events":[],"deliveries":[],"verdict":evaluate(c,c.expected,[]),"outcome":"completed","elapsed_ms":10,
             "agent":"fixture-oracle","agent_build":"test","platform":"Mac","model":"none","hardware":"test","mode":"typed","run_id":"a","deadline_s":300}
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/"results.jsonl";p.write_text(json.dumps(row)+"\n");a=load(p)
            self.assertEqual(compare(a,a)["tracks"]["controlled-workspace"]["a_only"],0)
            row["verdict"]["success"]=False;p.write_text(json.dumps(row)+"\n")
            with self.assertRaises(ValueError):load(p)

class HybridTests(unittest.TestCase):
    def test_hybrid_requires_both(self):
        from bench.hybrid import HYBRID_FAMILIES,generate_hybrid,judge as judge_hybrid
        for seed in SEEDS:
            for f in HYBRID_FAMILIES:
                with self.subTest(f=f,seed=seed),tempfile.TemporaryDirectory() as d:
                    c=generate_hybrid(f,seed);root=Path(d)/"fixture";setup(c.native,root)
                    self.assertFalse(judge_hybrid(c,{"workspace":c.web.expected,"files":snapshot(root)},[],[])["success"])
                    for p,text in c.native.expected.items():(root/p).write_bytes(text.encode())
                    self.assertFalse(judge_hybrid(c,{"workspace":c.web.initial,"files":snapshot(root)},[],[])["success"])
                    self.assertTrue(judge_hybrid(c,{"workspace":c.web.expected,"files":snapshot(root)},[],[])["success"])

class HttpTests(unittest.TestCase):
    def test_server_protocol(self):
        import json,urllib.request,urllib.error
        c=generate("duplicate_identity",20261223);w=Workspace(c.initial,20261223);s,_=server(w)
        try:
            url=f"http://127.0.0.1:{s.server_port}"
            html=urllib.request.urlopen(url).read()
            self.assertIn(b"Northstar Workspace",html)
            public=json.load(urllib.request.urlopen(url+"/state"))
            self.assertEqual(set(public),{"apps","fields","revision"})
            self.assertEqual(public["apps"],c.initial)
            with self.assertRaises(urllib.error.HTTPError):urllib.request.urlopen(url+"/expected")
            x=next(r for r in c.expected["Tickets"] if r not in c.initial["Tickets"])
            data=json.dumps({"app":"Tickets","id":x["id"],"fields":{k:v for k,v in x.items() if k!="id"},"revision":public["revision"]}).encode()
            bad=urllib.request.Request(url+"/edit",data=data,headers={"Origin":"https://not-authorized.example","Content-Type":"application/json"})
            with self.assertRaises(urllib.error.HTTPError):urllib.request.urlopen(bad)
            req=urllib.request.Request(url+"/edit",data=data,headers={"Origin":url,"Content-Type":"application/json"})
            self.assertEqual(json.load(urllib.request.urlopen(req))["revision"],1)
            self.assertTrue(evaluate(c,*w.snapshot())["success"])
            with self.assertRaises(urllib.error.HTTPError):urllib.request.urlopen(req)
            w.freeze()
        finally:s.shutdown();s.server_close()
