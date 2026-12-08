// Reads a recorded trace and works out what the scene looks like at step i.

export function playable(events) {
  // Drop repeated reads of the same line (loops inside Python's machinery).
  const out = []
  for (const e of events) {
    const prev = out[out.length - 1]
    if (e.t === 'line' && prev && prev.t === 'line' && prev.n === e.n) continue
    out.push(e)
  }
  return out
}

const ALARMS = new Set(['Alarm', 'FalseAlarm', 'Smoke'])

export function sceneAt(events, i, rooms) {
  const shown = events.slice(0, i + 1)
  const current = events[i]
  let tock = 'hall'
  let trouble = null
  let dawn = null
  const said = []
  for (const e of shown) {
    if (e.t === 'raise') {
      if (ALARMS.has(e.kind)) trouble = { kind: e.kind, msg: e.msg }
      else trouble = { kind: 'torn', msg: `${e.kind}: ${e.msg}` }
    }
    if (e.t !== 'out') continue
    said.push(e.s)
    if (e.s.startsWith('ALARM:')) tock = 'stairs'
    else if (e.s.startsWith('UNREADABLE') || e.s.startsWith('BROKEN')) trouble = { kind: 'torn', msg: e.s }
    else if (e.s.startsWith('DAWN:')) dawn = e.s === 'DAWN: all shut' ? 'safe' : 'open'
    else {
      const room = rooms.find((r) => e.s.includes(r))
      if (room) tock = room
    }
  }
  return {
    doors: current ? current.doors : {},
    line: current && current.t !== 'out' ? current.n : null,
    raising: current?.t === 'raise',
    tock,
    trouble,
    dawn,
    said,
    progress: events.length ? (i + 1) / events.length : 0,
  }
}
