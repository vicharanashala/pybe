"""Safe, isolated Python execution and exercise verification for The Midnight Museum Heist."""

from __future__ import annotations

import ast
import json
import os
import subprocess
import sys
from typing import Any


MAX_CODE_LENGTH = 4000
MAX_OUTPUT_CHARS = 4000
EXECUTION_TIMEOUT_SECONDS = 2.5

ALLOWED_MODULES = {"random"}

FORBIDDEN_NAMES = {
    "__import__",
    "__builtins__",
    "__loader__",
    "__spec__",
    "open",
    "eval",
    "exec",
    "compile",
    "getattr",
    "setattr",
    "delattr",
    "hasattr",
    "globals",
    "locals",
    "vars",
    "dir",
    "breakpoint",
    "input",
    "exit",
    "quit",
    "memoryview",
    "help",
}

ALLOWED_RANDOM_ATTRS = {
    "randint",
    "choice",
    "shuffle",
    "sample",
    "randrange",
    "random",
    "uniform",
    "seed",
}


class SandboxSecurityError(Exception):
    """Raised when submitted code violates sandbox safety rules."""


def validate_ast(code: str) -> ast.Module:
    """Parse and validate Python AST so only safe beginner code runs."""
    if not isinstance(code, str) or not code.strip():
        raise SandboxSecurityError("Please write some Python code before running.")
    if len(code) > MAX_CODE_LENGTH:
        raise SandboxSecurityError(f"Code exceeds maximum allowed length ({MAX_CODE_LENGTH} characters).")

    tree = ast.parse(code, mode="exec")

    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for alias in node.names:
                root_mod = alias.name.split(".")[0]
                if root_mod not in ALLOWED_MODULES:
                    raise SandboxSecurityError(
                        f"Module '{alias.name}' is not allowed in this exercise. Only 'import random' is needed."
                    )
        elif isinstance(node, ast.ImportFrom):
            mod = (node.module or "").split(".")[0]
            if mod not in ALLOWED_MODULES:
                raise SandboxSecurityError(
                    f"Import from '{node.module}' is not allowed here. Use 'import random'."
                )
        elif isinstance(node, ast.Attribute):
            if node.attr.startswith("_"):
                raise SandboxSecurityError("Access to private or dunder attributes ('_...') is blocked in the sandbox.")
        elif isinstance(node, ast.Name):
            if node.id in FORBIDDEN_NAMES or node.id.startswith("__"):
                raise SandboxSecurityError(f"Name '{node.id}' is not permitted in this learning sandbox.")
        elif isinstance(node, (ast.AsyncFunctionDef, ast.AsyncFor, ast.AsyncWith, ast.Await)):
            raise SandboxSecurityError("Async syntax is not supported in this beginner sandbox.")

    return tree


def _build_runner_script(user_code: str, level: int | None = None) -> str:
    """Create a self-contained runner script that executes user code with restricted builtins."""
    payload = json.dumps({"code": user_code, "level": level})
    return f"""
import ast
import io
import json
import random
import contextlib

PAYLOAD = json.loads({payload!r})
USER_CODE = PAYLOAD["code"]
LEVEL = PAYLOAD["level"]

SAFE_BUILTINS = {{
    "print": print,
    "len": len,
    "range": range,
    "int": int,
    "float": float,
    "str": str,
    "list": list,
    "dict": dict,
    "tuple": tuple,
    "set": set,
    "bool": bool,
    "abs": abs,
    "min": min,
    "max": max,
    "sum": sum,
    "sorted": sorted,
    "enumerate": enumerate,
    "zip": zip,
    "round": round,
    "isinstance": isinstance,
    "True": True,
    "False": False,
    "None": None,
}}

def safe_import(name, globals=None, locals=None, fromlist=(), level=0):
    if name == "random":
        return random
    raise ImportError(f"Module '{{name}}' is blocked in the exercise sandbox.")

SAFE_BUILTINS["__import__"] = safe_import

namespace = {{"__builtins__": SAFE_BUILTINS, "__name__": "__main__"}}
stdout_buf = io.StringIO()

with contextlib.redirect_stdout(stdout_buf):
    exec(compile(USER_CODE, "<exercise>", "exec"), namespace, namespace)

out = stdout_buf.getvalue()

# Inspect runtime values for exercise verification (without polluting stdout)
summary = {{
    "stdout": out,
    "vars": {{k: repr(v) for k, v in namespace.items() if not k.startswith("_") and k != "random"}},
}}
print("__SANDBOX_META__:" + json.dumps(summary))
"""


