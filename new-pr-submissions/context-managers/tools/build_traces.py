"""
Runs every scroll in The Night That Repeats with real Python and records
what happens, line by line. Writes src/data/game.json.

    python tools/build_traces.py          # write game.json
    python tools/build_traces.py --check  # fail if game.json is out of date

Each trace is a list of events:
    {"t": "line",  "n": 3, "doors": {...}}           Tock reads line 3
    {"t": "out",   "s": "vault opened", "doors": {}}  something was printed
    {"t": "raise", "n": 2, "kind": "Alarm", ...}      an exception was raised
"""
import itertools
import json
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from nights import FINAL, HARNESS, NIGHTS, PRELUDE  # noqa: E402
import tracer  # noqa: E402

TRACER_SOURCE = (pathlib.Path(__file__).parent / "tracer.py").read_text(encoding="utf-8")

OUT = pathlib.Path(__file__).resolve().parent.parent / "src" / "data" / "game.json"


def assemble(template, slots, combo):
    code = template
    for (name, options), pick in zip(sorted(slots.items()), combo):
        code = code.replace("{" + name + "}", options[pick])
    return code


def run_scroll(scroll):
    return tracer.run_scroll(PRELUDE, HARNESS, scroll)


def verdict(events, rules):
    out = [e for e in events if e["t"] == "out"]
    lines = [e["s"] for e in out]
    if any(s.startswith(("UNREADABLE", "BROKEN")) for s in lines):
        return False
    if lines[-1] != "DAWN: all shut":
        return False
    alarms = [s for s in lines if s.startswith("ALARM: ")]
    want = rules.get("alarm")
    if want is True and not alarms:
        return False
    if isinstance(want, str) and alarms != ["ALARM: " + want]:
        return False
    if any(s not in lines for s in rules.get("must_see", [])):
        return False
    for prefix, door in rules.get("work_open", []):
        hits = [e for e in out if e["s"].startswith(prefix)]
        if not hits or any(e["doors"].get(door) != "open" for e in hits):
            return False
    return True


def build():
    nights = []
    for night in NIGHTS:
        slots = night["slots"]
        names = sorted(slots)
        combos = list(itertools.product(*[range(len(slots[n])) for n in names]))
        traces = {}
        for combo in combos:
            key = "-".join(map(str, combo))
            scroll = assemble(night["template"], slots, combo)
            events = run_scroll(scroll)
            won = verdict(events, night["rules"])
            ran = sorted({e["n"] for e in events if e["t"] == "line"})
            traces[key] = {"scroll": scroll, "won": won, "events": events, "ran": ran,
                           "hint": night["hints"].get(key)}
            if not won and night["id"] != "rooms-within-rooms":
                assert traces[key]["hint"], f"{night['id']} {key}: losing scroll needs a hint"
            if won:
                assert key not in night["hints"], f"{night['id']} {key}: winning scroll has a hint"
        if night["id"] == "first-night":
            assert not traces[""]["won"], "the first night must repeat"
        else:
            assert any(t["won"] for t in traces.values()), f"{night['id']}: no winning scroll"
        data = {k: v for k, v in night.items() if k not in ("hints", "rules")}
        data["traces"] = traces
        data["slotNames"] = names
        nights.append(data)

    # The final task is judged in the browser by real Python (Pyodide);
    # here we only prove the expected lines are right and the starter fails.
    sol = [e["s"] for e in run_scroll(FINAL["solution"]) if e["t"] == "out"]
    assert sol == FINAL["expect"], sol
    starter = [e["s"] for e in run_scroll(FINAL["starter"]) if e["t"] == "out"]
    assert starter != FINAL["expect"], "starter must not already pass"

    return {"prelude": PRELUDE, "harness": HARNESS, "tracer": TRACER_SOURCE, "nights": nights, "final": FINAL}


def main():
    text = json.dumps(build(), indent=1, ensure_ascii=False) + "\n"
    if "--check" in sys.argv:
        if not OUT.exists() or OUT.read_text(encoding="utf-8") != text:
            sys.exit("game.json is out of date: run python tools/build_traces.py")
        print("ok - every trace in game.json matches real Python")
        return
    OUT.write_text(text, encoding="utf-8")
    n = sum(len(n["traces"]) for n in json.loads(text)["nights"])
    print(f"wrote {OUT.name}: {n} scrolls traced")


if __name__ == "__main__":
    main()
