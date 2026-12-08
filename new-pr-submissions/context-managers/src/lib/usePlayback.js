import { useEffect, useRef, useState } from 'react'

// Steps through trace events on a timer, like Tock reading the scroll aloud.
export function usePlayback(events, onDone) {
  const [i, setI] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const [fast, setFast] = useState(false)
  const done = useRef(onDone)
  done.current = onDone

  useEffect(() => {
    if (!playing) return undefined
    if (i >= events.length - 1) {
      setPlaying(false)
      done.current?.()
      return undefined
    }
    const next = events[i + 1]
    const base = next?.t === 'out' ? 820 : next?.t === 'raise' ? 1100 : 420
    const id = setTimeout(() => setI((v) => v + 1), fast ? base / 2.6 : base)
    return () => clearTimeout(id)
  }, [playing, i, events, fast])

  return {
    i,
    playing,
    fast,
    setFast,
    start: () => { setI(-1); setPlaying(true) },
    finish: () => { setI(events.length - 1); setPlaying(false); done.current?.() },
    reset: () => { setI(-1); setPlaying(false) },
  }
}