def execute_python_safely(code: str, level: int | None = None) -> dict[str, Any]:
    """Validate and run Python code in an isolated subprocess."""
    try:
        tree = validate_ast(code)
    except SyntaxError as exc:
        line_info = f" on line {exc.lineno}" if exc.lineno else ""
        return {
            "executed": False,
            "realPython": True,
            "stdout": "",
            "stderr": f"SyntaxError{line_info}: {exc.msg}",
            "vars": {},
            "tree": None,
        }
    except SandboxSecurityError as exc:
        return {
            "executed": False,
            "realPython": True,
            "stdout": "",
            "stderr": str(exc),
            "vars": {},
            "tree": None,
        }

    runner = _build_runner_script(code, level=level)
    python_exe = sys.executable

    try:
        proc = subprocess.run(
            [python_exe, "-I", "-c", runner],
            capture_output=True,
            text=True,
            timeout=EXECUTION_TIMEOUT_SECONDS,
            env={
                "SYSTEMROOT": os.environ.get("SYSTEMROOT", ""),
                "PYTHONIOENCODING": "utf-8",
            },
        )
    except subprocess.TimeoutExpired:
        return {
            "executed": False,
            "realPython": True,
            "stdout": "",
            "stderr": "Execution timed out (limit: 2.5 seconds). Check for infinite loops.",
            "vars": {},
            "tree": tree,
        }

    if proc.returncode != 0:
        err_lines = [line for line in proc.stderr.strip().splitlines() if line.strip()]
        # Trim internal runner stack frames so beginners see a clean Python traceback
        clean_err = "\n".join(err_lines[-4:]) if err_lines else "Runtime error during execution."
        return {
            "executed": True,
            "realPython": True,
            "stdout": "",
            "stderr": clean_err[:MAX_OUTPUT_CHARS],
            "vars": {},
            "tree": tree,
        }

    raw_out = proc.stdout
    meta_marker = "__SANDBOX_META__:"
    stdout_text = raw_out
    meta_vars: dict[str, str] = {}

    if meta_marker in raw_out:
        before, after = raw_out.rsplit(meta_marker, 1)
        stdout_text = before
        try:
            meta = json.loads(after.strip())
            stdout_text = meta.get("stdout", before)
            meta_vars = meta.get("vars", {})
        except json.JSONDecodeError:
            pass

    return {
        "executed": True,
        "realPython": True,
        "stdout": stdout_text[:MAX_OUTPUT_CHARS],
        "stderr": "",
        "vars": meta_vars,
        "tree": tree,
    }


def _find_random_calls(tree: ast.Module) -> list[tuple[str, ast.Call]]:
    """Find calls to random.<fn>(...) or imported <fn>(...) in the AST."""
    imported_random_aliases: set[str] = set()
    imported_direct_funcs: dict[str, str] = {}

    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for alias in node.names:
                if alias.name == "random":
                    imported_random_aliases.add(alias.asname or "random")
        elif isinstance(node, ast.ImportFrom) and node.module == "random":
            for alias in node.names:
                imported_direct_funcs[alias.asname or alias.name] = alias.name

    calls: list[tuple[str, ast.Call]] = []
    for node in ast.walk(tree):
        if isinstance(node, ast.Call):
            func = node.func
            if isinstance(func, ast.Attribute) and isinstance(func.value, ast.Name):
                if func.value.id in imported_random_aliases:
                    calls.append((func.attr, node))
            elif isinstance(func, ast.Name) and func.id in imported_direct_funcs:
                calls.append((imported_direct_funcs[func.id], node))
    return calls


