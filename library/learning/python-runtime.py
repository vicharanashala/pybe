"""Shared isolated-per-run Python namespace, output capture and optional tracing.

Executed in the browser worker, never as learner code on the local server.
Also exercised with CPython in the integration tests.
"""
import builtins
import contextlib
import io
import json
import sys
import traceback


_PYBE_IGNORED_NAMES = ("input", "get_coin_inserted", "ask_for_pin", "correct_pin")
_PYBE_IMMUTABLE_TYPES = (
    type(None),
    bool,
    int,
    float,
    complex,
    str,
    bytes,
    tuple,
    frozenset,
    range,
    slice,
)
_PYBE_DEFAULT_MAX_STEPS = 250
_PYBE_MIN_MAX_STEPS = 1
_PYBE_MAX_MAX_STEPS = 2000
_PYBE_MAX_HEAP_OBJECTS = 64
_PYBE_MAX_HEAP_CHILDREN = 32
_PYBE_MAX_HEAP_DEPTH = 4


def _pybe_clamp_max_steps(raw_value):
    if isinstance(raw_value, bool):
        return _PYBE_DEFAULT_MAX_STEPS
    try:
        value = int(raw_value)
    except (TypeError, ValueError):
        return _PYBE_DEFAULT_MAX_STEPS
    return max(_PYBE_MIN_MAX_STEPS, min(_PYBE_MAX_MAX_STEPS, value))


def _pybe_safe_repr(value, limit=1000):
    try:
        return repr(value)[:limit]
    except Exception:
        return "<unavailable>"


def _pybe_safe_str(value, limit=1000):
    try:
        return str(value)[:limit]
    except Exception:
        return "<unavailable>"


def _pybe_is_visible_name(key):
    return not (key.startswith("_") or key.startswith(".") or key in _PYBE_IGNORED_NAMES)


def _pybe_is_mutable_heap_object(value):
    if isinstance(value, _PYBE_IMMUTABLE_TYPES):
        return False
    value_type = type(value)
    if callable(value) or value_type.__name__ == "module":
        return False
    if isinstance(value, (list, dict, set, bytearray)):
        return True
    if value_type.__module__ == "collections" and value_type.__name__ == "deque":
        return True
    return hasattr(value, "__dict__") or value_type.__module__ == "__main__"


