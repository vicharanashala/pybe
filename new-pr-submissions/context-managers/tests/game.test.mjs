// Checks that the React side reads the recorded traces correctly.
// The traces themselves are checked against real Python by
// `python tools/build_traces.py --check` (part of `npm test`).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { buildLines, comboKey } from '../src/lib/scroll.js'
import { playable, sceneAt } from '../src/lib/playback.js'

const game = JSON.parse(await readFile(new URL('../src/data/game.json', import.meta.url), 'utf8'))

function combos(night) {
  return Object.keys(night.traces).map((key) => {
    const picks = key === '' ? [] : key.split('-').map(Number)
    return Object.fromEntries(night.slotNames.map((n, i) => [n, picks[i]]))
  })
}

test('every combination of blanks has a recorded night', () => {
  for (const night of game.nights) {
    const expected = night.slotNames.reduce((n, s) => n * night.slots[s].length, 1)
    assert.equal(Object.keys(night.traces).length, expected, night.id)
  }
})

test('the scroll on screen is exactly the scroll Python ran, line for line', () => {
  for (const night of game.nights) {
    for (const choices of combos(night)) {
      const trace = night.traces[comboKey(night, choices)]
      const shown = buildLines(night, choices).map((l) => l.segments.map((s) => s.text).join(''))
      assert.deepEqual(shown, trace.scroll.replace(/\n$/, '').split('\n'), `${night.id} ${comboKey(night, choices)}`)
    }
  }
})

test('the first night always repeats and every other night can be won', () => {
  for (const night of game.nights) {
    const wins = Object.values(night.traces).filter((t) => t.won).length
    if (night.id === 'first-night') assert.equal(wins, 0)
    else assert.ok(wins >= 1, night.id)
  }
})

test('the scene ends where Python ended', () => {
  for (const night of game.nights) {
    for (const trace of Object.values(night.traces)) {
      const events = playable(trace.events)
      const end = sceneAt(events, events.length - 1, night.rooms)
      const dawn = trace.events.filter((e) => e.t === 'out').at(-1).s
      assert.equal(end.dawn, dawn === 'DAWN: all shut' ? 'safe' : 'open')
    }
  }
})

test('no scores, model calls or remote AI services', async () => {
  const src = ['App.jsx', 'components/NightView.jsx', 'components/DawnView.jsx', 'lib/python.js']
  for (const f of src) {
    const text = await readFile(new URL(`../src/${f}`, import.meta.url), 'utf8')
    assert.doesNotMatch(text, /openai|anthropic|generativelanguage|groq|score/i, f)
  }
})
