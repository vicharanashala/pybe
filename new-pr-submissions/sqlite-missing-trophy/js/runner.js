// Runs Python in a worker so an endless loop can be stopped without freezing the page.
// The worker is built from a string so the study also opens straight from index.html.
window.Runner = (() => {
  const BASE = 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/';
  const LIMIT_MS = 10000;
  const workerSource = `
    let ready;
    async function boot(harness) {
      importScripts('${BASE}pyodide.js');
      const py = await loadPyodide({ indexURL: '${BASE}' });
      await py.loadPackage('sqlite3');
      py.runPython(harness);
      return py;
    }
    onmessage = async ({ data }) => {
      try {
        if (data.harness) { ready = boot(data.harness); await ready; postMessage({ ready: true }); return; }
        const fn = (await ready).globals.get(data.fn);
        postMessage({ id: data.id, value: fn(...data.args) });
        fn.destroy();
      } catch (e) { postMessage({ id: data.id, failed: String(e && e.message || e) }); }
    };`;

  let worker, booting, nextId = 0;
  const waiting = new Map();

  function start() {
    if (booting) return booting;
    booting = new Promise((resolve, reject) => {
      worker = new Worker(URL.createObjectURL(new Blob([workerSource], { type: 'text/javascript' })));
      worker.onmessage = ({ data }) => {
        if (data.ready) return resolve();
        if (data.id === undefined) return reject(new Error(data.failed));
        const job = waiting.get(data.id);
        waiting.delete(data.id);
        if (job) data.failed ? job.reject(new Error(data.failed)) : job.resolve(JSON.parse(data.value));
      };
      worker.onerror = (e) => reject(new Error(e.message));
      worker.postMessage({ harness: window.HARNESS });
    });
    booting.catch(stop);
    return booting;
  }

  function stop() {
    if (worker) worker.terminate();
    worker = booting = undefined;
    waiting.clear();
  }

  async function call(fn, ...args) {
    try { await start(); } catch {
      throw new Error('Python could not download. Check the internet connection, then run it again.');
    }
    return new Promise((resolve, reject) => {
      const id = ++nextId;
      const timer = setTimeout(() => {
        stop();
        reject(new Error('This ran for ten seconds without finishing, so it was stopped. Look for a loop that never ends.'));
      }, LIMIT_MS);
      const done = (f) => (v) => { clearTimeout(timer); f(v); };
      waiting.set(id, { resolve: done(resolve), reject: done(reject) });
      worker.postMessage({ id, fn, args });
    });
  }

  return { start, call };
})();
