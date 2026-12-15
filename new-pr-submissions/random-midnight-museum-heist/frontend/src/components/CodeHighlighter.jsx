import React from 'react';

const KEYWORDS = new Set([
  'import', 'from', 'as', 'if', 'elif', 'else', 'for', 'while', 'in',
  'break', 'continue', 'return', 'def', 'True', 'False', 'None', 'and', 'or', 'not',
]);

const BUILTINS = new Set(['print', 'len', 'range', 'int', 'str', 'list']);

function tokenizeLine(line) {
  const tokens = [];
  let i = 0;
  while (i < line.length) {
    if (line[i] === '#') {
      tokens.push({ type: 'comment', text: line.slice(i) });
      break;
    }
    if (line[i] === '"' || line[i] === "'") {
      const quote = line[i];
      let j = i + 1;
      while (j < line.length && line[j] !== quote) {
        if (line[j] === '\\') j += 1;
        j += 1;
      }
      tokens.push({ type: 'string', text: line.slice(i, j + 1) });
      i = j + 1;
      continue;
    }
    if (/\d/.test(line[i]) && (i === 0 || !/[A-Za-z_]/.test(line[i - 1]))) {
      let j = i;
      while (j < line.length && /[\d.]/.test(line[j])) j += 1;
      tokens.push({ type: 'number', text: line.slice(i, j) });
      i = j;
      continue;
    }
    if (/[A-Za-z_]/.test(line[i])) {
      let j = i;
      while (j < line.length && /[A-Za-z0-9_]/.test(line[j])) j += 1;
      const word = line.slice(i, j);
      if (KEYWORDS.has(word)) {
        tokens.push({ type: 'keyword', text: word });
      } else if (BUILTINS.has(word)) {
        tokens.push({ type: 'builtin', text: word });
      } else if (word === 'random') {
        tokens.push({ type: 'module', text: word });
      } else {
        tokens.push({ type: 'ident', text: word });
      }
      i = j;
      continue;
    }
    tokens.push({ type: 'plain', text: line[i] });
    i += 1;
  }
  return tokens;
}

const TOKEN_CLASSES = {
  keyword: 'text-amber-300 font-semibold',
  builtin: 'text-cyan-300',
  module: 'text-[#e5b869] font-semibold',
  string: 'text-emerald-300',
  number: 'text-sky-300',
  comment: 'text-neutral-500 italic',
  ident: 'text-neutral-100',
  plain: 'text-neutral-300',
};

export function CodeHighlighter({ code, activeLine = null, onSelectLine = null, compact = false }) {
  const lines = (code || '').split('\n');

  return (
    <div className="rounded-xl overflow-hidden border border-white/12 bg-[#070708] shadow-inner">
      <div className="flex items-center justify-between px-3.5 py-2 bg-[#121214] border-b border-white/10">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
          <span className="ml-2 text-[11px] font-mono-code text-neutral-400">museum_script.py</span>
        </div>
        <span className="text-[10px] uppercase tracking-wider font-semibold text-neutral-400">
          Python 3
        </span>
      </div>
      <div className={`overflow-x-auto font-mono-code ${compact ? 'text-xs py-2.5' : 'text-xs sm:text-sm py-3'}`}>
        {lines.map((line, idx) => {
          const lineNum = idx + 1;
          const isHighlighted = activeLine === lineNum;
          const tokens = tokenizeLine(line);
          return (
            <div
              key={idx}
              onClick={() => onSelectLine && onSelectLine(lineNum)}
              className={`flex items-start px-3 py-0.5 transition-colors ${
                onSelectLine ? 'cursor-pointer hover:bg-white/[0.04]' : ''
              } ${isHighlighted ? 'bg-cyan-500/15 border-l-2 border-cyan-400' : ''}`}
            >
              <span className="select-none w-7 shrink-0 text-right pr-3 text-neutral-600 text-xs leading-6">
                {lineNum}
              </span>
              <pre className="m-0 whitespace-pre leading-6">
                {tokens.length === 0 ? ' ' : tokens.map((tok, tIdx) => (
                  <span key={tIdx} className={TOKEN_CLASSES[tok.type]}>
                    {tok.text}
                  </span>
                ))}
              </pre>
            </div>
          );
        })}
      </div>
    </div>
  );
}
