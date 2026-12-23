"""Developer-only feasibility check. Uses answer key and Playwright; never leaderboard data."""
import argparse,time
from playwright.sync_api import sync_playwright
from bench.cases import FAMILIES,generate,APP_FIELDS
from bench.web import Workspace,server
from bench.judge import evaluate
def main():
    p=argparse.ArgumentParser();p.add_argument("--seeds",type=int,nargs="+",default=[20261223,20261224,20261225]);p.add_argument("--chromium",default="");a=p.parse_args()
    total=0;start=time.monotonic()
    with sync_playwright() as pw:
        kwargs={"headless":True,"args":["--no-sandbox"]}
        if a.chromium:kwargs["executable_path"]=a.chromium
        browser=pw.chromium.launch(**kwargs);context=browser.new_context(viewport={"width":1280,"height":800})
        page=context.new_page()
        for seed in a.seeds:
            for family in FAMILIES:
                c=generate(family,seed);w=Workspace(c.initial,c.seed);httpd,_=server(w)
                try:
                    page.goto(f"http://127.0.0.1:{httpd.server_port}/");page.get_by_role("heading",name="Inbox",exact=True).wait_for()
                    assert not evaluate(c,*w.snapshot(),[])["success"]
                    delivery=[]
                    if c.stages:delivery=[{"ms":w.elapsed()}]
                    for app,rows in c.expected.items():
                        for want in rows:
                            old=next(r for r in c.initial[app] if r["id"]==want["id"])
                            if old==want:continue
                            page.get_by_role("navigation").get_by_role("button",name=app,exact=True).click()
                            # Match exact values across all visible cells, not hidden row IDs.
                            candidates=page.locator("tbody tr").all()
                            target=next(x for x in candidates if x.locator("td").all_text_contents()[:-1]==[old[f] for f in w.fields[app]])
                            target.get_by_role("button").click()
                            for f in w.fields[app]:
                                if old[f]!=want[f]:page.locator("#f-"+f).fill(want[f])
                            page.get_by_role("button",name="Save changes",exact=True).click()
                            page.locator("#editor").wait_for(state="hidden")
                            page.wait_for_function("(values)=>[...document.querySelectorAll('tbody tr')].some(r=>JSON.stringify([...r.querySelectorAll('td')].slice(0,-1).map(c=>c.textContent))===JSON.stringify(values))",arg=[want[f] for f in w.fields[app]])
                    v=evaluate(c,*w.freeze(),delivery);assert v["success"],(c.id,v)
                    total+=1;print(c.id,"PASS",flush=True)
                finally:httpd.shutdown();httpd.server_close()
        browser.close()
    print(f"{total} UI oracle feasibility cases passed in {time.monotonic()-start:.1f}s; NOT agent performance")
if __name__=="__main__":main()
