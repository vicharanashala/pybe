// Runs the learner's code as real Python, off the main thread.
//
// 1. Inside PyBe we use PyBe's shared runner (library/learning/python-client.mjs).
// 2. Opened on its own, for example by double-clicking index.html, that file is
//    not there, so we start a small worker with the same Pyodide version.
//
// Both ways, runPython(code) resolves to { output, error }.
const PYODIDE = "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/";
const RUN_LIMIT_MS = 8000;
const LOAD_LIMIT_MS = 90000;

const WORKER_SOURCE = `
  importScripts("${PYODIDE}pyodide.js");
  const ready = loadPyodide({ indexURL: "${PYODIDE}" });
  ready.then(() => postMessage({ ready: true }), (e) => postMessage({ failed: e.message }));
  onmessage = async ({ data }) => {
    const py = await ready;
    let output = "";
    py.setStdout({ batched: (line) => (output += line + "\\n") });
    const names = py.toPy({});
    try {
      py.runPython(data, { globals: names });
      postMessage({ output, error: "" });
    } catch (e) {
      postMessage({ output, error: e.message });
    } finally {
      names.destroy();
    }
  };
`;

let ownWorker = null;

function startOwnWorker() {
  if (ownWorker) return ownWorker;
  const url = URL.createObjectURL(new Blob([WORKER_SOURCE], { type: "text/javascript" }));
  const worker = new Worker(url);
  const loaded = new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), LOAD_LIMIT_MS);
    worker.onmessage = ({ data }) => {
      clearTimeout(timer);
      data.ready ? resolve() : reject(new Error(data.failed));
    };
    worker.onerror = () => { clearTimeout(timer); reject(new Error("load")); };
  });
  loaded.catch(() => stopOwnWorker());
  ownWorker = { worker, loaded };
  return ownWorker;
}

function stopOwnWorker() {
  ownWorker?.worker.terminate();
  ownWorker = null;
}

async function runInOwnWorker(code) {
  const { worker, loaded } = startOwnWorker();
  try {
    await loaded;
  } catch {
    return { output: "", error: "Python could not load. Check your internet connection, then run it again." };
  }
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      stopOwnWorker();
      resolve({ output: "", error: "The code ran for too long, so it was stopped. Look for a loop that never ends." });
    }, RUN_LIMIT_MS);
    worker.onmessage = ({ data }) => { clearTimeout(timer); resolve(data); };
    worker.postMessage(code);
  });
}

let sharedRunner;

function findSharedRunner() {
  sharedRunner ??= (async () => {
    if (!location.protocol.startsWith("http")) return null;
    try {
      const found = await fetch("/learning/python-client.mjs", { method: "HEAD" });
      if (!found.ok || !/javascript/.test(found.headers.get("content-type") || "")) return null;
      return await import("/learning/python-client.mjs");
    } catch {
      return null;
    }
  })();
  return sharedRunner;
}

// One run at a time. If the learner moves on during a slow run, the next one waits.
let lastRun = Promise.resolve();

function runPython(code) {
  lastRun = lastRun.then(() => runNow(code));
  return lastRun;
}

async function runNow(code) {
  try {
    const shared = await findSharedRunner();
    const { output, error } = shared
      ? await shared.runPython(code, { timeoutMs: RUN_LIMIT_MS })
      : await runInOwnWorker(code);
    return { output: output || "", error: error || "" };
  } catch (e) {
    return { output: "", error: `Python could not run: ${e.message}` };
  }
}

// Called a few screens early, so Python is usually ready before it is needed.
async function warmUpPython() {
  if (await findSharedRunner()) return;
  startOwnWorker();
}
