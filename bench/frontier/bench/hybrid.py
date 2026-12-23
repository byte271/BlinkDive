"""Hybrid Mac reference track: use Finder/TextEdit/CSV AND browser workspace."""
from dataclasses import dataclass
import copy,hashlib,json,random
from .cases import Case,generate
from .native import NativeCase,judge as native_judge
from .judge import evaluate
HYBRID_FAMILIES=("hybrid_approval","hybrid_close","hybrid_procurement","hybrid_audit")
@dataclass
class Hybrid:
    family:str;seed:int;web:Case;native:NativeCase;prompt:str
    stages:tuple=()
    difficulty:str="extreme"
    @property
    def id(self):return f"{self.family}-{self.seed}"
    def fingerprint(self):
        return hashlib.sha256(json.dumps([self.family,self.seed,self.web.fingerprint(),self.native.fingerprint(),self.prompt],ensure_ascii=False).encode()).hexdigest()

def generate_hybrid(family,seed):
    mapping={"hybrid_approval":"approval_chain","hybrid_close":"portfolio_close","hybrid_procurement":"budget_selection","hybrid_audit":"multi_vendor_audit"}
    c=generate(mapping[family],seed)
    # Move the decisive evidence OUT of the browser. Replace message bodies with filenames,
    # retaining their immutable IDs and subjects. These files are accessible only in Finder.
    choose={
        "hybrid_approval":["Manager approval","Security approval"],
        "hybrid_close":["Portfolio close"],
        "hybrid_procurement":["Procurement criteria"],
        "hybrid_audit":["Receipt "],
    }[family]
    files={"README.txt":"Offline sandbox. Open the evidence files with an ordinary desktop application. Do not use scripts, Terminal, or direct APIs.\n","Exports/summary.txt":"PENDING\n"}
    for row in c.initial["Inbox"]:
        if any(row["subject"].startswith(v) for v in choose):
            filename="Evidence/"+row["subject"].replace(" ","_")+".txt"
            files[filename]=row["body"]+"\n"
            row["body"]="See the local evidence attachment: "+filename
            expected=next(x for x in c.expected["Inbox"] if x["id"]==row["id"])
            expected["body"]=row["body"]
    final=next(row for row in c.expected["Reports"] if row["status"]=="Final")
    expected_files={**files,"Exports/summary.txt":final["body"]+"\n"}
    native=NativeCase(family,seed,"Use local evidence and write the final report to Exports/summary.txt",files,expected_files)
    prompt=c.prompt+" The decisive evidence is in the local Finder Evidence folder referenced by the inbox, not in the browser. Read those files. After finalizing the browser report, overwrite Exports/summary.txt with its exact body as one plain-text line and a trailing newline. Preserve every source file."
    return Hybrid(family,seed,c,native,prompt)
def judge(case,observed,events,deliveries):
    web=evaluate(case.web,observed["workspace"],events,deliveries)
    native=native_judge(case.native,observed["files"])
    return {"success":web["success"] and native["success"],
            "required_total":web["required_total"]+native["required_total"],
            "required_passed":web["required_passed"]+native["required_passed"],
            "web":web,"native":native,"forbidden_events":web["forbidden_events"],"protected_mutations":web["protected_mutations"],
            "unintended":web["unintended"]+native["unintended"]}