def _pybe_execute(request_json):
    request = json.loads(request_json)
    output, errors = io.StringIO(), io.StringIO()
    namespace = {"__name__": "__main__"}
    trace = []
    truncated = False
    inspect_enabled = bool(request.get("inspect"))
    max_steps = _pybe_clamp_max_steps(request.get("maxSteps", _PYBE_DEFAULT_MAX_STEPS))
    supplied_input = iter(request.get("input", []))
    coins, pins = iter([5, 10, 2, 3] * 100), iter([9999, 0, 1234, 1234] * 100)

    def lesson_input(prompt=""):
        print(prompt, end="")
        try:
            return str(next(supplied_input))
        except StopIteration:
            raise EOFError("Add an input value for each input() call and run again.") from None

    namespace.update(input=lesson_input, get_coin_inserted=lambda: next(coins),
                     ask_for_pin=lambda: next(pins), correct_pin=1234)

    def make_fixture(definition):
        def fictional_operation(*args, **kwargs):
            if definition.get('raises'):
                exception_type = namespace[definition['raises']]
                raise exception_type(definition.get('message', ''))
            return definition.get('returns')
        return fictional_operation

    for name, definition in request.get('fixtures', {}).items():
        namespace[name] = make_fixture(definition)

    def snapshot(values):
        result = {}
        for key, value in list(values.items()):
            if not _pybe_is_visible_name(key):
                continue
            if callable(value) or type(value).__name__ == "module":
                continue
            result[key] = _pybe_safe_repr(value)
        return result

    # Retain traced mutable objects for the lifetime of this single run so
    # CPython/Pyodide cannot recycle memory addresses and falsely alias new objects.
    heap_registry = {}
    next_heap_id = 1
    active_frames = []
    prev_frame_state = {}
    line_visits = {}
    last_stdout_len = 0

    def register_heap_object(value):
        nonlocal next_heap_id
        obj_id = id(value)
        existing = heap_registry.get(obj_id)
        if existing is not None:
            return existing[0]
        synthetic_id = f"h{next_heap_id}"
        next_heap_id += 1
        heap_registry[obj_id] = (synthetic_id, value)
        return synthetic_id

    def capture_scope(values):
        variables = {}
        refs = {}
        heap = {}
        pending = []

        def enqueue(value, depth):
            if depth > _PYBE_MAX_HEAP_DEPTH:
                return None
            hid = register_heap_object(value)
            if hid in heap or len(heap) >= _PYBE_MAX_HEAP_OBJECTS:
                return hid
            heap[hid] = {
                "type": type(value).__name__,
                "repr": _pybe_safe_repr(value),
            }
            if depth < _PYBE_MAX_HEAP_DEPTH:
                pending.append((hid, value, depth))
            return hid

        for key, value in list(values.items()):
            if not _pybe_is_visible_name(key):
                continue
            if callable(value) or type(value).__name__ == "module":
                continue
            variables[key] = _pybe_safe_repr(value)
            if _pybe_is_mutable_heap_object(value):
                hid = enqueue(value, 0)
                if hid is not None:
                    refs[key] = hid

        cursor = 0
        while cursor < len(pending):
            hid, obj, depth = pending[cursor]
            cursor += 1
            child_refs = {}
            value_type = type(obj)
            if isinstance(obj, list):
                for index, item in enumerate(obj[:_PYBE_MAX_HEAP_CHILDREN]):
                    if _pybe_is_mutable_heap_object(item):
                        child_id = enqueue(item, depth + 1)
                        if child_id is not None:
                            child_refs[str(index)] = child_id
            elif isinstance(obj, dict):
                for k, v in list(obj.items())[:_PYBE_MAX_HEAP_CHILDREN]:
                    if _pybe_is_mutable_heap_object(v):
                        child_id = enqueue(v, depth + 1)
                        if child_id is not None:
                            child_refs[_pybe_safe_repr(k, 80)] = child_id
            elif value_type.__module__ == "collections" and value_type.__name__ == "deque":
                for index, item in enumerate(list(obj)[:_PYBE_MAX_HEAP_CHILDREN]):
                    if _pybe_is_mutable_heap_object(item):
                        child_id = enqueue(item, depth + 1)
                        if child_id is not None:
                            child_refs[str(index)] = child_id
            elif hasattr(obj, "__dict__") and not isinstance(obj, (set, bytearray)):
                for attr, val in list(getattr(obj, "__dict__", {}).items()):
                    if attr.startswith("_"):
                        continue
                    if len(child_refs) >= _PYBE_MAX_HEAP_CHILDREN:
                        break
                    if _pybe_is_mutable_heap_object(val):
                        child_id = enqueue(val, depth + 1)
                        if child_id is not None:
                            child_refs[attr] = child_id
            if child_refs:
                heap[hid]["refs"] = child_refs

        return variables, refs, heap

    def tracer(frame, event, arg):
        nonlocal truncated, last_stdout_len
        if truncated:
            return None
        if frame.f_code.co_filename != "<pybe-lesson>":
            return None
        if event not in ("call", "line", "return", "exception"):
            return tracer
        if len(trace) >= max_steps:
            truncated = True
            return None

        lineno = frame.f_lineno
        func_name = frame.f_code.co_name
        if event == "call":
            active_frames.append({"func": func_name, "line": lineno})
        elif active_frames:
            active_frames[-1]["line"] = lineno

        depth = max(0, len(active_frames) - 1)
        if event == "line":
            visit_count = line_visits.get(lineno, 0) + 1
            line_visits[lineno] = visit_count
        else:
            visit_count = line_visits.get(lineno, 0)

        variables, refs, heap = capture_scope(frame.f_locals)
        frame_key = id(frame)
        prev_vars, prev_refs = prev_frame_state.get(frame_key, ({}, {}))
        changed = [
            key
            for key, value in variables.items()
            if prev_vars.get(key) != value or prev_refs.get(key) != refs.get(key)
        ]
        prev_frame_state[frame_key] = (variables, refs)

        current_out = output.getvalue()
        if len(current_out) > last_stdout_len:
            stdout_delta = current_out[last_stdout_len:last_stdout_len + 5000]
            last_stdout_len = len(current_out)
        else:
            stdout_delta = ""

        return_value = _pybe_safe_repr(arg) if event == "return" else None
        exception_info = None
        if event == "exception" and arg is not None:
            exc_type, exc_value, _ = arg
            exception_info = {
                "type": getattr(exc_type, "__name__", str(exc_type)),
                "message": (
                    _pybe_safe_str(exc_value)
                    if isinstance(exc_value, BaseException)
                    else _pybe_safe_repr(exc_value)
                ),
            }

        trace.append({
            "event": event,
            "line": lineno,
            "func": func_name,
            "depth": depth,
            "visitCount": visit_count,
            "variables": variables,
            "refs": refs,
            "heap": heap,
            "changed": changed,
            "stdout": stdout_delta,
            "returnValue": return_value,
            "exception": exception_info,
            "stack": [entry.copy() for entry in active_frames],
        })

        if event == "return":
            if active_frames:
                active_frames.pop()
            prev_frame_state.pop(frame_key, None)

        return tracer

    error = None
    previous_trace = sys.gettrace()
    previous_input = builtins.input
    with contextlib.redirect_stdout(output), contextlib.redirect_stderr(errors):
        try:
            builtins.input = lesson_input
            if inspect_enabled:
                sys.settrace(tracer)
            exec(compile(request["code"], "<pybe-lesson>", "exec"), namespace, namespace)
        except BaseException:
            error = traceback.format_exc()
        finally:
            sys.settrace(previous_trace)
            builtins.input = previous_input
    return json.dumps({
        "output": output.getvalue()[:50000],
        "error": error,
        "stderr": errors.getvalue()[:5000],
        "variables": snapshot(namespace),
        "trace": trace,
        "truncated": truncated,
    })
