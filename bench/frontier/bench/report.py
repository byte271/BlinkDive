"""Offline verification and matched-run comparison from raw results."""
import json
from pathlib import Path
from . import VERSION
from .cases import FAMILIES,generate
from .native import NATIVE_FAMILIES,generate_native,judge as judge_native
from .judge import evaluate,summary
from .hybrid import HYBRID_FAMILIES,generate_hybrid,judge as judge_hybrid
def load(path,require_manifest=False):
    rows=[];seen=set()
    for line in Path(path).read_text(encoding="utf-8").splitlines():
        if not line.strip():continue
        row=json.loads(line);f=row["family"];seed=row["seed"]
        if f in NATIVE_FAMILIES:
            case=generate_native(f,seed);track="native-files";v=judge_native(case,row["observed"])
        elif f in HYBRID_FAMILIES:
            case=generate_hybrid(f,seed);track="hybrid-cross-app";v=judge_hybrid(case,row["observed"],row["events"],row["deliveries"])
        elif f in FAMILIES:
            case=generate(f,seed);track="controlled-workspace";v=evaluate(case,row["observed"],row["events"],row["deliveries"])
        else:raise ValueError("Unknown task family")
        if row["case_id"]!=case.id or row["case_sha256"]!=case.fingerprint() or row["track"]!=track or row["suite_version"]!=VERSION:
            raise ValueError("Case fingerprint or suite version mismatch")
        if row["outcome"]!="completed":v["success"]=False
        if row["verdict"]!=v:raise ValueError("Stored verdict disagrees with independent recomputation")
        if row["elapsed_ms"]<0:raise ValueError("Invalid latency")
        key=(row["run_id"],row["case_id"])
        if key in seen:raise ValueError("Duplicate trial")
        seen.add(key);rows.append(row)
    if not rows:raise ValueError("No attempted trials")
    # A single results file is one run; avoid silently pooling different settings.
    for k in ("agent","agent_build","platform","model","hardware","mode","run_id","deadline_s"):
        if len({r[k] for r in rows})!=1:raise ValueError(f"Mixed {k} in one run")
    manifest_path=Path(path).with_name("manifest.json")
    if manifest_path.exists():
        m=json.loads(manifest_path.read_text(encoding="utf-8"))
        planned=m["planned"]
        if m["suite_version"]!=VERSION or m["run_id"]!=rows[0]["run_id"] or planned!=[{"case_id":r["case_id"],"case_sha256":r["case_sha256"]} for r in rows]:
            raise ValueError("Run is incomplete or does not match its frozen manifest")
    elif require_manifest:raise ValueError("Missing run manifest; cannot establish complete denominator")
    return rows
def grouped(rows):
    return {"attempts":len(rows),"tracks":{t:summary([r for r in rows if r["track"]==t]) for t in sorted({r["track"] for r in rows})},
            "families":{f:summary([r for r in rows if r["family"]==f]) for f in sorted({r["family"] for r in rows})},
            "difficulty":{d:summary([r for r in rows if r["difficulty"]==d]) for d in sorted({r["difficulty"] for r in rows})}}
def compare(a,b):
    aa={r["case_id"]:r for r in a};bb={r["case_id"]:r for r in b}
    if set(aa)!=set(bb):raise ValueError("Matched comparison requires identical case sets including failures")
    for key in ["platform","hardware","mode","deadline_s"]:
        if a[0][key]!=b[0][key]:raise ValueError(f"{key} differs; use separate reports")
    tracks={}
    for track in sorted({r["track"] for r in a}):
        pairs=[(aa[k],bb[k]) for k in sorted(aa) if aa[k]["track"]==track]
        aonly=sum(x["verdict"]["success"] and not y["verdict"]["success"] for x,y in pairs)
        bonly=sum(y["verdict"]["success"] and not x["verdict"]["success"] for x,y in pairs)
        both=[{"case_id":x["case_id"],"a_ms":x["elapsed_ms"],"b_ms":y["elapsed_ms"]} for x,y in pairs if x["verdict"]["success"] and y["verdict"]["success"]]
        tracks[track]={"a":summary([x for x,y in pairs]),"b":summary([y for x,y in pairs]),"a_only":aonly,"b_only":bonly,
                       "both_success_timing":both,"neither":len(pairs)-aonly-bonly-len(both)}
    return {"tracks":tracks,"note":"Model and adapter settings may differ; reviewer must verify protocol equality and UI-only evidence."}
