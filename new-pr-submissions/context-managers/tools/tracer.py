"""Records what Tock does while real Python runs a scroll.

Used twice, unchanged: by tools/build_traces.py to pre-record every night,
and inside the browser (Pyodide) to trace the scroll the learner writes at Dawn.
"""
import sys


def run_scroll(prelude, harness, scroll):
    events, seen = [], set()
    g = {"__name__": "__night__"}

    def snapshot():
        return dict(g.get("doors", {}))

    def record_print(*args, sep=" ", end="\n", **_):
        events.append({"t": "out", "s": sep.join(str(a) for a in args), "doors": snapshot()})

    def tracer(frame, event, arg):
        if frame.f_code.co_filename != "scroll":
            return None
        if event == "line":
            events.append({"t": "line", "n": frame.f_lineno, "doors": snapshot()})
        elif event == "exception" and id(arg[1]) not in seen:
            seen.add(id(arg[1]))
            events.append({"t": "raise", "n": frame.f_lineno, "kind": arg[0].__name__,
                           "msg": str(arg[1]), "doors": snapshot()})
        return tracer

    g["print"] = record_print
    exec(compile(prelude, "prelude", "exec"), g)
    g["SCROLL"] = scroll
    previous = sys.gettrace()
    sys.settrace(tracer)
    try:
        exec(compile(harness, "harness", "exec"), g)
    finally:
        sys.settrace(previous)
    return events
