// CodeBlock.jsx — syntax-highlighted Python code display
export default function CodeBlock({ code, label }) {
  // Very light tokenizer: highlights Python keywords, strings, comments, builtins
  function highlight(line) {
    // Escape HTML first
    line = line.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    // Comments
    line = line.replace(/(#.*)$/, '<span class="cmt">$1</span>');
    // Strings
    line = line.replace(/(".*?"|'.*?')/g, '<span class="str">$1</span>');
    // Keywords
    const kws = ['def', 'return', 'if', 'else', 'None', 'True', 'False', 'is', 'not', 'and', 'or', 'in'];
    kws.forEach(kw => {
      line = line.replace(new RegExp(`\\b(${kw})\\b`, 'g'), '<span class="kw">$1</span>');
    });
    // Builtins
    ['print', 'append', 'len', 'range'].forEach(b => {
      line = line.replace(new RegExp(`\\b(${b})\\b`, 'g'), '<span class="builtin">$1</span>');
    });
    // Function names (word before '(')
    line = line.replace(/\b([a-zA-Z_]\w*)\s*(?=\()/g, (m, name) => {
      if (['def', 'if', 'while', 'for', 'print', 'return', 'append', 'len', 'range'].includes(name)) return m;
      return `<span class="fn">${name}</span>(`;
    });
    return line;
  }

  const lines = code.trim().split('\n');

  return (
    <div className="code-block">
      {label && <span className="code-label">{label}</span>}
      {lines.map((line, i) => (
        <div key={i} dangerouslySetInnerHTML={{ __html: highlight(line) || '&nbsp;' }} />
      ))}
    </div>
  );
}

