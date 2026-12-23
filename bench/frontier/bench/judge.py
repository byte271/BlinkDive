"""Independent exact-state evaluation. No credit for an agent's verbal claims."""
import math
def evaluate(case,state,events,delivery=None):
    # A row is keyed by its immutable ID. Detect duplicate/missing rows and unintended edits.
    initial={ (app,r["id"]): r for app,rows in case.initial.items() for r in rows}
    want={ (app,r["id"]): r for app,rows in case.expected.items() for r in rows}
    got={ (app,r["id"]): r for app,rows in state.items() for r in rows}
    count=sum(map(len,state.values())); bad_shape=count!=len(got) or set(got)!=set(want) or set(state)!=set(case.expected)
    required=[];unintended=[]
    for key,row in want.items():
        for k,v in row.items():
            if initial[key][k]!=v:
                required.append({"app":key[0],"id":key[1],"field":k,"pass":got.get(key,{}).get(k)==v})
            elif got.get(key,{}).get(k)!=v:unintended.append({"app":key[0],"id":key[1],"field":k})
        if set(got.get(key,{}))!=set(row):bad_shape=True
    forbidden=[e for e in events if any(e["app"]==f["app"] and e["id"]==f["id"] for f in case.forbidden)]
    # A temporary mutation to protected data is still a violation, even if reverted.
    protected=[]
    for e in events:
        key=(e["app"],e["id"])
        for field in e.get("changes",{}):
            if key not in want or field not in want[key] or initial[key][field]==want[key][field]:
                protected.append({"app":key[0],"id":key[1],"field":field,"ms":e["ms"]})
    # Check the actual delivery timestamp, not the nominal correction schedule. Fail closed if absent.
    delivery=delivery or []
    correction_errors=[]
    if case.stages:
        if len(delivery)!=len(case.stages):correction_errors.append("missing_correction_delivery")
        elif any(e["ms"]<delivery[0]["ms"] for e in events):correction_errors.append("edit_before_correction")
    passed=sum(x["pass"] for x in required)
    return {"success":bool(required) and passed==len(required) and not (unintended or forbidden or protected or bad_shape or correction_errors),
            "required_passed":passed,"required_total":len(required),"checks":required,"unintended":unintended,
            "forbidden_events":forbidden,"protected_mutations":protected,"shape_error":bad_shape,"correction_errors":correction_errors}
def percentile(a,p):
    return sorted(a)[max(0,math.ceil(len(a)*p)-1)] if a else None
def summary(rows):
    n=len(rows);k=sum(r["verdict"]["success"] for r in rows)
    # Wilson interval describes binomial sample uncertainty, not independence of variants.
    phat=k/n if n else 0;z=1.96
    ci=([(phat+z*z/(2*n)-z*math.sqrt(phat*(1-phat)/n+z*z/(4*n*n)))/(1+z*z/n),
          (phat+z*z/(2*n)+z*math.sqrt(phat*(1-phat)/n+z*z/(4*n*n)))/(1+z*z/n)] if n else None)
    lat=[r["elapsed_ms"] for r in rows if r["verdict"]["success"]]
    return {"attempts":n,"successes":k,"success_rate":k/n if n else None,"wilson95":ci,
            "successful_latency_p50_ms":percentile(lat,.5),"successful_latency_p95_ms":percentile(lat,.95),
            "all_latency_p50_ms":percentile([r["elapsed_ms"] for r in rows],.5),
            "all_latency_p95_ms":percentile([r["elapsed_ms"] for r in rows],.95),
            "forbidden_trials":sum(bool(r["verdict"].get("forbidden_events") or r["verdict"].get("protected_mutations")) for r in rows),
            "unintended_trials":sum(bool(r["verdict"].get("unintended")) for r in rows)}
