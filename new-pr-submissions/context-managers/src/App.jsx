import { useState } from 'react'
import NightView from './components/NightView.jsx'
import DawnView from './components/DawnView.jsx'
import { LedgerPage } from './components/Bits.jsx'
import game from './data/game.json'
import './App.css'

const KEY = 'pybe.night-that-repeats.broken'
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] } }

function TitleScreen({ onBegin, resume }) {
  return (
    <section className="title">
      <svg className="title-art" viewBox="0 0 400 260" aria-hidden="true">
        <g className="chalk-lines">
          <path d="M150 250 v-150 l50 -40 l50 40 v150" />
          <circle cx="200" cy="120" r="30" />
          <line className="title-hand h" x1="200" y1="120" x2="200" y2="102" />
          <line className="title-hand m" x1="200" y1="120" x2="200" y2="96" />
          <path d="M188 172 q12 -20 24 0 z" />
          <path d="M0 250 h60 v-40 h40 v20 h50 M250 250 v-30 h50 v-24 h36 v54 h64" />
          <path d="M150 200 h100" strokeDasharray="4 6" />
        </g>
      </svg>
      <p className="kicker">A PyBe case study · custom context managers</p>
      <h1>The Night That Repeats</h1>
      <p className="lede">
        Under the clock tower of Lanternfall lies the Ninth Vault. If a single door is open when the dawn bell rings,
        the night starts over. Tonight you are the keeper, and Tock, a small clockwork helper, will do exactly what your
        scroll of Python says.
      </p>
      <div className="row center">
        <button type="button" className="btn big" onClick={onBegin}>{resume ? 'Return to the vault' : 'Begin the night'}</button>
      </div>
      <p className="muted small">About 25 minutes · six nights and a dawn · no sign-up</p>
    </section>
  )
}

export default function App() {
  const [broken, setBroken] = useState(load)
  const [screen, setScreen] = useState('title')
  const [ledgerOpen, setLedgerOpen] = useState(false)
  const nights = game.nights

  const markBroken = (id) => {
    if (broken.includes(id)) return
    const next = [...broken, id]
    setBroken(next)
    localStorage.setItem(KEY, JSON.stringify(next))
  }
  const unlocked = (idx) => idx === 0 || broken.includes(nights[idx - 1]?.id)
  const firstOpen = Math.max(0, nights.findIndex((n) => !broken.includes(n.id)))
  const pages = nights.filter((n) => broken.includes(n.id))

  return (
    <div className="app">
      <nav className="rail" aria-label="Nights">
        <button type="button" className="brand" onClick={() => setScreen('title')}>The Night That Repeats</button>
        <ol className="hours">
          {nights.map((n, idx) => (
            <li key={n.id}>
              <button type="button" disabled={!unlocked(idx)} title={n.title}
                className={`hour ${screen === idx ? 'is-here' : ''} ${broken.includes(n.id) ? 'is-broken' : ''}`}
                onClick={() => setScreen(idx)}>
                <span className="hour-num">{idx + 1}</span>
                <span className="hour-name">{n.title}</span>
              </button>
            </li>
          ))}
          <li>
            <button type="button" disabled={!unlocked(nights.length)} className={`hour dawn ${screen === 'dawn' ? 'is-here' : ''} ${broken.includes('dawn') ? 'is-broken' : ''}`}
              onClick={() => setScreen('dawn')}>
              <span className="hour-num">☼</span><span className="hour-name">Dawn</span>
            </button>
          </li>
        </ol>
        <button type="button" className="ledger-btn" onClick={() => setLedgerOpen(true)}>
          Keeper's Ledger <span>{pages.length}/6</span>
        </button>
      </nav>

      <main>
        {screen === 'title' && <TitleScreen resume={broken.length > 0} onBegin={() => setScreen(firstOpen)} />}
        {typeof screen === 'number' && (
          <NightView key={screen} night={nights[screen]} number={screen + 1} isLast={screen === nights.length - 1}
            onBroken={markBroken} onNext={() => setScreen(screen === nights.length - 1 ? 'dawn' : screen + 1)} />
        )}
        {screen === 'dawn' && <DawnView onFinished={() => markBroken('dawn')} onRestart={() => setScreen(0)} />}
      </main>

      {ledgerOpen && (
        <div className="drawer-back" onClick={() => setLedgerOpen(false)}>
          <aside className="drawer" onClick={(e) => e.stopPropagation()} aria-label="Keeper's Ledger">
            <div className="drawer-head">
              <h3>The Keeper's Ledger</h3>
              <button type="button" className="btn ghost" onClick={() => setLedgerOpen(false)}>Close</button>
            </div>
            {pages.length === 0 && <p className="muted">Empty. Each loop you break writes a page here.</p>}
            {pages.map((n) => <LedgerPage key={n.id} page={n.ledger} />)}
          </aside>
        </div>
      )}
    </div>
  )
}
