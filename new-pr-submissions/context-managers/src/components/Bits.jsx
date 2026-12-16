import { useMemo, useState } from 'react'
import { colour } from '../lib/colour.js'

export function Dialogue({ lines, onDone }) {
  const [n, setN] = useState(1)
  const shown = lines.slice(0, n)
  const last = n >= lines.length
  return (
    <div className="dialogue">
      {shown.map(([who, text], i) => (
        <p key={i} className={`say say-${who}`}>
          {who === 'tock' && <span className="who">Tock</span>}
          {text}
        </p>
      ))}
      <button type="button" className="btn" onClick={() => (last ? onDone() : setN(n + 1))} autoFocus>
        {last ? 'Open the scroll' : 'Go on'}
      </button>
    </div>
  )
}

export function Console({ lines }) {
  return (
    <div className="console" aria-live="polite">
      <div className="console-title">What Tock says</div>
      {lines.length === 0 && <p className="console-empty">Quiet so far.</p>}
      {lines.map((s, i) => (
        <p key={i} className={
          s.startsWith('ALARM') ? 'out alarm' : s.startsWith('DAWN') ? `out dawn ${s.endsWith('all shut') ? 'safe' : 'bad'}` :
            s.startsWith('BROKEN') || s.startsWith('UNREADABLE') ? 'out torn' : 'out'}>
          {s}
        </p>
      ))}
    </div>
  )
}

export function Choice({ q, onRight }) {
  const [picked, setPicked] = useState(null)
  const right = picked === q.answer
  return (
    <div className="choice">
      <p className="q">{q.question}</p>
      <div className="choice-options">
        {q.options.map((o, i) => (
          <button key={i} type="button" disabled={right}
            className={`option ${picked === i ? (right ? 'is-right' : 'is-wrong') : ''}`}
            onClick={() => { setPicked(i); if (i === q.answer) onRight() }}>
            {o}
          </button>
        ))}
      </div>
      {picked !== null && <p className={`feedback ${right ? 'ok' : 'no'}`}>{right ? q.right : q.wrong}</p>}
    </div>
  )
}

export function OrderPuzzle({ items, onSolved }) {
  const shuffled = useMemo(() => [items[1], items[2], items[0]], [items])
  const [picked, setPicked] = useState([])
  const [state, setState] = useState('idle')
  const pick = (s) => {
    const next = [...picked, s]
    setPicked(next)
    if (next.length === items.length) {
      if (next.every((v, k) => v === items[k])) { setState('ok'); onSolved() }
      else { setState('no'); setTimeout(() => { setPicked([]); setState('idle') }, 1500) }
    }
  }
  return (
    <div className="order">
      <p className="q">When the alarm rings, in what order do the doors shut? Tap them in order.</p>
      <div className="order-chips">
        {shuffled.map((s) => (
          <button key={s} type="button" className="chip" disabled={picked.includes(s) || state === 'ok'} onClick={() => pick(s)}>{s}</button>
        ))}
      </div>
      <ol className="order-picked">{picked.map((s) => <li key={s}>{s}</li>)}</ol>
      {state === 'no' && <p className="feedback no">Not quite. Tock cannot shut the gate behind him while he is still inside the lantern room. Try again.</p>}
      {state === 'ok' && <p className="feedback ok">That is your prediction. Run the night and see if Python agrees.</p>}
    </div>
  )
}

export function LedgerPage({ page, fresh }) {
  return (
    <article className={`ledger-page ${fresh ? 'is-fresh' : ''}`}>
      <h4>{page.title}</h4>
      {page.lines.map((l, i) => <p key={i}>{l}</p>)}
      <pre dangerouslySetInnerHTML={{ __html: page.code.split('\n').map(colour).join('\n') }} />
    </article>
  )
}

export function Overflow({ data, onDone }) {
  const [copied, setCopied] = useState(false)
  const guard = (d) => [`open_door("${d}")`, 'try:', '    ...', 'finally:', `    shut_door("${d}")`]
  const lines = data.doors.flatMap(guard)
  return (
    <div className="overflow">
      <p className="say say-tock"><span className="who">Tock</span>{data.tock}</p>
      <div className={`mini-scroll ${copied ? 'is-over' : ''}`}>
        {(copied ? lines : guard(data.doors[1])).map((l, i) => (
          <div key={i} className={`mini-line ${i >= data.limit ? 'over' : ''}`}><span>{i + 1}</span>{l}</div>
        ))}
        {copied && <div className="limit-mark" style={{ top: `${data.limit * 1.6}em` }}>scroll ends here</div>}
      </div>
      {!copied ? (
        <button type="button" className="btn ghost" onClick={() => setCopied(true)}>Copy the guard for all five doors</button>
      ) : (
        <>
          <p className="say say-tock"><span className="who">Tock</span>{data.after}</p>
          <button type="button" className="btn" onClick={onDone}>Go to the next night</button>
        </>
      )}
    </div>
  )
}
