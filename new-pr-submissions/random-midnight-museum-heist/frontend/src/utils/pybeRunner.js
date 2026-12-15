import { cancelPython, runPython } from '../../../../../library/learning/python-client.mjs';

const CHECK_MARKER = '__MUSEUM_CHECK__:';

let execQueue = Promise.resolve();

function queuedRunPython(code, options) {
  const next = execQueue.then(() => runPython(code, options));
  execQueue = next.catch(() => {});
  return next;
}

function buildAstExerciseScript(level, code) {
  return `
import ast as _m_ast
import contextlib as _m_ctx
import io as _m_io
import json as _m_json
import random as _m_random

_USER_CODE = ${JSON.stringify(code)}
_LEVEL = ${level === null || level === undefined ? 'None' : JSON.stringify(level)}

_FORBIDDEN_IMPORTS = {"os", "sys", "subprocess", "socket", "pathlib", "shutil", "http", "urllib", "ctypes", "importlib", "builtins"}
_FORBIDDEN_NAMES = {"open", "eval", "exec", "compile", "__import__", "input", "globals", "locals", "vars", "breakpoint", "exit", "quit"}

def _validate_ast(src):
    tree = _m_ast.parse(src, mode="exec")
    for node in _m_ast.walk(tree):
        if isinstance(node, _m_ast.Import):
            for alias in node.names:
                top = alias.name.split(".")[0]
                if top != "random":
                    raise ValueError(f"Only the 'random' module is allowed here (found '{top}').")
        elif isinstance(node, _m_ast.ImportFrom):
            mod = (node.module or "").split(".")[0]
            if mod != "random":
                raise ValueError(f"Only imports from 'random' are allowed here (found '{mod}').")
        elif isinstance(node, _m_ast.Name) and node.id in _FORBIDDEN_NAMES:
            raise ValueError(f"Function '{node.id}()' is disabled in this beginner sandbox.")
        elif isinstance(node, _m_ast.Attribute) and node.attr.startswith("__"):
            raise ValueError("Double-underscore attributes are disabled in this beginner sandbox.")
    return tree

def _find_random_calls(tree):
    aliases = set()
    direct = {}
    for node in _m_ast.walk(tree):
        if isinstance(node, _m_ast.Import):
            for alias in node.names:
                if alias.name == "random":
                    aliases.add(alias.asname or "random")
        elif isinstance(node, _m_ast.ImportFrom) and node.module == "random":
            for alias in node.names:
                direct[alias.asname or alias.name] = alias.name
    calls = []
    for node in _m_ast.walk(tree):
        if isinstance(node, _m_ast.Call):
            fn = node.func
            if isinstance(fn, _m_ast.Attribute) and isinstance(fn.value, _m_ast.Name) and fn.value.id in aliases:
                calls.append((fn.attr, node))
            elif isinstance(fn, _m_ast.Name) and fn.id in direct:
                calls.append((direct[fn.id], node))
    return calls

def _eval_int(node):
    if isinstance(node, _m_ast.Constant) and isinstance(node.value, int) and not isinstance(node.value, bool):
        return node.value
    if isinstance(node, _m_ast.UnaryOp) and isinstance(node.op, _m_ast.USub):
        val = _eval_int(node.operand)
        return -val if val is not None else None
    return None

def _has_print(tree):
    return any(isinstance(n, _m_ast.Call) and isinstance(n.func, _m_ast.Name) and n.func.id == "print" for n in _m_ast.walk(tree))

def _has_list_len(tree, n_items):
    return any(isinstance(n, _m_ast.List) and len(n.elts) == n_items for n in _m_ast.walk(tree))

_result = {"executed": False, "stdout": "", "stderr": "", "passed": False, "feedback": ""}

try:
    _tree = _validate_ast(_USER_CODE)
    _buf = _m_io.StringIO()
    _ns = {"__name__": "__main__", "random": _m_random}
    with _m_ctx.redirect_stdout(_buf):
        exec(compile(_USER_CODE, "<exercise>", "exec"), _ns, _ns)
    _stdout = _buf.getvalue().strip()
    _result["executed"] = True
    _result["stdout"] = _buf.getvalue()[:4000]
    _calls = _find_random_calls(_tree)
    _printed = _has_print(_tree)

    if _LEVEL is None:
        _result["passed"] = True
        _result["feedback"] = "Code executed in Python."
    elif _LEVEL == 1:
        _rc = [c for nm, c in _calls if nm == "randint"]
        if not _rc:
            _result["feedback"] = "Make sure you import \`random\` and call \`random.randint(1, 50)\`."
        elif len(_rc[0].args) != 2:
            _result["feedback"] = "\`random.randint(a, b)\` requires two arguments: the start (1) and end (50)."
        elif _eval_int(_rc[0].args[0]) != 1 or _eval_int(_rc[0].args[1]) != 50:
            _result["feedback"] = "Check your range! The exercise asks for a number between 1 and 50 inclusive: \`random.randint(1, 50)\`."
        elif not _printed or not _stdout:
            _result["feedback"] = "Great use of \`random.randint(1, 50)\`! Now use \`print(...)\` to display the generated number."
        else:
            _result["passed"] = True
            _result["feedback"] = "Mission logic verified! \`random.randint(1, 50)\` includes both 1 and 50."
    elif _LEVEL == 2:
        _rc = [c for nm, c in _calls if nm == "choice"]
        if not _has_list_len(_tree, 5):
            _result["feedback"] = "Create a Python list containing exactly 5 fruits (for example: \`fruits = ['apple', 'banana', 'mango', 'grape', 'orange']\`)."
        elif not _rc:
            _result["feedback"] = "Use \`random.choice(fruits)\` to pick one fruit from your list."
        elif not _printed or not _stdout:
            _result["feedback"] = "Print the randomly chosen fruit using \`print(...)\` so you can see the result!"
        else:
            _result["passed"] = True
            _result["feedback"] = "Excellent! \`random.choice()\` selected one random fruit from your 5-item list."
    elif _LEVEL == 3:
        _rc = [c for nm, c in _calls if nm == "shuffle"]
        if not _has_list_len(_tree, 5):
            _result["feedback"] = "Create a list of 5 numbers (for example: \`numbers = [1, 2, 3, 4, 5]\`)."
        elif not _rc:
            _result["feedback"] = "Call \`random.shuffle(numbers)\` to shuffle your list in place."
        elif not _printed or not _stdout:
            _result["feedback"] = "Remember: \`random.shuffle()\` modifies the original list and returns \`None\`. Print the list variable afterward!"
        elif _stdout == "None":
            _result["feedback"] = "Aha! You printed \`None\` because \`random.shuffle()\` modifies the list in-place and returns \`None\`. Call \`random.shuffle(numbers)\` on its own line, then \`print(numbers)\`!"
        else:
            _result["passed"] = True
            _result["feedback"] = "Spot on! Notice how \`random.shuffle()\` reorders the original list directly in-place."
    elif _LEVEL == 4:
        _rc = [c for nm, c in _calls if nm == "sample"]
        if not _has_list_len(_tree, 6):
            _result["feedback"] = "Create a list with 6 names first (for example: \`names = ['Alex', 'Nova', 'Leo', 'Maya', 'Sam', 'Zoe']\`)."
        elif not _rc:
            _result["feedback"] = "Use \`random.sample(names, 3)\` to select 3 unique names without duplicates."
        elif (_eval_int(_rc[0].args[1]) if len(_rc[0].args) >= 2 else None) != 3:
            _result["feedback"] = "Pass \`3\` as the second argument \`k\` to \`random.sample(names, 3)\`."
        elif not _printed or not _stdout:
            _result["feedback"] = "Print the returned list of 3 unique names with \`print(...)\`."
        else:
            _result["passed"] = True
            _result["feedback"] = "Great work! \`random.sample(population, 3)\` guarantees 3 unique items with no repeats."
    elif _LEVEL == 5:
        _rc = [c for nm, c in _calls if nm == "randrange"]
        if not _rc:
            _result["feedback"] = "Use \`random.randrange(1, 11)\` to generate a number from 1 to 10."
        elif len(_rc[0].args) < 2:
            _result["feedback"] = "Specify both start and stop: \`random.randrange(1, 11)\`."
        elif _eval_int(_rc[0].args[0]) != 1 or _eval_int(_rc[0].args[1]) != 11:
            if _eval_int(_rc[0].args[0]) == 1 and _eval_int(_rc[0].args[1]) == 10:
                _result["feedback"] = "Watch out! \`random.randrange(1, 10)\` excludes \`10\` (it only gives 1..9). Use \`11\` as the stop value to include \`10\`!"
            else:
                _result["feedback"] = "To generate 1 through 10 inclusive, use \`random.randrange(1, 11)\` because \`stop\` is excluded."
        elif not _printed or not _stdout:
            _result["feedback"] = "Print the generated number using \`print(...)\`."
        else:
            _result["passed"] = True
            _result["feedback"] = "Mastered! \`random.randrange(1, 11)\` includes 1 and stops before 11, so 10 is possible!"
    else:
        _result["passed"] = True
        _result["feedback"] = "Code executed in Python."
except SyntaxError as _exc:
    _line_info = f" on line {_exc.lineno}" if _exc.lineno else ""
    _result["stderr"] = f"SyntaxError{_line_info}: {_exc.msg}"
    _result["feedback"] = "Python reported a syntax error. Fix it and try again!"
except Exception as _exc:
    _result["executed"] = True
    _result["stderr"] = f"{type(_exc).__name__}: {_exc}"
    _result["feedback"] = "Python reported an error when running your code. Read the output message and fix it!"

print(${JSON.stringify(CHECK_MARKER)} + _m_json.dumps(_result))
`;
}

