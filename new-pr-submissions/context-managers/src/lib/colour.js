// Tiny Python syntax colouring for the scroll. Returns escaped HTML.
const KEYWORDS = new Set(['def', 'class', 'return', 'with', 'as', 'try', 'except', 'finally', 'raise', 'import',
  'from', 'if', 'else', 'is', 'not', 'None', 'True', 'False', 'for', 'in', 'yield', 'pass'])

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

export function colour(line) {
  const re = /(#.*$)|(f?"(?:[^"\\]|\\.)*")|(@\w+)|(__\w+__)|([A-Za-z_]\w*)|([^\w"#@]+|\d+)/g
  let html = ''
  let m
  while ((m = re.exec(line))) {
    const [t, comment, str, deco, dunder, word] = m
    if (comment) html += `<i class="c-com">${esc(t)}</i>`
    else if (str) html += `<span class="c-str">${esc(t)}</span>`
    else if (deco) html += `<span class="c-deco">${esc(t)}</span>`
    else if (dunder) html += `<span class="c-dunder">${esc(t)}</span>`
    else if (word) html += KEYWORDS.has(t) ? `<span class="c-kw">${t}</span>` : esc(t)
    else html += esc(t)
  }
  return html
}
