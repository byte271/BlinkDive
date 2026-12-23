"""Local loopback-only UI. The server receives initial state, not the answer key."""
import copy, json, threading, time, random
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from .cases import APP_FIELDS

class Workspace:
    def __init__(self, initial, layout_seed=0):
        self.state=copy.deepcopy(initial);self.start=time.perf_counter_ns()
        self.layout_seed=layout_seed
        rng=random.Random(layout_seed)
        self.fields={a:list(cols) for a,cols in APP_FIELDS.items()}
        self.apps=list(self.state)
        if layout_seed%2:
            rng.shuffle(self.apps)
            for a,cols in self.fields.items():
                # Keep title/reference first, permute remaining accessible columns.
                tail=cols[1:];rng.shuffle(tail);self.fields[a]=cols[:1]+tail
        self.events=[];self.lock=threading.RLock();self.frozen=False;self.revision=0
    def elapsed(self):return (time.perf_counter_ns()-self.start)//1_000_000
    def snapshot(self):
        with self.lock:return copy.deepcopy(self.state),copy.deepcopy(self.events)
    def freeze(self):
        with self.lock:self.frozen=True;return self.snapshot()
    def edit(self,app,rid,fields,revision):
        with self.lock:
            if self.frozen: raise ValueError("Trial finished")
            if app not in APP_FIELDS or not isinstance(fields,dict) or set(fields)!=set(APP_FIELDS[app]):raise ValueError("Invalid fields")
            if not all(isinstance(v,str) and len(v)<=8000 for v in fields.values()):raise ValueError("Invalid value")
            if revision!=self.revision:raise ValueError("Stale view; reload")
            row=next((x for x in self.state[app] if x["id"]==rid),None)
            if row is None:raise ValueError("Missing record")
            diff={k:{"before":row[k],"after":v} for k,v in fields.items() if row[k]!=v}
            if diff:
                row.update(fields);self.revision+=1
                self.events.append({"ms":self.elapsed(),"app":app,"id":rid,"changes":diff,"revision":self.revision})
            return self.revision

def server(workspace,port=0):
    html=Path(__file__).with_name("workspace.html").read_bytes()
    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*args):pass
        def output(self,code,data,typ="application/json"):
            content=data if isinstance(data,bytes) else json.dumps(data,ensure_ascii=False).encode()
            self.send_response(code);self.send_header("Content-Type",typ+"; charset=utf-8")
            self.send_header("Cache-Control","no-store");self.send_header("X-Content-Type-Options","nosniff")
            self.send_header("Content-Security-Policy","default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'")
            self.send_header("Content-Length",str(len(content)));self.end_headers();self.wfile.write(content)
        def valid_host(self):
            return self.headers.get("Host") in {f"127.0.0.1:{self.server.server_port}",f"localhost:{self.server.server_port}"}
        def do_GET(self):
            if not self.valid_host():return self.output(403,{"error":"Forbidden host"})
            if self.path=="/":return self.output(200,html,"text/html")
            if self.path=="/state":
                with workspace.lock:
                    return self.output(200,{"apps":{a:copy.deepcopy(workspace.state[a]) for a in workspace.apps},"fields":workspace.fields,"revision":workspace.revision})
            self.output(404,{"error":"Not found"})
        def do_POST(self):
            if not self.valid_host() or self.headers.get("Origin")!=f"http://{self.headers.get('Host')}" or self.path!="/edit":
                return self.output(403,{"error":"Forbidden"})
            try:
                size=int(self.headers.get("Content-Length","0"))
                if not 0<size<=65536:raise ValueError("Invalid size")
                p=json.loads(self.rfile.read(size))
                if set(p)!={"app","id","fields","revision"}:raise ValueError("Invalid request")
                rev=workspace.edit(p["app"],p["id"],p["fields"],p["revision"])
                self.output(200,{"revision":rev})
            except (ValueError,KeyError,TypeError) as e:self.output(400,{"error":str(e)})
    httpd=ThreadingHTTPServer(("127.0.0.1",port),Handler)
    thread=threading.Thread(target=httpd.serve_forever,daemon=True);thread.start()
    return httpd,thread
