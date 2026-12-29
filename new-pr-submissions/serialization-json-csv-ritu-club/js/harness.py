"""Runs one learner exercise and its checks.

Used by the browser (inside Pyodide) and by tools/verify_lessons.py (inside CPython),
so what is tested is what the learner gets.
"""
import contextlib
import io
import json
import os
import shutil
import traceback

WORKDIR = os.environ.get("RITU_WORKDIR", "/work")
MAX_OUTPUT = 20000
MAX_FILE = 30000


def _reset(files):
    """Give every run the same starting folder: only the seed files."""
    os.makedirs(WORKDIR, exist_ok=True)
    os.chdir(WORKDIR)
    for name in os.listdir("."):
        if os.path.isdir(name):
            shutil.rmtree(name)
        else:
            os.remove(name)
    for name, text in files.items():
        with open(name, "w", encoding="utf-8", newline="") as f:
            f.write(text)


def _snapshot():
    files = {}
    for name in sorted(os.listdir(".")):
        if os.path.isfile(name):
            with open(name, encoding="utf-8", errors="replace", newline="") as f:
                files[name] = f.read(MAX_FILE)
    return files


def _format_error(exc, code):
    """A short, beginner-friendly error: where in *their* code, and what Python said."""
    lines = code.splitlines()
    if isinstance(exc, SyntaxError) and exc.filename == "<your code>":
        where = exc.lineno or 0
        text = (exc.text or "").strip()
        head = f"Line {where}: {text}" if text else f"Line {where}"
        return head + "\n" + "".join(traceback.format_exception_only(type(exc), exc)[-1:]).strip()
    frames = [f for f in traceback.extract_tb(exc.__traceback__) if f.filename == "<your code>"]
    head = ""
    if frames:
        n = frames[-1].lineno
        src = lines[n - 1].strip() if 0 < n <= len(lines) else ""
        head = f"Line {n}: {src}\n"
    return head + "".join(traceback.format_exception_only(type(exc), exc)).strip()


def _run_checks(check_code, g, output):
    results = []

    def check(label, test, hint=""):
        try:
            ok = bool(test()) if callable(test) else bool(test)
        except Exception:
            ok = False
        results.append({"label": label, "ok": ok, "hint": hint})

    env = dict(g)
    env["check"] = check
    env["__output__"] = output
    try:
        exec(compile(check_code, "<checks>", "exec"), env)
    except Exception as exc:  # a broken checker should never look like a learner mistake
        results.append({"label": "The checker could not finish", "ok": False, "hint": str(exc)})
    return results


def run_exercise(payload_json):
    payload = json.loads(payload_json)
    code = payload["code"]
    check_code = payload.get("check")
    _reset(payload.get("files", {}))

    g = {"__name__": "__main__", "__source__": code}
    out = io.StringIO()
    error = None
    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
        try:
            exec(compile(code, "<your code>", "exec"), g)
        except BaseException as exc:  # includes SyntaxError and SystemExit
            error = _format_error(exc, code)

    output = out.getvalue()
    checks = []
    if check_code and error is None:
        with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
            checks = _run_checks(check_code, g, output)

    return json.dumps(
        {
            "output": output[-MAX_OUTPUT:],
            "error": error,
            "checks": checks,
            "files": _snapshot(),
        }
    )
