// Talks to python.worker.js. One worker, one run at a time.
// If a run goes over the time limit the worker is stopped and started again on the next run.

export function createRunner({ onStatus = () => {} } = {}) {
  let worker = null;
  let ready = null;
  let pending = null;
  let counter = 0;

  function start() {
    worker = new Worker(new URL("./python.worker.js", import.meta.url));
    onStatus("loading");
    ready = new Promise((resolve, reject) => {
      worker.onmessage = (event) => {
        const m = event.data;
        if (m.type === "ready") {
          onStatus("ready");
          resolve();
        } else if (m.type === "init-error") {
          reject(new Error(m.message));
        } else if (m.type === "result" && pending && pending.id === m.id) {
          const p = pending;
          pending = null;
          clearTimeout(p.timer);
          p.resolve(m.result);
        }
      };
      worker.onerror = (event) => reject(new Error(event.message || "The Python worker could not start."));
    });
    return ready;
  }

  function stop() {
    if (worker) worker.terminate();
    worker = null;
    ready = null;
    pending = null;
  }

  async function run({ code, check, files }, { timeoutMs = 10000 } = {}) {
    if (pending) return { failed: "busy" };
    if (!worker) start();
    try {
      await ready;
    } catch (err) {
      stop();
      return { failed: "load", message: err.message };
    }
    return new Promise((resolve) => {
      const id = ++counter;
      const timer = setTimeout(() => {
        stop();
        resolve({ failed: "timeout" });
      }, timeoutMs);
      pending = { id, resolve, timer };
      worker.postMessage({ type: "run", id, payload: JSON.stringify({ code, check, files }) });
    });
  }

  function warmUp() {
    if (!worker) start().catch(() => {});
  }

  return { run, warmUp, stop };
}
