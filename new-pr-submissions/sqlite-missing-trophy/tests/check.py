"""Runs every chapter in ordinary Python: the answer must pass, the starter must not.

    python3 tests/check.py        (needs Node, to read js/chapters.js)
"""
import json, os, re, subprocess, tempfile
from pathlib import Path

root = Path(__file__).resolve().parent.parent
harness = re.search(r"String\.raw`(.*)`;", (root / "js/harness.js").read_text(encoding="utf-8"), re.S).group(1)
chapters = [c for c in json.loads(subprocess.check_output(
    ["node", "-e", "global.window={};require(process.argv[1]);console.log(JSON.stringify(window.CHAPTERS))",
     str(root / "js/chapters.js")], text=True)) if not c.get("intro")]

env = {}
exec(compile(harness, "harness.py", "exec"), env)
os.chdir(tempfile.mkdtemp())

def attempt(cid, code):
    return json.loads(env["run"](cid, code))

for c in chapters:
    answer = c["code"]
    for old, new in c["answer"]:
        assert old in answer, (c["id"], old)
        answer = answer.replace(old, new, 1)
    good, bad = attempt(c["id"], answer), attempt(c["id"], c["code"])
    assert good["ok"], (c["id"], good)
    assert not bad["ok"] and bad["message"], (c["id"], bad)
    print(f"{c['id']:7} answer passes, starter says: {bad['message'][:70]}")

# Mistakes a learner is likely to make each get their own message.
code = {c["id"]: c["code"] for c in chapters}
opened = lambda cols: code["open"].replace("____", "connect", 1).replace("____", cols, 1).replace("____", "fetchall")
with_block = code["commit"].replace("con.execute(\"INSERT", "with con:\n    con.execute(\"INSERT")
assert attempt("commit", with_block)["ok"]
near = [
    ("open", opened("*"), "every column"),
    ("open", opened("nmae"), "column with that name"),
    ("open", opened("name").replace("connect", "conect"), "spelling"),
    ("where", code["where"].replace("____", "00:00", 1).replace("____", "23:59"), "outside the gap"),
    ("where", code["where"].replace("____", "8:30", 1).replace("____", "9:15"), "No rows"),
    ("join", code["join"].replace("swipes.____ = people.____", "1 = 1"), "Everyone came back"),
    ("param", code["param"].replace("Joel D'Souza", "Joel D''Souza"), "f-string"),
    ("param", code["param"].replace("f\"SELECT said FROM statements WHERE name = '{who}'\"",
                                    '"SELECT said FROM statements WHERE name = ?", (who)'), "tuple with one value"),
    ("group", code["group"].replace("____", "swipes.door"), "."),
]
for cid, src, expect in near:
    r = attempt(cid, src)
    assert not r["ok"] and re.search(expect, r["message"]), (cid, r)
print(len(near), "near misses explained")

attack = json.loads(env["compare"]("x' OR '1'='1"))
assert len(attack["pasted"]) == 8 and attack["passed"] == []
print("injection: f-string leaks", len(attack["pasted"]), "statements, ? leaks", len(attack["passed"]))

# The story has to match the data.
odd = {n for c, n, _ in env["PEOPLE"] if sum(s[0] == c for s in env["SWIPES"]) % 2}
assert odd == {"Meher Irani", "Tenzin Norbu"} and len(env["SWIPES"]) == 36
last = max((s for s in env["SWIPES"] if s[1] == "Music room"), key=lambda s: s[2])
assert last == (104, "Music room", "21:46")
print("story matches the data")
