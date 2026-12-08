// Real Python in the browser (Pyodide), loaded only when the learner reaches Dawn.
import game from '../data/game.json'

const PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js'
let ready = null

function load() {
  if (ready) return ready
  ready = new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = PYODIDE
    s.onload = () => window.loadPyodide().then(resolve, reject)
    s.onerror = () => reject(new Error('Could not download Python. Check your internet connection and try again.'))
    document.head.append(s)
  }).catch((err) => {
    ready = null
    throw err
  })
  return ready
}

// Runs the learner's scroll with the same tracer used to record every night.
export async function traceScroll(scroll) {
  const py = await load()
  const ns = py.globals.get('dict')()
  ns.set('TRACER', game.tracer)
  ns.set('PRELUDE', game.prelude)
  ns.set('HARNESS', game.harness)
  ns.set('SCROLL_TEXT', scroll)
  const json = await py.runPythonAsync(
    `import json\nexec(TRACER)\njson.dumps(run_scroll(PRELUDE, HARNESS, SCROLL_TEXT))`,
    { globals: ns },
  )
  ns.destroy()
  return JSON.parse(json)
}
