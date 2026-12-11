import { useState } from 'react'
import { buildLines, optionLabel } from '../lib/scroll.js'
import { colour } from '../lib/colour.js'

// The instruction scroll: Python code with blanks the learner fills.
export default function Scroll({ night, choices, onChoose, activeLine, raiseLine, ran, locked }) {
  const [menu, setMenu] = useState(null)
  const lines = buildLines(night, choices)
  const ranSet = ran ? new Set(ran) : null

  return (
    <div className="scroll">
      <div className="scroll-rod top" aria-hidden="true" />
      <ol className="scroll-lines">
        {lines.map((line, i) => {
          const n = i + 1
          const code = line.segments.map((s) => s.text).join('').trim()
          const skipped = ranSet && code && !ranSet.has(n) && !/^(else|finally|except.*|try):?$/.test(code)
          const cls = [
            'scroll-line',
            line.block && 'in-block',
            activeLine === n && 'is-active',
            raiseLine === n && 'is-raise',
            skipped && 'is-skipped',
          ].filter(Boolean).join(' ')
          return (
            <li key={i} className={cls}>
              <span className="ln">{n}</span>
              <code>
                {line.segments.map((seg, k) =>
                  seg.slot ? (
                    <span key={k} className="slot-wrap">
                      <button
                        type="button"
                        className={`slot ${seg.empty ? 'is-empty' : ''}`}
                        disabled={locked}
                        onClick={() => setMenu(menu === `${i}${seg.slot}` ? null : `${i}${seg.slot}`)}
                        aria-label={`Blank ${seg.slot}: ${seg.empty ? 'empty' : seg.text}`}
                      >
                        {seg.empty ? 'choose' : <span dangerouslySetInnerHTML={{ __html: colour(seg.text) }} />}
                      </button>
                      {menu === `${i}${seg.slot}` && (
                        <span className="slot-menu" role="menu">
                          {night.slots[seg.slot].map((opt, idx) => (
                            <button
                              type="button"
                              role="menuitem"
                              key={idx}
                              className={choices[seg.slot] === idx ? 'is-picked' : ''}
                              onClick={() => { onChoose(seg.slot, idx); setMenu(null) }}
                            >
                              {opt.includes('\n') ? (
                                <>
                                  <b>{optionLabel(night, seg.slot, idx)}</b>
                                  <pre>{opt.replace(/^ {4}/gm, '')}</pre>
                                </>
                              ) : opt}
                            </button>
                          ))}
                        </span>
                      )}
                    </span>
                  ) : (
                    <span key={k} dangerouslySetInnerHTML={{ __html: colour(seg.text) || '&nbsp;' }} />
                  ),
                )}
              </code>
              {line.block && lines[i - 1]?.slot !== line.slot && !locked && (
                <button type="button" className="block-edit" onClick={() => setMenu(menu === `${i}${line.slot}` ? null : `${i}${line.slot}`)}>change</button>
              )}
              {line.block && menu === `${i}${line.slot}` && (
                <span className="slot-menu block-menu" role="menu">
                  {night.slots[line.slot].map((opt, idx) => (
                    <button type="button" role="menuitem" key={idx} className={choices[line.slot] === idx ? 'is-picked' : ''}
                      onClick={() => { onChoose(line.slot, idx); setMenu(null) }}>
                      <b>{optionLabel(night, line.slot, idx)}</b>
                      <pre>{opt.replace(/^ {4}/gm, '')}</pre>
                    </button>
                  ))}
                </span>
              )}
            </li>
          )
        })}
      </ol>
      <div className="scroll-rod bottom" aria-hidden="true" />
    </div>
  )
}
