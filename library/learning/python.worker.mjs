let runtimePromise;
export function usesSqlite3(code) {
  if (typeof code !== "string") return false;
  return code.split(/\r?\n/).some((line) => {
    const uncommented = line.replace(/#.*$/, "");
    return /(?:^|;)\s*(?:import\s+[^;]*\bsqlite3\b|from\s+sqlite3\s+import\b)/.test(
      uncommented,
    );
  });
}
export function createSqliteLoader() {
  let sqlitePromise = null;
  return async function ensureSqlite(python, code) {
    if (!usesSqlite3(code)) return false;
    if (!sqlitePromise) {
      sqlitePromise = Promise.resolve()
        .then(() => python.loadPackage("sqlite3"))
        .catch((error) => {
          sqlitePromise = null;
          throw error;
        });
    }
    await sqlitePromise;
    return true;
  };
}
const ensureSqlite = createSqliteLoader();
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
if (typeof self !== "undefined" && typeof self.postMessage === "function") {
  self.onmessage = async ({ data: { id, code, input, inspect, fixtures } }) => {
    try {
      const python = await runtime();
      try {
        await ensureSqlite(python, code);
      } catch (error) {
        self.postMessage({
          id,
          result: {
            output: "",
            error: `SQLite could not be loaded: ${error.message}`,
            variables: {},
            trace: [],
          },
        });
        return;
      }
      self.postMessage({ id, status: "ready" });
      python.globals.set(
        "_pybe_request",
        JSON.stringify({ code, input, inspect, fixtures }),
      );
      const result = JSON.parse(
        await python.runPythonAsync("_pybe_execute(_pybe_request)"),
      );
      self.postMessage({ id, result });
    } catch (error) {
      self.postMessage({
        id,
        result: {
          output: "",
          error: `Python could not run: ${error.message}`,
          variables: {},
          trace: [],
        },
      });
    }
  };
}
