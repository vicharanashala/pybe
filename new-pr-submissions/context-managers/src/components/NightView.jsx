import { useMemo, useState } from 'react'
import Scene from './Scene.jsx'
import Scroll from './Scroll.jsx'
import { Choice, Console, Dialogue, LedgerPage, OrderPuzzle, Overflow } from './Bits.jsx'
import { allChosen, comboKey } from '../lib/scroll.js'
import { playable, sceneAt } from '../lib/playback.js'
import { usePlayback } from '../lib/usePlayback.js'
import { colour } from '../lib/colour.js'
import game from '../data/game.json'

const EMPTY = { events: [], ran: null }

export default function NightView({ night, number, onBroken, onNext, isLast }) {
  const [phase, setPhase] = useState('story') // story | scroll | running | result
  const [choices, setChoices] = useState({})
  const [attempt, setAttempt] = useState(0)
  const [predicted, setPredicted] = useState(night.id !== 'rooms-within-rooms')
  const [reflected, setReflected] = useState(!night.reflect)
  const [answered, setAnswered] = useState(!night.question)
  const [overflowDone, setOverflowDone] = useState(!night.overflow)
  const [resetting, setResetting] = useState(false)
  const [toolbox, setToolbox] = useState(false)

  const ready = allChosen(night, choices)
  const trace = ready ? night.traces[comboKey(night, choices)] : null
  const events = useMemo(() => (trace ? playable(trace.events) : []), [trace])
  const play = usePlayback(events, () => {
    setPhase('result')
    if (trace.won) onBroken(night.id)
    else {
      setResetting(true)
      setTimeout(() => setResetting(false), 1600)
    }
  })

  const view = phase === 'running' || phase === 'result' ? trace : EMPTY
  const scene = sceneAt(events, phase === 'scroll' || phase === 'story' ? -1 : play.i, night.rooms)
  const current = events[play.i]
  const shutOrder = useMemo(() => {
    const t = Object.values(night.traces)[0]
    return t.events.filter((e) => e.t === 'out' && e.s.endsWith(' shut') && !e.s.startsWith('DAWN')).map((e) => e.s)
  }, [night])

  const run = () => { setAttempt(attempt + 1); setPhase('running'); play.start() }
  const rewrite = () => { play.reset(); setPhase('scroll') }

  const won = phase === 'result' && trace?.won
  const lost = phase === 'result' && trace && !trace.won
  const learned = won || (lost && night.id === 'first-night' && reflected)

  return (
    <section className="night">
      <header className="night-head">
        <p className="kicker">Night {number} of 6{attempt > 1 ? ` · loop ${attempt}` : ''}</p>
        <h2>{night.title}</h2>
      </header>

      <div className="stage">
        <Scene rooms={night.rooms} state={scene} resetting={resetting} />

        {phase === 'story' && <Dialogue lines={night.story} onDone={() => setPhase('scroll')} />}

        {phase !== 'story' && (
          <div className="desk">
            <div className="desk-left">
              <p className="task">{night.task}</p>
              <Scroll
                night={night}
                choices={choices}
                onChoose={(slot, idx) => setChoices({ ...choices, [slot]: idx })}
                activeLine={phase === 'running' && current?.t === 'line' ? current.n : null}
                raiseLine={phase === 'running' && current?.t === 'raise' ? current.n : null}
                ran={phase === 'result' ? view.ran : null}
                locked={phase === 'running' || night.slotNames.length === 0}
              />
              <button type="button" className="link" onClick={() => setToolbox(!toolbox)}>
                {toolbox ? 'Hide' : 'Show'} Tock's toolbox (open_door, shut_door, bell_rings…)
              </button>
              {toolbox && <pre className="toolbox" dangerouslySetInnerHTML={{ __html: game.prelude.trim().split('\n').map(colour).join('\n') }} />}
            </div>

            <div className="desk-right">
              {phase === 'scroll' && (
                <>
                  {night.id === 'rooms-within-rooms' && !predicted && (
                    <OrderPuzzle items={shutOrder} onSolved={() => setPredicted(true)} />
                  )}
                  <button type="button" className="btn big" disabled={!ready || !predicted} onClick={run}>
                    {attempt === 0 ? 'Start the night' : 'Try the night again'}
                  </button>
                  {!ready && <p className="muted">Fill every blank first. Tap a blank to choose.</p>}
                </>
              )}

              {phase === 'running' && (
                <>
                  <Console lines={scene.said} />
                  <div className="row">
                    <button type="button" className="btn ghost" onClick={() => play.setFast(!play.fast)}>{play.fast ? 'Normal speed' : 'Faster'}</button>
                    <button type="button" className="btn ghost" onClick={play.finish}>Skip to dawn</button>
                  </div>
                </>
              )}

              {phase === 'result' && (
                <>
                  <Console lines={scene.said} />
                  {lost && (
                    <div className="verdict repeat">
                      <h3>The night repeats.</h3>
                      {!night.reflect && <p>{view.hint}</p>}
                      {night.reflect && reflected && <p>{view.hint}</p>}
                      {night.reflect && !reflected && (
                        <Choice q={night.reflect} onRight={() => { setReflected(true); onBroken(night.id) }} />
                      )}
                      {night.id !== 'first-night' && <button type="button" className="btn" onClick={rewrite}>Rewrite the scroll</button>}
                    </div>
                  )}
                  {won && (
                    <div className="verdict dawn">
                      <h3>The dawn bell rings. The loop is broken.</h3>
                      {night.question && !answered && <Choice q={night.question} onRight={() => setAnswered(true)} />}
                    </div>
                  )}
                  {learned && answered && (
                    <>
                      <p className="ledger-note">A new page inks itself into the Keeper's Ledger.</p>
                      <LedgerPage page={night.ledger} fresh />
                      {night.overflow && !overflowDone ? (
                        <Overflow data={night.overflow} onDone={() => { setOverflowDone(true); onNext() }} />
                      ) : (
                        <button type="button" className="btn big" onClick={onNext}>{isLast ? 'On to dawn' : 'Go to the next night'}</button>
                      )}
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
