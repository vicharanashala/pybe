// Runs Python (Pyodide) off the main thread so a runaway loop cannot freeze the page.
const PYODIDE_VERSION = "0.27.7";
const BASE = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

let runExercise = null;

const ready = (async () => {
  importScripts(BASE + "pyodide.js");
  const pyodide = await loadPyodide({ indexURL: BASE });
  const source = await (await fetch("harness.py")).text();
  pyodide.runPython(source);
  runExercise = pyodide.globals.get("run_exercise");
})();

ready
  .then(() => postMessage({ type: "ready" }))
  .catch((err) => postMessage({ type: "init-error", message: String((err && err.message) || err) }));

onmessage = async (event) => {
  const message = event.data;
  if (message.type !== "run") return;
  try {
    await ready;
  } catch {
    return;
  }
  let result;
  try {
    result = JSON.parse(runExercise(message.payload));
  } catch (err) {
    result = {
      output: "",
      error: "The Python runtime stopped unexpectedly: " + ((err && err.message) || err),
      checks: [],
      files: {},
    };
  }
  postMessage({ type: "result", id: message.id, result });
};
