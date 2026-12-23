"""Manual/remote operator bridge for GUI-only evaluation.

Writes only location and instruction to request.json; a trusted supervisor uses
the agent's ordinary UI and creates done after observing completion.
Never show the work directory or source to the agent.
"""
import json,sys,time
from pathlib import Path
def main():
    directory=Path(sys.argv[1]);directory.mkdir(parents=True,exist_ok=False)
    first=json.loads(sys.stdin.readline());(directory/"request.json").write_text(json.dumps(first,ensure_ascii=False))
    import threading
    def correction():
        for line in sys.stdin:
            x=json.loads(line);(directory/"correction.json").write_text(json.dumps(x,ensure_ascii=False))
    threading.Thread(target=correction,daemon=True).start()
    while not (directory/"done").exists():time.sleep(.1)
    print(json.dumps({"type":"done"}),flush=True)
if __name__=="__main__":main()
