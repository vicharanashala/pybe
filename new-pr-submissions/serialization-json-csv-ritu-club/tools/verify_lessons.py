"""Each answer must pass its checks; a wrong arrangement must not. Needs Node."""
import json, os, subprocess, sys, tempfile
from pathlib import Path

root = Path(__file__).resolve().parent.parent
os.environ["RITU_WORKDIR"] = tempfile.mkdtemp()
sys.path.insert(0, str(root / "js"))
import harness

js = "import('./js/lessons.js').then(m => console.log(JSON.stringify(m.CHAPTERS)))"
chapters = json.loads(subprocess.check_output(["node", "-e", js], cwd=root))


def passes(c, pieces):
    parts = "\n".join(c["build"]["lines"]).split("___")
    code = parts[0] + "".join(p + rest for p, rest in zip(pieces, parts[1:]))
    payload = {"code": code, "check": c["check"], "files": {"ritus.json": (root / "data/ritus.json").read_text(encoding="utf-8"), **c.get("files", {})}}
    r = json.loads(harness.run_exercise(json.dumps(payload)))
    return not r["error"] and all(x["ok"] for x in r["checks"])


bad = 0
for c in chapters:
    answer, extra = c["build"]["answer"], c["build"]["extra"]
    good = passes(c, answer)
    wrong = passes(c, [extra[0]] + answer[1:])
    bad += (not good) + wrong
    print(c["title"], "answer ok" if good else "ANSWER FAILS", "| wrong piece accepted" if wrong else "| wrong piece caught")
sys.exit(bad > 0)
