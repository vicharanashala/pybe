// One worker-backed runtime for all integrated lessons; never blocks the UI.
let worker = null,
  pending = null,
  sequence = 0;
function destroy() {
  worker?.terminate();
  worker = null;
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
function emptyResult(error) {
  return {
    output: "",
    error,
    variables: {},
    trace: [],
    truncated: false,
  };
}
export function cancelPython() {
  if (pending) {
    clearTimeout(pending.timer);
    pending.resolve(emptyResult("Execution cancelled."));
    pending = null;
  }
  destroy();
}
export function runPython(
  code,
  {
    timeoutMs = 20000,
    input = [],
    inspect = false,
    fixtures = {},
    maxSteps = DEFAULT_MAX_STEPS,
  } = {},
) {
  if (pending)
    return Promise.resolve(
      emptyResult(
        "Another Python exercise is running. Cancel it before starting a new one.",
      ),
    );
  const clampedMaxSteps = normalizeMaxSteps(maxSteps);
  return new Promise((resolve) => {
    try {
      if (!worker) {
        worker = new Worker("/learning/python.worker.mjs", { type: "module" });
        worker.onmessage = ({ data }) => {
          if (!pending || data.id !== pending.id) return;
          // Runtime download gets its own deadline; execution gets a fresh one.
          if (data.status === "ready") {
            clearTimeout(pending.timer);
            pending.timer = setTimeout(
              () =>
                finishTimeout(
                  "The code took too long. Check its stopping condition and try again.",
                ),
              timeoutMs,
            );
            return;
          }
          clearTimeout(pending.timer);
          const done = pending.resolve;
          pending = null;
          done({ truncated: false, ...data.result });
        };
        worker.onerror = (event) => {
          if (pending) {
            clearTimeout(pending.timer);
            const done = pending.resolve;
            pending = null;
            done(
              emptyResult(
                event.message || "Python could not start. Please try again.",
              ),
            );
          }
          destroy();
        };
      }
      const id = ++sequence;
      pending = {
        id,
        resolve,
        timer: setTimeout(
          () =>
            finishTimeout(
              "Python could not load in time. Check your connection and try again.",
            ),
          90000,
        ),
      };
      worker.postMessage({
        id,
        code,
        input,
        inspect,
        fixtures,
        maxSteps: clampedMaxSteps,
      });
    } catch (error) {
      if (pending) clearTimeout(pending.timer);
      pending = null;
      destroy();
      resolve(emptyResult(error.message));
    }
  });
}
function finishTimeout(message) {
  if (!pending) return;
  const done = pending.resolve;
  pending = null;
  destroy();
  done(emptyResult(message));
}
