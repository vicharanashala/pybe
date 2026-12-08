// Turns a night's template into display lines, with blanks ("slots")
// filled by the learner's choices. Line numbers match the scroll Python runs.

export function comboKey(night, choices) {
  return night.slotNames.map((name) => choices[name]).join('-')
}

export function allChosen(night, choices) {
  return night.slotNames.every((name) => choices[name] !== undefined)
}

// Returns [{ segments: [{ text } | { slot, text, empty }], slot? }]
export function buildLines(night, choices) {
  const lines = []
  for (const raw of night.template.replace(/\n$/, '').split('\n')) {
    const whole = raw.match(/^\{([A-Z])\}$/)
    if (whole) {
      const slot = whole[1]
      const pick = choices[slot]
      if (pick === undefined) {
        lines.push({ slot, segments: [{ slot, text: '', empty: true }] })
      } else {
        for (const text of night.slots[slot][pick].split('\n')) {
          lines.push({ slot, block: true, segments: [{ text }] })
        }
      }
      continue
    }
    const segments = []
    let rest = raw
    let m
    while ((m = rest.match(/\{([A-Z])\}/))) {
      if (m.index > 0) segments.push({ text: rest.slice(0, m.index) })
      const slot = m[1]
      const pick = choices[slot]
      segments.push(pick === undefined ? { slot, text: '', empty: true } : { slot, text: night.slots[slot][pick] })
      rest = rest.slice(m.index + m[0].length)
    }
    if (rest) segments.push({ text: rest })
    lines.push({ segments })
  }
  return lines
}

export function optionLabel(night, slot, index) {
  return night.slot_labels?.[slot]?.[index] ?? night.slots[slot][index]
}