export async function runSharedPython(code) {
  const res = await queuedRunPython(code);
  if (res.error) {
    return {
      executed: false,
      stdout: res.output || '',
      stderr: res.error,
    };
  }
  return {
    executed: true,
    stdout: res.output || '',
    stderr: res.stderr || '',
  };
}

export async function runExerciseInPyodide(level, code, checkMode = true) {
  if (!checkMode) {
    const res = await queuedRunPython(code);
    if (res.error) {
      return {
        executed: false,
        realPython: true,
        stdout: res.output || '',
        stderr: res.error,
        passed: false,
        feedback: 'Python reported an error when running your code.',
      };
    }
    return {
      executed: true,
      realPython: true,
      stdout: res.output || '',
      stderr: res.stderr || '',
      passed: false,
      feedback: '',
    };
  }

  const script = buildAstExerciseScript(level, code);
  const res = await queuedRunPython(script);
  if (res.error) {
    return {
      executed: false,
      realPython: true,
      stdout: res.output || '',
      stderr: res.error,
      passed: false,
      feedback: 'PyBe Python runtime is unavailable or timed out. Check your connection and try again.',
    };
  }

  const raw = res.output || '';
  const idx = raw.lastIndexOf(CHECK_MARKER);
  if (idx === -1) {
    return {
      executed: false,
      realPython: true,
      stdout: raw,
      stderr: res.stderr || 'Unexpected Python runner output.',
      passed: false,
      feedback: 'Could not verify code output in the shared Python runtime.',
    };
  }

  const payload = JSON.parse(raw.slice(idx + CHECK_MARKER.length).trim());
  return {
    executed: Boolean(payload.executed),
    realPython: true,
    stdout: payload.stdout || '',
    stderr: payload.stderr || '',
    passed: Boolean(payload.passed),
    feedback: payload.feedback || '',
  };
}

export { cancelPython, runPython };
