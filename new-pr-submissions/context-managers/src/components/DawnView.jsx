import { useMemo, useState } from 'react'
import Scene from './Scene.jsx'
import { Console, Dialogue, LedgerPage } from './Bits.jsx'
import { playable, sceneAt } from '../lib/playback.js'
import { usePlayback } from '../lib/usePlayback.js'
import { traceScroll } from '../lib/python.js'
import game from '../data/game.json'

const ROOMS = ['clock room']

// The last task: the learner writes the whole pact and real Python judges it.
export default function DawnView({ onFinished, onRestart }) {
  const f = game.final
  const [phase, setPhase] = useState('story')
  const [code, setCode] = useState(f.starter)
  const [raw, setRaw] = useState([])
  const [status, setStatus] = useState('')
  const [result, setResult] = useState(null)
  const events = useMemo(() => playable(raw), [raw])
  const play = usePlayback(events, () => {
    const out = raw.filter((e) => e.t === 'out').map((e) => e.s)
    const ok = out.length === f.expect.length && out.every((s, k) => s === f.expect[k])
    setResult({ ok, missing: f.expect.find((s, k) => out[k] !== s) })
    if (ok) onFinished()
  })
  const scene = sceneAt(events, play.i, ROOMS)

  const run = async () => {
    setResult(null)
    setStatus('Waking up real Python. The first time takes a few seconds…')
    try {
      const ev = await traceScroll(code)
      setStatus('')
      setRaw(ev)
      setPhase('running')
      setTimeout(play.start, 0)
    } catch (err) {
      setStatus(err.message || String(err))
    }
  }

  const onKey = (e) => {
    if (e.key !== 'Tab') return
    e.preventDefault()
    const el = e.target
    const s = el.selectionStart
    const next = code.slice(0, s) + '    ' + code.slice(el.selectionEnd)
    setCode(next)
    requestAnimationFrame(() => { el.selectionStart = el.selectionEnd = s + 4 })
  }

  return (
    <section className="night">
      <header className="night-head">
        <p className="kicker">The last night</p>
        <h2>{f.title}</h2>
      </header>
      <div className="stage">
        <Scene rooms={ROOMS} state={scene} resetting={result && !result.ok} />
        {phase === 'story' ? (
          <Dialogue lines={f.story} onDone={() => setPhase('write')} />
        ) : (
          <div className="desk">
            <div className="desk-left">
              <p className="task">{f.task}</p>
              <textarea className="editor" value={code} spellCheck="false" rows={16}
                onChange={(e) => setCode(e.target.value)} onKeyDown={onKey} aria-label="Your scroll" />
              <div className="row">
                <button type="button" className="btn big" onClick={run} disabled={play.playing}>Run the night in real Python</button>
                <button type="button" className="btn ghost" onClick={() => setCode(f.starter)}>Start over</button>
              </div>
              {status && <p className="muted">{status}</p>}
            </div>
            <div className="desk-right">
              <Console lines={scene.said} />
              {result && !result.ok && (
                <div className="verdict repeat">
                  <h3>The night repeats.</h3>
                  <p>Tock expected to hear: <code>{result.missing}</code></p>
                  <p className="muted">Way in: open the door and return it. Way out: shut the door, and do not return True.</p>
                </div>
              )}
              {result?.ok && (
                <div className="verdict dawn final">
                  <h3>Morning.</h3>
                  <p>{f.win}</p>
                  <p className="ledger-note">The Keeper's Ledger is complete.</p>
                  {game.nights.map((n) => <LedgerPage key={n.id} page={n.ledger} />)}
                  <button type="button" className="btn ghost" onClick={onRestart}>Play from the first night</button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
