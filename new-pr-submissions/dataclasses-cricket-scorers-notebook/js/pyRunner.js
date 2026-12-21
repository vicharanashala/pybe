// pyRunner.js
// Runs the learner's Python inside a Web Worker using Pyodide, so an endless
// loop in their code cannot freeze the page. The first run downloads Pyodide
// from jsDelivr, which is why the study needs internet the first time.

(function () {
  'use strict';

  var PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
  var TIME_LIMIT_MS = 6000;
  var MAX_OUTPUT = 4000;

  // Python side. run_learner() executes the learner's code, then the checks for
  // that step, and sends everything back as one JSON string.
  var HARNESS = String.raw`
import io, json, contextlib

MAX_OUTPUT = ${MAX_OUTPUT}

def describe_error(exc, filename):
    line = None
    text = str(exc)
    tb = exc.__traceback__
    while tb is not None:
        if tb.tb_frame.f_code.co_filename == filename:
            line = tb.tb_lineno
        tb = tb.tb_next
    if isinstance(exc, SyntaxError) and exc.filename == filename:
        line = exc.lineno
        text = exc.msg
    return {"type": type(exc).__name__, "message": text, "line": line}

def run_learner(user_code, check_code):
    ns = {"__name__": "__main__"}
    result = {"output": "", "error": None, "checks": []}
    buffer = io.StringIO()
    try:
        with contextlib.redirect_stdout(buffer):
            exec(compile(user_code, "<your code>", "exec"), ns)
    except BaseException as exc:
        result["error"] = describe_error(exc, "<your code>")
    result["output"] = buffer.getvalue()[:MAX_OUTPUT]

    if result["error"] is None and check_code:
        def expect(label, test, hint=""):
            try:
                ok = bool(test())
                note = hint
            except BaseException as exc:
                ok = False
                note = (hint + " " if hint else "") + "Python said: " + type(exc).__name__ + ": " + str(exc)
            result["checks"].append({"label": label, "ok": ok, "hint": "" if ok else note})

        ns["expect"] = expect
        ns["__source__"] = user_code
        try:
            with contextlib.redirect_stdout(io.StringIO()):
                exec(compile(check_code, "<checks>", "exec"), ns)
        except BaseException as exc:
            result["checks"].append({
                "label": "Running the checks",
                "ok": False,
                "hint": "Python said: " + type(exc).__name__ + ": " + str(exc),
            })
    return json.dumps(result)
`;

  // This function is turned into text and run inside the worker, so it can't
  // use anything from the outer scope (PYODIDE_URL and HARNESS are pasted in).
  function workerMain() {
    var py = null;
    var starting = (async function () {
      importScripts(PYODIDE_URL + 'pyodide.js');
      py = await loadPyodide({ indexURL: PYODIDE_URL });
      py.runPython(HARNESS);
      self.postMessage({ type: 'ready' });
    })();

    starting.catch(function (err) {
      self.postMessage({ type: 'failed', message: String((err && err.message) || err) });
    });

    self.onmessage = async function (e) {
      try {
        await starting;
      } catch (x) {
        return;
      }
      var data = e.data;
      var fn = py.globals.get('run_learner');
      var json;
      try {
        json = fn(data.code, data.checks);
      } finally {
        fn.destroy();
      }
      self.postMessage({ type: 'result', id: data.id, json: json });
    };
  }

  // Node export so the checks can be tested outside the browser.
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { HARNESS: HARNESS };
    return;
  }

  var worker = null;
  var readyPromise = null;
  var readyResolve = null;
  var readyReject = null;
  var pending = null;
  var counter = 0;
  var status = 'loading';
  var listeners = [];

  function setStatus(next) {
    status = next;
    listeners.forEach(function (fn) { fn(next); });
  }

  function startWorker() {
    var source =
      'var PYODIDE_URL=' + JSON.stringify(PYODIDE_URL) + ';' +
      'var HARNESS=' + JSON.stringify(HARNESS) + ';' +
      '(' + workerMain.toString() + ')();';
    var url = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));

    setStatus('loading');
    readyPromise = new Promise(function (resolve, reject) {
      readyResolve = resolve;
      readyReject = reject;
    });
    readyPromise.catch(function () {});

    worker = new Worker(url);
    worker.onmessage = function (e) {
      var msg = e.data;
      if (msg.type === 'ready') {
        setStatus('ready');
        readyResolve();
      } else if (msg.type === 'failed') {
        setStatus('error');
        readyReject(new Error(msg.message));
      } else if (msg.type === 'result' && pending && pending.id === msg.id) {
        clearTimeout(pending.timer);
        var done = pending;
        pending = null;
        done.resolve(JSON.parse(msg.json));
      }
    };
    worker.onerror = function () {
      setStatus('error');
      readyReject(new Error('The Python worker could not start.'));
    };
  }

  function run(code, checks) {
    if (status === 'error') startWorker();
    return readyPromise.then(function () {
      return new Promise(function (resolve) {
        var id = ++counter;
        var timer = setTimeout(function () {
          // Took too long: throw this worker away and start a fresh one.
          worker.terminate();
          pending = null;
          startWorker();
          resolve({ timedOut: true, output: '', error: null, checks: [] });
        }, TIME_LIMIT_MS);
        pending = { id: id, resolve: resolve, timer: timer };
        worker.postMessage({ id: id, code: code, checks: checks || '' });
      });
    });
  }

  window.PyRunner = {
    run: run,
    onStatus: function (fn) {
      listeners.push(fn);
      fn(status);
    },
    start: function () {
      if (!worker) startWorker();
    }
  };
})();
