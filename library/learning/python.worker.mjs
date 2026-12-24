let runtimePromise;
async function runtime() {
  if (!runtimePromise)
    runtimePromise = (async () => {
      const { loadPyodide } = await import(
        "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.mjs"
      );
      const pyodide = await loadPyodide({
        indexURL: "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/",
      });
      const response = await fetch("/learning/python-runtime.py");
      if (!response.ok)
        throw new Error("The shared Python runner is unavailable.");
      pyodide.runPython(await response.text());
      return pyodide;
    })().catch((error) => {
      runtimePromise = null;
      throw error;
    });
  return runtimePromise;
}
const DEFAULT_MAX_STEPS = 250;
function normalizeMaxSteps(raw) {
  if (raw === undefined || raw === null || typeof raw === "boolean") {
    return DEFAULT_MAX_STEPS;
  }
  const value = Number(raw);
  if (!Number.isFinite(value)) return DEFAULT_MAX_STEPS;
  return Math.max(1, Math.min(2000, Math.trunc(value)));
}
self.onmessage = async ({
  data: { id, code, input, inspect, fixtures, maxSteps },
}) => {
  try {
    const python = await runtime();
    self.postMessage({ id, status: "ready" });
    python.globals.set(
      "_pybe_request",
      JSON.stringify({
        code,
        input,
        inspect,
        fixtures,
        maxSteps: normalizeMaxSteps(maxSteps),
      }),
    );
    const result = JSON.parse(
      await python.runPythonAsync("_pybe_execute(_pybe_request)"),
    );
    self.postMessage({ id, result: { truncated: false, ...result } });
  } catch (error) {
    self.postMessage({
      id,
      result: {
        output: "",
        error: `Python could not run: ${error.message}`,
        variables: {},
        trace: [],
        truncated: false,
      },
    });
  }
};