def _eval_literal_int(node: ast.AST) -> int | None:
    if isinstance(node, ast.Constant) and isinstance(node.value, int) and not isinstance(node.value, bool):
        return node.value
    if isinstance(node, ast.UnaryOp) and isinstance(node.op, ast.USub):
        inner = _eval_literal_int(node.operand)
        return -inner if inner is not None else None
    return None


def _has_print_call(tree: ast.Module) -> bool:
    return any(
        isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == "print"
        for node in ast.walk(tree)
    )


def _has_list_of_length(tree: ast.Module, exact_len: int) -> bool:
    for node in ast.walk(tree):
        if isinstance(node, ast.List) and len(node.elts) == exact_len:
            return True
    return False


def check_exercise(level: int, code: str) -> dict[str, Any]:
    """Run user code in real Python and verify it satisfies the level's coding exercise."""
    exec_result = execute_python_safely(code, level=level)
    tree: ast.Module | None = exec_result.pop("tree", None)

    if exec_result["stderr"]:
        return {
            **exec_result,
            "passed": False,
            "feedback": "Python reported an error when running your code. Read the output message and fix it!",
        }

    if tree is None:
        return {
            **exec_result,
            "passed": False,
            "feedback": "Could not parse your code.",
        }

    calls = _find_random_calls(tree)
    stdout = exec_result["stdout"].strip()
    has_print = _has_print_call(tree)

    if level == 1:
        # Exercise: Generate and print a random number between 1 and 50 using random.randint()
        randint_calls = [c for name, c in calls if name == "randint"]
        if not randint_calls:
            return {
                **exec_result,
                "passed": False,
                "feedback": "Make sure you import `random` and call `random.randint(1, 50)`.",
            }
        call = randint_calls[0]
        if len(call.args) != 2:
            return {
                **exec_result,
                "passed": False,
                "feedback": "`random.randint(a, b)` requires two arguments: the start (1) and end (50).",
            }
        a = _eval_literal_int(call.args[0])
        b = _eval_literal_int(call.args[1])
        if a != 1 or b != 50:
            return {
                **exec_result,
                "passed": False,
                "feedback": "Check your range! The exercise asks for a number between 1 and 50 inclusive: `random.randint(1, 50)`.",
            }
        if not has_print or not stdout:
            return {
                **exec_result,
                "passed": False,
                "feedback": "Great use of `random.randint(1, 50)`! Now use `print(...)` to display the generated number.",
            }
        return {
            **exec_result,
            "passed": True,
            "feedback": "Mission logic verified! `random.randint(1, 50)` includes both 1 and 50.",
        }

    if level == 2:
        # Exercise: Five fruits in a list, select one randomly using random.choice()
        choice_calls = [c for name, c in calls if name == "choice"]
        if not _has_list_of_length(tree, 5):
            return {
                **exec_result,
                "passed": False,
                "feedback": "Create a Python list containing exactly 5 fruits (for example: `fruits = ['apple', 'banana', 'mango', 'grape', 'orange']`).",
            }
        if not choice_calls:
            return {
                **exec_result,
                "passed": False,
                "feedback": "Use `random.choice(fruits)` to pick one fruit from your list.",
            }
        if not has_print or not stdout:
            return {
                **exec_result,
                "passed": False,
                "feedback": "Print the randomly chosen fruit using `print(...)` so you can see the result!",
            }
        return {
            **exec_result,
            "passed": True,
            "feedback": "Excellent! `random.choice()` selected one random fruit from your 5-item list.",
        }

    if level == 3:
        # Exercise: List of five numbers, shuffle it in-place using random.shuffle()
        shuffle_calls = [c for name, c in calls if name == "shuffle"]
        if not _has_list_of_length(tree, 5):
            return {
                **exec_result,
                "passed": False,
                "feedback": "Create a list of 5 numbers (for example: `numbers = [1, 2, 3, 4, 5]`).",
            }
        if not shuffle_calls:
            return {
                **exec_result,
                "passed": False,
                "feedback": "Call `random.shuffle(numbers)` to shuffle your list in place.",
            }
        if not has_print or not stdout:
            return {
                **exec_result,
                "passed": False,
                "feedback": "Remember: `random.shuffle()` modifies the original list and returns `None`. Print the list variable afterward!",
            }
        if stdout == "None":
            return {
                **exec_result,
                "passed": False,
                "feedback": "Aha! You printed `None` because `random.shuffle()` modifies the list in-place and returns `None`. Call `random.shuffle(numbers)` on its own line, then `print(numbers)`!",
            }
        return {
            **exec_result,
            "passed": True,
            "feedback": "Spot on! Notice how `random.shuffle()` reorders the original list directly in-place.",
        }

    if level == 4:
        # Exercise: Six names in a list, select 3 unique names using random.sample()
        sample_calls = [c for name, c in calls if name == "sample"]
        if not _has_list_of_length(tree, 6):
            return {
                **exec_result,
                "passed": False,
                "feedback": "Create a list with 6 names first (for example: `names = ['Alex', 'Nova', 'Leo', 'Maya', 'Sam', 'Zoe']`).",
            }
        if not sample_calls:
            return {
                **exec_result,
                "passed": False,
                "feedback": "Use `random.sample(names, 3)` to select 3 unique names without duplicates.",
            }
        call = sample_calls[0]
        k_val = _eval_literal_int(call.args[1]) if len(call.args) >= 2 else None
        if k_val != 3:
            return {
                **exec_result,
                "passed": False,
                "feedback": "Pass `3` as the second argument `k` to `random.sample(names, 3)`.",
            }
        if not has_print or not stdout:
            return {
                **exec_result,
                "passed": False,
                "feedback": "Print the returned list of 3 unique names with `print(...)`.",
            }
        return {
            **exec_result,
            "passed": True,
            "feedback": "Great work! `random.sample(population, 3)` guarantees 3 unique items with no repeats.",
        }

    if level == 5:
        # Exercise: Generate random number from 1 to 10 using random.randrange()
        rr_calls = [c for name, c in calls if name == "randrange"]
        if not rr_calls:
            return {
                **exec_result,
                "passed": False,
                "feedback": "Use `random.randrange(1, 11)` to generate a number from 1 to 10.",
            }
        call = rr_calls[0]
        if len(call.args) < 2:
            return {
                **exec_result,
                "passed": False,
                "feedback": "Specify both start and stop: `random.randrange(1, 11)`.",
            }
        start_val = _eval_literal_int(call.args[0])
        stop_val = _eval_literal_int(call.args[1])
        if start_val != 1 or stop_val != 11:
            if start_val == 1 and stop_val == 10:
                return {
                    **exec_result,
                    "passed": False,
                    "feedback": "Watch out! `random.randrange(1, 10)` excludes `10` (it only gives 1..9). Use `11` as the stop value to include `10`!",
                }
            return {
                **exec_result,
                "passed": False,
                "feedback": "To generate 1 through 10 inclusive, use `random.randrange(1, 11)` because `stop` is excluded.",
            }
        if not has_print or not stdout:
            return {
                **exec_result,
                "passed": False,
                "feedback": "Print the generated number using `print(...)`.",
            }
        return {
            **exec_result,
            "passed": True,
            "feedback": "Mastered! `random.randrange(1, 11)` includes 1 and stops before 11, so 10 is possible!",
        }

    return {
        **exec_result,
        "passed": True,
        "feedback": "Code executed in Python.",
    }
