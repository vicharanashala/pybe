/* The Pattern Detective — The Missing Pattern Mystery
 * Standalone PyBe Case Study Submission (local-only, zero external dependencies).
 *
 * IMPORTANT HONESTY NOTICE:
 * This standalone app does NOT include a Python interpreter or remote runtime.
 * - Live regex preview labs use JavaScript's RegExp engine as a simulation for
 *   patterns compatible between Python `re` and JS `RegExp`.
 * - Exercise checks inspect Python code structure with deterministic local rules
 *   and simulate extracted regex literals against built-in test cases.
 */

(function () {
  "use strict";

  const STORAGE_KEY = "pybe-pattern-detective-v1";

  /* ── Utilities ───────────────────────────────────────────────────────── */

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function highlightPython(source) {
    const keywords = new Set([
      "import", "from", "as", "def", "return", "if", "elif", "else",
      "for", "while", "in", "not", "and", "or", "with", "try", "except",
      "finally", "pass", "break", "continue", "is", "lambda"
    ]);
    const literals = new Set(["True", "False", "None"]);
    const tokenRe =
      /(#[^\n]*|r?"(?:\\.|[^"\\\n])*"|r?'(?:\\.|[^'\\\n])*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

    let result = "";
    let lastIndex = 0;
    let match;

    while ((match = tokenRe.exec(source)) !== null) {
      const idx = match.index;
      if (idx > lastIndex) result += escapeHtml(source.slice(lastIndex, idx));
      const tok = match[0];
      const nextChar = source[tokenRe.lastIndex] || "";

      if (tok.startsWith("#")) {
        result += `<span class="tok-com">${escapeHtml(tok)}</span>`;
      } else if (tok.startsWith('"') || tok.startsWith("'") || tok.startsWith('r"') || tok.startsWith("r'")) {
        result += `<span class="tok-str">${escapeHtml(tok)}</span>`;
      } else if (/^\d/.test(tok)) {
        result += `<span class="tok-num">${escapeHtml(tok)}</span>`;
      } else if (keywords.has(tok)) {
        result += `<span class="tok-kw">${escapeHtml(tok)}</span>`;
      } else if (literals.has(tok)) {
        result += `<span class="tok-bool">${escapeHtml(tok)}</span>`;
      } else if (nextChar === "(") {
        result += `<span class="tok-fn">${escapeHtml(tok)}</span>`;
      } else {
        result += escapeHtml(tok);
      }
      lastIndex = tokenRe.lastIndex;
    }
    if (lastIndex < source.length) result += escapeHtml(source.slice(lastIndex));
    return result;
  }

  function stripPythonComments(code) {
    let out = "";
    let i = 0;
    let quote = null;
    while (i < code.length) {
      const ch = code[i];
      if (quote) {
        if (ch === "\\" && i + 1 < code.length) {
          out += ch + code[i + 1];
          i += 2;
          continue;
        }
        out += ch;
        if (ch === quote) quote = null;
        i += 1;
      } else {
        if (ch === "#") {
          while (i < code.length && code[i] !== "\n") i += 1;
          continue;
        }
        if (ch === '"' || ch === "'") quote = ch;
        out += ch;
        i += 1;
      }
    }
    return out;
  }

  function extractRawPattern(code) {
    const m = code.match(/\br(["'])((?:\\.|(?!\1).)*)\1/);
    return m ? m[2] : null;
  }

  /**
   * Highlight matches in text using JS RegExp (with a zero-length guard to avoid infinite loops).
   */
  function renderRegexHighlights(text, pattern) {
    if (!pattern) return { html: escapeHtml(text), count: 0, error: "Enter a pattern to highlight matches." };
    let re;
    try {
      re = new RegExp(pattern, "g");
    } catch (err) {
      return { html: escapeHtml(text), count: 0, error: `Invalid pattern: ${err.message}` };
    }
    let html = "";
    let last = 0;
    let count = 0;
    let match;
    while ((match = re.exec(text)) !== null) {
      if (match.index > last) html += escapeHtml(text.slice(last, match.index));
      if (match[0].length === 0) {
        re.lastIndex += 1;
        continue;
      }
      html += `<span class="rx-match">${escapeHtml(match[0])}</span>`;
      last = match.index + match[0].length;
      count += 1;
      if (count > 200) break;
    }
    if (last < text.length) html += escapeHtml(text.slice(last));
    return { html, count, error: null };
  }

  /* ── Curriculum: Seven Progressive Chapters ──────────────────────────── */

  const CHAPTERS = [
    {
      id: 1,
      title: "The Raw Clue",
      shortTopic: "Regex fundamentals & raw strings",
      narrative:
        "Case #407 begins in the Metro Bureau records room. Every real folder stamp carries a literal dot — FILE.07, FILE.12 — while forged copies use letters or underscores such as FILEX07. Rookie analyst Sam tried searching with a plain dot ('.'), and Python matched everything!",
      evidenceLabel: "Evidence #01 — Recovered Folder Stamps",
      evidence:
`FILE.07   # genuine stamp (literal dot)
FILEX07   # decoy (dot metacharacter matched 'X'!)
FILE_07   # decoy (dot metacharacter matched '_'!)
FILE.19   # genuine stamp (literal dot)`,
      explanationHtml: `
        <p>A <strong>regular expression (regex)</strong> is a compact pattern language used to search, match, and extract text shapes. In Python, it lives in the built-in <code>re</code> module.</p>
        <p>Two foundational rules prevent the most common beginner bugs:</p>
        <div class="concept-grid">
          <div class="concept-box">
            <h4>Why Raw Strings (<code>r"..."</code>)?</h4>
            <p>In ordinary Python strings, backslashes start escape sequences like <code>\\n</code> (newline) or <code>\\t</code> (tab). Prefixing with <code>r</code> tells Python to leave backslashes untouched for the regex engine.</p>
          </div>
          <div class="concept-box">
            <h4>Escaping Metacharacters</h4>
            <p>Characters like <code>.</code>, <code>+</code>, <code>*</code>, <code>?</code>, <code>(</code>, <code>)</code>, <code>[</code>, and <code>\\</code> have special meaning. To match a literal dot, write <code>r"\\."</code> — not <code>"."</code> (which matches any character except newline).</p>
          </div>
        </div>
        <div class="callout">
          <strong>Tip:</strong> Even when Python accepts <code>"\\d"</code> today, it emits a <code>SyntaxWarning</code> for invalid escape sequences in modern Python. Always write regex patterns as raw strings: <code>r"..."</code>.
        </div>
      `,
      codeTitle: "raw_strings_intro.py",
      codeExample:
`import re

stamps = "FILE.07 FILEX07 FILE_07 FILE.19"

# Unescaped dot matches ANY single character (except newline)
wrong = re.findall(r"FILE.07", stamps)
print(wrong)   # ['FILE.07', 'FILEX07', 'FILE_07']

# Escaped dot inside a raw string matches ONLY a literal period
right = re.findall(r"FILE\\.\\d\\d", stamps)
print(right)   # ['FILE.07', 'FILE.19']`,
      lab: {
        title: "Simulated Regex Scanner (JS RegExp)",
        defaultPattern: "FILE\\.\\d\\d",
        sampleText: "FILE.07  FILEX07  FILE_07  FILE.19  FILE-20"
      },
      exercise: {
        title: "Mission 1 — Match Only Literal Docket Stamps",
        prompt:
          "Complete <code>find_stamps(text)</code> using a <strong>raw string</strong> pattern with <code>re.findall()</code> so it matches <code>FILE.</code> followed by exactly two digits, rejecting decoys like <code>FILEX07</code> or <code>FILE_07</code>.",
        requirements: [
          "Keep the signature <code>def find_stamps(text):</code>.",
          "Use a raw string literal (<code>r\"...\"</code>) escaping the literal dot (<code>\\.</code>).",
          "Return the result of <code>re.findall(...)</code>."
        ],
        testCases: [
          { input: "FILE.07 FILEX07 FILE.19", expected: ["FILE.07", "FILE.19"] },
          { input: "FILE_07 FILE-07 FILE.0", expected: [] },
          { input: "Check FILE.99 now", expected: ["FILE.99"] }
        ],
        starter:
`import re

def find_stamps(text):
    # Return all genuine FILE.XX stamps (literal dot + 2 digits)
    pass`,
        hints: [
          "Remember that `.` matches any character unless you escape it as `\\.`.",
          "Try `return re.findall(r\"FILE\\.\\d\\d\", text)` (or `r\"FILE\\.[0-9]{2}\"`)."
        ],
        solution:
`import re

def find_stamps(text):
    return re.findall(r"FILE\\.\\d\\d", text)`,
        validate(raw) {
          const code = stripPythonComments(raw);
          const issues = [];
          if (!/\bdef\s+find_stamps\s*\(\s*text\s*\)\s*:/.test(code)) {
            issues.push("Keep the function signature `def find_stamps(text):`.");
          }
          if (!/\bre\.findall\s*\(/.test(code)) {
            issues.push("Use `re.findall(...)` to collect every matching stamp.");
          }
          if (!/\breturn\b/.test(code)) {
            issues.push("Return the list produced by `re.findall(...)`.");
          }
          const pattern = extractRawPattern(code);
          if (!pattern) {
            issues.push("Write the regex pattern as a raw string literal (`r\"...\"`).");
          } else if (!/\\\./.test(pattern)) {
            issues.push("Escape the literal dot using `\\.` so `FILEX07` is not matched.");
          }
          if (issues.length) return { ok: false, summary: "Check these details before retrying:", issues };
          try {
            const rx = new RegExp(pattern, "g");
            for (const tc of this.testCases) {
              const actual = tc.input.match(rx) || [];
              if (JSON.stringify(actual) !== JSON.stringify(tc.expected)) {
                return {
                  ok: false,
                  summary: "Pattern did not match all simulated test cases.",
                  issues: [`Input ${JSON.stringify(tc.input)} → expected ${JSON.stringify(tc.expected)}, got ${JSON.stringify(actual)}.`]
                };
              }
            }
          } catch (err) {
            return { ok: false, summary: "Invalid regex syntax.", issues: [err.message] };
          }
          return {
            ok: true,
            summary: "All 3 simulated test cases passed! Your raw pattern escapes the literal dot cleanly.",
            issues: ["Remember: tested with JS RegExp simulation, not a live Python interpreter."]
          };
        }
      }
    },

    {
      id: 2,
      title: "Evidence Fingerprints",
      shortTopic: "Character classes, ranges & shorthands",
      narrative:
        "Inside the evidence vault, genuine locker tags follow a strict fingerprint: one uppercase letter followed by two digits (A04, K19). Forged tags sneak in lowercase letters (a04) or swap digits for symbols (A#4).",
      evidenceLabel: "Evidence #02 — Vault Locker Tags",
      evidence:
`A04  K19  Z88   # valid: [A-Z] followed by two digits
a04  b12        # invalid: lowercase first character
A4X  M-9        # invalid: non-digit in numeric slots`,
      explanationHtml: `
        <p><strong>Character classes</strong> match a single character from a defined set or range:</p>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Token</th><th>Meaning</th><th>Example Match</th></tr>
            </thead>
            <tbody>
              <tr><td><code>[A-Z]</code></td><td>One uppercase ASCII letter</td><td><code>A</code>, <code>K</code>, <code>Z</code></td></tr>
              <tr><td><code>[0-9]</code> / <code>\\d</code></td><td>One digit</td><td><code>0</code>, <code>4</code>, <code>9</code></td></tr>
              <tr><td><code>\\w</code></td><td>Word char (letter, digit, or <code>_</code>)</td><td><code>a</code>, <code>7</code>, <code>_</code></td></tr>
              <tr><td><code>\\s</code></td><td>Whitespace (space, tab, newline)</td><td><code>" "</code>, <code>"\\t"</code></td></tr>
              <tr><td><code>[^0-9]</code></td><td>Negated class: anything <em>except</em> a digit</td><td><code>A</code>, <code>-</code>, <code>#</code></td></tr>
            </tbody>
          </table>
        </div>
        <div class="callout">
          <strong>Watch the boundary:</strong> Without word boundaries (<code>\\b</code>), <code>[A-Z]\\d\\d</code> would still match the <code>A04</code> inside <code>aA04</code> or <code>A049</code>.
        </div>
      `,
      codeTitle: "character_classes.py",
      codeExample:
`import re

tags = "A04 a04 K19 A4X Z88 M-9"

# One uppercase letter + two digits, bounded as standalone tokens
valid_tags = re.findall(r"\\b[A-Z]\\d\\d\\b", tags)
print(valid_tags)   # ['A04', 'K19', 'Z88']

# Negated character class: find non-alphanumeric separator chars
symbols = re.findall(r"[^A-Za-z0-9\\s]", tags)
print(symbols)      # ['-']`,
      lab: {
        title: "Simulated Regex Scanner (JS RegExp)",
        defaultPattern: "\\b[A-Z]\\d\\d\\b",
        sampleText: "A04  a04  K19  A4X  Z88  M-9  B007"
      },
      exercise: {
        title: "Mission 2 — Extract Genuine Locker Codes",
        prompt:
          "Write <code>extract_lockers(text)</code> using <code>re.findall()</code> and a character class pattern to return standalone 3-character locker codes: one uppercase letter (<code>[A-Z]</code>) followed by two digits.",
        requirements: [
          "Keep the signature <code>def extract_lockers(text):</code>.",
          "Use a raw string with <code>[A-Z]</code> and two digits (<code>\\d\\d</code>, <code>\\d{2}</code>, or <code>[0-9]{2}</code>).",
          "Use word boundaries (<code>\\b</code>) so <code>B007</code> is not partially matched as <code>B00</code>."
        ],
        testCases: [
          { input: "A04 a04 K19 A4X", expected: ["A04", "K19"] },
          { input: "B007 Z88 m22", expected: ["Z88"] },
          { input: "No valid codes", expected: [] }
        ],
        starter:
`import re

def extract_lockers(text):
    # Match standalone uppercase letter + 2 digits (e.g. A04)
    pass`,
        hints: [
          "Use `[A-Z]` for a single uppercase letter and `\\d\\d` (or `[0-9]{2}`) for two digits.",
          "Wrap the pattern in word boundaries: `r\"\\b[A-Z][0-9]{2}\\b\"`."
        ],
        solution:
`import re

def extract_lockers(text):
    return re.findall(r"\\b[A-Z]\\d\\d\\b", text)`,
        validate(raw) {
          const code = stripPythonComments(raw);
          const issues = [];
          if (!/\bdef\s+extract_lockers\s*\(\s*text\s*\)\s*:/.test(code)) {
            issues.push("Keep the function signature `def extract_lockers(text):`.");
          }
          if (!/\bre\.findall\s*\(/.test(code) || !/\breturn\b/.test(code)) {
            issues.push("Return the list from `re.findall(...)`.");
          }
          const pattern = extractRawPattern(code);
          if (!pattern) {
            issues.push("Provide a raw string regex pattern (`r\"...\"`).");
            return { ok: false, summary: "Missing raw regex pattern.", issues };
          }
          if (!/\[A-Z\]/.test(pattern)) {
            issues.push("Use the character range `[A-Z]` to match uppercase letters only.");
          }
          if (issues.length) return { ok: false, summary: "Review these items:", issues };
          try {
            const rx = new RegExp(pattern, "g");
            for (const tc of this.testCases) {
              const actual = tc.input.match(rx) || [];
              if (JSON.stringify(actual) !== JSON.stringify(tc.expected)) {
                return {
                  ok: false,
                  summary: "Simulated test cases failed.",
                  issues: [`Input ${JSON.stringify(tc.input)} → expected ${JSON.stringify(tc.expected)}, got ${JSON.stringify(actual)}.`]
                };
              }
            }
          } catch (err) {
            return { ok: false, summary: "Invalid regex syntax.", issues: [err.message] };
          }
          return {
            ok: true,
            summary: "All 3 simulated test cases passed! Standalone locker codes isolated cleanly.",
            issues: ["Tested via JS RegExp simulation."]
          };
        }
      }
    },

    {
      id: 3,
      title: "First Sight, Start, or Exact",
      shortTopic: "re.search(), re.match() & re.fullmatch()",
      narrative:
        "Security Chief Rhea suspects a forged badge got past the night desk. The old script used re.match(r\"SEC-\\d\\d\", badge) — which returned a match for \"SEC-42-FAKE\" because it only checked the start of the string!",
      evidenceLabel: "Evidence #03 — Badge Check Comparison",
      evidence:
`badge = "ID: SEC-42"      -> re.search() finds match; re.match() returns None!
badge = "SEC-42-EXTRA"    -> re.match() returns MATCH (dangerous for validation!)
badge = "SEC-42"          -> re.fullmatch() returns MATCH (entire string fits)`,
      explanationHtml: `
        <p>Python gives you three single-match functions with very different anchoring rules:</p>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Function</th><th>Where It Matches</th><th>Best Use Case</th></tr>
            </thead>
            <tbody>
              <tr><td><code>re.search(p, s)</code></td><td>Anywhere in <code>s</code> (first match)</td><td>Finding a clue inside a longer sentence</td></tr>
              <tr><td><code>re.match(p, s)</code></td><td>Only at the <strong>start</strong> of <code>s</code></td><td>Checking a line prefix</td></tr>
              <tr><td><code>re.fullmatch(p, s)</code></td><td>Must match the <strong>entire</strong> string <code>s</code></td><td>Validating IDs, codes, and user inputs</td></tr>
            </tbody>
          </table>
        </div>
        <div class="callout">
          <strong>Common bug:</strong> <code>re.match()</code> does <em>not</em> mean "exact match"! Trailing junk like <code>-EXTRA</code> still passes <code>re.match()</code>. Use <code>re.fullmatch()</code> for strict validation.
        </div>
      `,
      codeTitle: "search_match_fullmatch.py",
      codeExample:
`import re

pattern = r"SEC-\\d\\d"

print(bool(re.search(pattern, "Ref: SEC-42")))      # True  (found anywhere)
print(bool(re.match(pattern, "Ref: SEC-42")))       # False (not at start)
print(bool(re.match(pattern, "SEC-42-EXTRA")))      # True  (prefix matched!)
print(bool(re.fullmatch(pattern, "SEC-42-EXTRA")))  # False (extra suffix!)
print(bool(re.fullmatch(pattern, "SEC-42")))        # True  (exact full string)`,
      lab: {
        title: "Simulated Comparison Preview (JS RegExp)",
        defaultPattern: "SEC-\\d\\d",
        sampleText: "SEC-42  |  SEC-42-EXTRA  |  ID:SEC-42  |  SEC-9"
      },
      exercise: {
        title: "Mission 3 — Secure the Badge Gate",
        prompt:
          "Implement <code>is_valid_badge(code)</code> so it returns <code>True</code> only when the <strong>entire</strong> string matches <code>DET-</code> followed by exactly two digits (e.g. <code>DET-09</code>). Reject <code>DET-09-FAKE</code> and <code>ID: DET-09</code>.",
        requirements: [
          "Keep the signature <code>def is_valid_badge(code):</code>.",
          "Use <code>re.fullmatch()</code> (not <code>re.match()</code> or <code>re.search()</code>).",
          "Return a boolean (<code>bool(re.fullmatch(...))</code> or <code>re.fullmatch(...) is not None</code>)."
        ],
        testCases: [
          { input: "DET-09", expected: true },
          { input: "DET-09-FAKE", expected: false },
          { input: "ID: DET-09", expected: false },
          { input: "DET-4", expected: false }
        ],
        starter:
`import re

def is_valid_badge(code):
    # Return True only if the entire code matches DET-XX (2 digits)
    pass`,
        hints: [
          "Use `re.fullmatch(r\"DET-\\d\\d\", code)` so trailing or leading characters fail.",
          "Wrap the call in `bool(...)`: `return bool(re.fullmatch(r\"DET-\\d\\d\", code))`."
        ],
        solution:
`import re

def is_valid_badge(code):
    return bool(re.fullmatch(r"DET-\\d\\d", code))`,
        validate(raw) {
          const code = stripPythonComments(raw);
          const issues = [];
          if (!/\bdef\s+is_valid_badge\s*\(\s*code\s*\)\s*:/.test(code)) {
            issues.push("Keep the function signature `def is_valid_badge(code):`.");
          }
          if (!/\bre\.fullmatch\s*\(/.test(code)) {
            if (/\bre\.match\s*\(/.test(code)) {
              issues.push("Replace `re.match()` with `re.fullmatch()` so `DET-09-FAKE` is rejected.");
            } else {
              issues.push("Use `re.fullmatch()` to validate the entire badge string.");
            }
          }
          if (!/\breturn\b/.test(code)) {
            issues.push("Return a boolean result.");
          }
          const pattern = extractRawPattern(code);
          if (!pattern) {
            issues.push("Write your pattern as a raw string (`r\"...\"`).");
            return { ok: false, summary: "Missing raw pattern.", issues };
          }
          if (issues.length) return { ok: false, summary: "Adjust your validation function:", issues };
          try {
            const fullRx = new RegExp(`^(?:${pattern})$`);
            for (const tc of this.testCases) {
              const actual = fullRx.test(tc.input);
              if (actual !== tc.expected) {
                return {
                  ok: false,
                  summary: "Simulated fullmatch test failed.",
                  issues: [`Input ${JSON.stringify(tc.input)} → expected ${tc.expected}, got ${actual}.`]
                };
              }
            }
          } catch (err) {
            return { ok: false, summary: "Invalid regex syntax.", issues: [err.message] };
          }
          return {
            ok: true,
            summary: "All 4 simulated badge tests passed! Exact-string validation secured the gate.",
            issues: ["Tested via JS RegExp simulation using ^(?:pattern)$ to mirror re.fullmatch()."]
          };
        }
      }
    },

    {
      id: 4,
      title: "How Many Clues?",
      shortTopic: "Quantifiers: *, +, ?, {n}, {n,m}",
      narrative:
        "Tampered evidence bags appeared with suspicious seal numbers: SEAL-12 (too short) and SEAL-998877 (too long). Authentic seals always carry 3 to 5 digits after SEAL-.",
      evidenceLabel: "Evidence #04 — Quantifier Reference",
      evidence:
`SEAL-12       # 2 digits  -> REJECT
SEAL-482      # 3 digits  -> VALID
SEAL-4821     # 4 digits  -> VALID
SEAL-48219    # 5 digits  -> VALID
SEAL-482190   # 6 digits  -> REJECT`,
      explanationHtml: `
        <p><strong>Quantifiers</strong> specify how many times the preceding token may repeat:</p>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Quantifier</th><th>Meaning</th><th>Example</th></tr>
            </thead>
            <tbody>
              <tr><td><code>*</code></td><td>0 or more times</td><td><code>r"ab*"</code> matches <code>a</code>, <code>ab</code>, <code>abbb</code></td></tr>
              <tr><td><code>+</code></td><td>1 or more times</td><td><code>r"\\d+"</code> matches <code>7</code>, <code>420</code> (not empty)</td></tr>
              <tr><td><code>?</code></td><td>0 or 1 time (optional)</td><td><code>r"colou?r"</code> matches <code>color</code> and <code>colour</code></td></tr>
              <tr><td><code>{n}</code></td><td>Exactly <code>n</code> times</td><td><code>r"\\d{4}"</code> matches 4-digit years</td></tr>
              <tr><td><code>{n,m}</code></td><td>Between <code>n</code> and <code>m</code> times (inclusive)</td><td><code>r"\\d{3,5}"</code> matches 3, 4, or 5 digits</td></tr>
            </tbody>
          </table>
        </div>
        <div class="callout">
          <strong>Greedy by default:</strong> Quantifiers match as much text as possible. Use <code>?</code> right after a quantifier (e.g. <code>.*?</code>) when you need a reluctant (non-greedy) match.
        </div>
      `,
      codeTitle: "quantifiers.py",
      codeExample:
`import re

seals = "SEAL-12 SEAL-482 SEAL-4821 SEAL-48219 SEAL-482190"

# Word boundary + SEAL- + 3 to 5 digits + word boundary
valid_seals = re.findall(r"\\bSEAL-\\d{3,5}\\b", seals)
print(valid_seals)   # ['SEAL-482', 'SEAL-4821', 'SEAL-48219']

# Optional 's' using ?
print(re.findall(r"logs?", "log logs logg"))  # ['log', 'logs', 'log']`,
      lab: {
        title: "Simulated Regex Scanner (JS RegExp)",
        defaultPattern: "\\bSEAL-\\d{3,5}\\b",
        sampleText: "SEAL-12  SEAL-482  SEAL-4821  SEAL-48219  SEAL-482190"
      },
      exercise: {
        title: "Mission 4 — Filter Authentic Evidence Seals",
        prompt:
          "Complete <code>find_seals(text)</code> using <code>re.findall()</code> and the bounded quantifier <code>{3,5}</code> so it returns only standalone seals with 3 to 5 digits.",
        requirements: [
          "Keep the signature <code>def find_seals(text):</code>.",
          "Use a raw string containing <code>{3,5}</code>.",
          "Include <code>\\b</code> word boundaries so <code>SEAL-482190</code> is rejected rather than sliced to <code>SEAL-48219</code>."
        ],
        testCases: [
          { input: "SEAL-12 SEAL-482 SEAL-482190", expected: ["SEAL-482"] },
          { input: "SEAL-1000 and SEAL-99999", expected: ["SEAL-1000", "SEAL-99999"] },
          { input: "SEAL-1 SEAL-99", expected: [] }
        ],
        starter:
`import re

def find_seals(text):
    # Return standalone SEAL- followed by 3 to 5 digits
    pass`,
        hints: [
          "Write `\\d{3,5}` for 3 to 5 digits with no spaces inside `{3,5}`.",
          "Full pattern: `return re.findall(r\"\\bSEAL-\\d{3,5}\\b\", text)`."
        ],
        solution:
`import re

def find_seals(text):
    return re.findall(r"\\bSEAL-\\d{3,5}\\b", text)`,
        validate(raw) {
          const code = stripPythonComments(raw);
          const issues = [];
          if (!/\bdef\s+find_seals\s*\(\s*text\s*\)\s*:/.test(code)) {
            issues.push("Keep the function signature `def find_seals(text):`.");
          }
          if (!/\bre\.findall\s*\(/.test(code) || !/\breturn\b/.test(code)) {
            issues.push("Return the list from `re.findall(...)`.");
          }
          const pattern = extractRawPattern(code);
          if (!pattern || !/\{3,5\}/.test(pattern)) {
            issues.push("Use the quantifier `{3,5}` (no spaces after the comma) inside a raw string.");
            return { ok: false, summary: "Missing bounded quantifier.", issues };
          }
          if (issues.length) return { ok: false, summary: "Review these items:", issues };
          try {
            const rx = new RegExp(pattern, "g");
            for (const tc of this.testCases) {
              const actual = tc.input.match(rx) || [];
              if (JSON.stringify(actual) !== JSON.stringify(tc.expected)) {
                return {
                  ok: false,
                  summary: "Simulated test cases failed.",
                  issues: [`Input ${JSON.stringify(tc.input)} → expected ${JSON.stringify(tc.expected)}, got ${JSON.stringify(actual)}.`]
                };
              }
            }
          } catch (err) {
            return { ok: false, summary: "Invalid regex syntax.", issues: [err.message] };
          }
          return {
            ok: true,
            summary: "All 3 simulated test cases passed! Bounded quantifiers kept out short and oversized seals.",
            issues: ["Tested via JS RegExp simulation."]
          };
        }
      }
    },

    {
      id: 5,
      title: "Extracting the Witnesses",
      shortTopic: "Capturing groups, re.findall() & re.finditer()",
      narrative:
        "You found the night-shift dispatch notes. Each genuine entry pairs a case code with a room label (for example, CASE-407 -> ROOM-B04). Now you need to pull both pieces out cleanly instead of keeping the whole line.",
      evidenceLabel: "Evidence #05 — Dispatch Room Transfers",
      evidence:
`[02:11] CASE-407 -> ROOM-B04
[02:29] CASE-312 -> ROOM-A12
[02:44] Noise entry without a room`,
      explanationHtml: `
        <p>Parentheses <code>(...)</code> create <strong>capturing groups</strong> that isolate sub-parts of a match.</p>
        <ul>
          <li><code>re.findall()</code> returns a list of strings when there are 0 or 1 groups, and a list of <strong>tuples</strong> when there are 2 or more capturing groups: <code>[('407', 'B04'), ('312', 'A12')]</code>.</li>
          <li><code>re.finditer()</code> yields <code>Match</code> objects one at a time (memory-friendly for large logs). Each match exposes <code>m.group(1)</code>, <code>m.group(2)</code>, <code>m.start()</code>, <code>m.end()</code>, and <code>m.span()</code>.</li>
        </ul>
        <div class="callout">
          <strong>Gotcha:</strong> Adding parentheses solely for grouping changes what <code>re.findall()</code> returns! Use non-capturing groups <code>(?:...)</code> when you do not want to extract that piece.
        </div>
      `,
      codeTitle: "groups_and_finditer.py",
      codeExample:
`import re

log = """
[02:11] CASE-407 -> ROOM-B04
[02:29] CASE-312 -> ROOM-A12
"""

pattern = r"CASE-(\\d+)\\s*->\\s*ROOM-([A-Z]\\d{2})"

# re.findall() returns list of tuples when 2+ capturing groups exist
print(re.findall(pattern, log))
# [('407', 'B04'), ('312', 'A12')]

# re.finditer() gives Match objects with positions
for m in re.finditer(pattern, log):
    print(f"Case {m.group(1)} in {m.group(2)} at span {m.span()}")`,
      lab: {
        title: "Simulated Group Scanner (JS RegExp)",
        defaultPattern: "CASE-(\\d+)\\s*->\\s*ROOM-([A-Z]\\d{2})",
        sampleText: "[02:11] CASE-407 -> ROOM-B04\n[02:29] CASE-312 -> ROOM-A12\n[02:44] No transfer"
      },
      exercise: {
        title: "Mission 5 — Capture Case & Room Pairs",
        prompt:
          "Complete <code>extract_transfers(text)</code> so it returns a list of <code>(case_number, room_code)</code> pairs captured with two groups using either <code>re.findall()</code> or <code>re.finditer()</code>.",
        requirements: [
          "Keep the signature <code>def extract_transfers(text):</code>.",
          "Include two capturing groups: one for digits after <code>CASE-</code>, and one for <code>[A-Z]\\d{2}</code> after <code>ROOM-</code>.",
          "Use <code>re.findall()</code> or <code>re.finditer()</code> and return the result."
        ],
        testCases: [
          { input: "CASE-407 -> ROOM-B04", expected: [["407", "B04"]] },
          { input: "CASE-10 -> ROOM-A01 and CASE-22 -> ROOM-C09", expected: [["10", "A01"], ["22", "C09"]] },
          { input: "No matching transfers", expected: [] }
        ],
        starter:
`import re

def extract_transfers(text):
    # Return captured (case_number, room_code) pairs
    pass`,
        hints: [
          "Use `(...)` around both `\\d+` and `[A-Z]\\d{2}`.",
          "Example: `return re.findall(r\"CASE-(\\d+)\\s*->\\s*ROOM-([A-Z]\\d{2})\", text)`."
        ],
        solution:
`import re

def extract_transfers(text):
    return re.findall(r"CASE-(\\d+)\\s*->\\s*ROOM-([A-Z]\\d{2})", text)`,
        validate(raw) {
          const code = stripPythonComments(raw);
          const issues = [];
          if (!/\bdef\s+extract_transfers\s*\(\s*text\s*\)\s*:/.test(code)) {
            issues.push("Keep the function signature `def extract_transfers(text):`.");
          }
          if (!/\bre\.(?:findall|finditer)\s*\(/.test(code) || !/\breturn\b/.test(code)) {
            issues.push("Use `re.findall()` or `re.finditer()` and return the extracted pairs.");
          }
          const pattern = extractRawPattern(code);
          if (!pattern) {
            issues.push("Write the pattern as a raw string literal (`r\"...\"`).");
            return { ok: false, summary: "Missing raw pattern.", issues };
          }
          if (issues.length) return { ok: false, summary: "Check your code structure:", issues };
          try {
            const rx = new RegExp(pattern, "g");
            for (const tc of this.testCases) {
              const actual = [...tc.input.matchAll(rx)].map((m) => [m[1], m[2]]);
              if (JSON.stringify(actual) !== JSON.stringify(tc.expected)) {
                return {
                  ok: false,
                  summary: "Simulated capture group check failed.",
                  issues: [`Input ${JSON.stringify(tc.input)} → expected ${JSON.stringify(tc.expected)}, got ${JSON.stringify(actual)}.`]
                };
              }
            }
          } catch (err) {
            return { ok: false, summary: "Invalid regex syntax.", issues: [err.message] };
          }
          return {
            ok: true,
            summary: "All 3 simulated test cases passed! Both capturing groups extracted the right fields.",
            issues: ["In Python, `re.findall()` returns tuples like ('407', 'B04')."]
          };
        }
      }
    },

    {
      id: 6,
      title: "Verify the Leads",
      shortTopic: "Practical validation: email, phone & IDs",
      narrative:
        "Before forwarding Case #407's witness sheet, the lab must validate investigator emails, phone numbers, and bureau IDs. Some entries are typos or spoofed domains pretending to belong to the bureau.",
      evidenceLabel: "Evidence #06 — Practical Validation Patterns",
      evidence:
`Email (simple check):  r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}"
Phone (US-style):      r"\\d{3}-\\d{3}-\\d{4}"
Bureau ID:             r"BUR-\\d{4}-[A-Z]{2}"`,
      explanationHtml: `
        <p>Combine <code>re.fullmatch()</code> with character classes and quantifiers to build clean validation helpers:</p>
        <ul>
          <li><strong>Email:</strong> Check local part, single <code>@</code>, domain label, literal dot <code>\\.</code>, and a 2+ letter TLD. (Real production systems also send confirmation emails because full RFC 5322 email syntax is notoriously complex.)</li>
          <li><strong>Phone:</strong> <code>r"\\d{3}-\\d{3}-\\d{4}"</code> validates strict hyphenated formats; optional separators use <code>[- ]?</code>.</li>
          <li><strong>IDs:</strong> Fixed prefixes and exact digit counts (e.g. <code>{4}</code>) keep records uniform.</li>
        </ul>
        <div class="callout">
          <strong>Remember:</strong> Format validation proves a string looks right — it does <em>not</em> prove an email address exists or belongs to the sender.
        </div>
      `,
      codeTitle: "validate_contacts.py",
      codeExample:
`import re

def is_valid_phone(phone):
    return bool(re.fullmatch(r"\\d{3}-\\d{3}-\\d{4}", phone))

def is_valid_bureau_id(emp_id):
    return bool(re.fullmatch(r"BUR-\\d{4}-[A-Z]{2}", emp_id))

print(is_valid_phone("555-014-8921"))     # True
print(is_valid_phone("555-01-8921"))      # False
print(is_valid_bureau_id("BUR-4029-KR"))  # True`,
      lab: {
        title: "Simulated Contact Scanner (JS RegExp)",
        defaultPattern: "[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}",
        sampleText: "k.rao@bureau.gov   bad-email@   a@b.c   det.noor@metro-lab.org"
      },
      exercise: {
        title: "Mission 6 — Validate Investigator Emails",
        prompt:
          "Implement <code>is_valid_email(email)</code> using <code>re.fullmatch()</code> so valid addresses like <code>k.rao@bureau.gov</code> return <code>True</code> while malformed ones like <code>bad@</code> or <code>a@b.c</code> return <code>False</code>.",
        requirements: [
          "Keep the signature <code>def is_valid_email(email):</code>.",
          "Use <code>re.fullmatch()</code> with a raw regex literal.",
          "Require at least 2 letters for the top-level domain (<code>[A-Za-z]{2,}</code>)."
        ],
        testCases: [
          { input: "k.rao@bureau.gov", expected: true },
          { input: "det.noor@metro-lab.org", expected: true },
          { input: "bad-email@", expected: false },
          { input: "user@domain.c", expected: false }
        ],
        starter:
`import re

def is_valid_email(email):
    # Return True if email matches a standard local@domain.tld shape
    pass`,
        hints: [
          "Escape the literal dot before the TLD with `\\.`.",
          "Try: `return bool(re.fullmatch(r\"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\", email))`."
        ],
        solution:
`import re

def is_valid_email(email):
    return bool(re.fullmatch(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}", email))`,
        validate(raw) {
          const code = stripPythonComments(raw);
          const issues = [];
          if (!/\bdef\s+is_valid_email\s*\(\s*email\s*\)\s*:/.test(code)) {
            issues.push("Keep the function signature `def is_valid_email(email):`.");
          }
          if (!/\bre\.fullmatch\s*\(/.test(code) || !/\breturn\b/.test(code)) {
            issues.push("Use `re.fullmatch()` and return a boolean value.");
          }
          const pattern = extractRawPattern(code);
          if (!pattern) {
            issues.push("Write the regex pattern as a raw string (`r\"...\"`).");
            return { ok: false, summary: "Missing raw pattern.", issues };
          }
          if (issues.length) return { ok: false, summary: "Check these items:", issues };
          try {
            const fullRx = new RegExp(`^(?:${pattern})$`);
            for (const tc of this.testCases) {
              const actual = fullRx.test(tc.input);
              if (actual !== tc.expected) {
                return {
                  ok: false,
                  summary: "Simulated email validation failed.",
                  issues: [`Input ${JSON.stringify(tc.input)} → expected ${tc.expected}, got ${actual}.`]
                };
              }
            }
          } catch (err) {
            return { ok: false, summary: "Invalid regex syntax.", issues: [err.message] };
          }
          return {
            ok: true,
            summary: "All 4 simulated email tests passed! Your validator accepts valid leads and rejects malformed ones.",
            issues: ["Tested via JS RegExp simulation using ^(?:pattern)$."]
          };
        }
      }
    },

    {
      id: 7,
      title: "The Final Case: Case #407",
      shortTopic: "Combined forensic log investigation",
      narrative:
        "Everything comes together. You now hold the corrupted overnight ledger from Case #407. Each authentic line contains a bounded seal ID, a badge ID, and an investigator email. Extract the matching entries with re.finditer() and double-check the email format with re.fullmatch().",
      evidenceLabel: "Evidence #07 — Final Overnight Ledger",
      evidence:
`SEAL-4821 | DET-09 | k.rao@bureau.gov
SEAL-12   | det-09 | invalid@
SEAL-730  | DET-14 | m.chen@metro-lab.org
SEAL-991122 | DET-03 | ghost@bureau.gov`,
      explanationHtml: `
        <p>Your final detective pipeline combines every tool from Chapters 1–6:</p>
        <ol>
          <li><strong>Raw strings</strong> for every regex pattern (<code>r"..."</code>).</li>
          <li><strong>Character classes &amp; quantifiers</strong> for seals (<code>SEAL-\\d{3,5}</code>) and badges (<code>DET-\\d{2}</code>).</li>
          <li><strong>Capturing groups + <code>re.finditer()</code></strong> to extract structured fields cleanly.</li>
          <li><strong><code>re.fullmatch()</code></strong> to validate each extracted email before accepting the lead.</li>
        </ol>
      `,
      codeTitle: "final_case_blueprint.py",
      codeExample:
`import re

LINE_RE = re.compile(r"\\b(SEAL-\\d{3,5})\\s*\\|\\s*(DET-\\d{2})\\s*\\|\\s*(\\S+)")
EMAIL_RE = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}")

# For each match from LINE_RE.finditer(log_text):
# validate match.group(3) with EMAIL_RE.fullmatch(...)`,
      exercise: {
        title: "Final Mission — Solve Case #407",
        prompt:
          "Complete <code>analyze_log(log_text)</code> so it uses <code>re.finditer()</code> with capturing groups to extract <code>(seal, badge, email)</code> entries and validates each email using <code>re.fullmatch()</code> before appending it to <code>verified</code>.",
        requirements: [
          "Keep the signature <code>def analyze_log(log_text):</code>.",
          "Include raw regex patterns for the seal (<code>SEAL-\\d{3,5}</code>), badge (<code>DET-\\d{2}</code>), and email.",
          "Use <code>re.finditer()</code> (or <code>LINE_RE.finditer()</code>) and <code>re.fullmatch()</code> (or <code>EMAIL_RE.fullmatch()</code>).",
          "Return the <code>verified</code> list."
        ],
        testCases: [
          { input: "SEAL-4821 | DET-09 | k.rao@bureau.gov", expected: "Valid lead captured" },
          { input: "SEAL-12 | det-09 | invalid@", expected: "Rejected (short seal, lowercase badge, bad email)" },
          { input: "SEAL-730 | DET-14 | m.chen@metro-lab.org", expected: "Valid lead captured" }
        ],
        starter:
`import re

def analyze_log(log_text):
    verified = []
    line_pattern = r"\\b(SEAL-\\d{3,5})\\s*\\|\\s*(DET-\\d{2})\\s*\\|\\s*(\\S+)"
    email_pattern = r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}"

    # Iterate over re.finditer(line_pattern, log_text)
    # Validate email with re.fullmatch(email_pattern, email)
    # Append (seal, badge, email) to verified

    return verified`,
        hints: [
          "Inside `for m in re.finditer(line_pattern, log_text):`, unpack `seal, badge, email = m.groups()`.",
          "Check `if re.fullmatch(email_pattern, email): verified.append((seal, badge, email))`."
        ],
        solution:
`import re

def analyze_log(log_text):
    verified = []
    line_pattern = r"\\b(SEAL-\\d{3,5})\\s*\\|\\s*(DET-\\d{2})\\s*\\|\\s*(\\S+)"
    email_pattern = r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}"

    for m in re.finditer(line_pattern, log_text):
        seal, badge, email = m.groups()
        if re.fullmatch(email_pattern, email):
            verified.append((seal, badge, email))

    return verified`,
        validate(raw) {
          const code = stripPythonComments(raw);
          const issues = [];
          if (!/\bdef\s+analyze_log\s*\(\s*log_text\s*\)\s*:/.test(code)) {
            issues.push("Keep the function signature `def analyze_log(log_text):`.");
          }
          if (!/\bre\.finditer\s*\(/.test(code) && !/\.finditer\s*\(/.test(code)) {
            issues.push("Use `re.finditer()` to scan the log lines and yield Match objects.");
          }
          if (!/\bre\.fullmatch\s*\(/.test(code) && !/\.fullmatch\s*\(/.test(code)) {
            issues.push("Validate each extracted email with `re.fullmatch()`.");
          }
          if (!/SEAL-\\d\{3,5\}/.test(code)) {
            issues.push("Keep the bounded seal quantifier `SEAL-\\d{3,5}`.");
          }
          if (!/\bappend\s*\(/.test(code) || !/\breturn\s+verified\b/.test(code)) {
            issues.push("Append valid records to `verified` and return `verified`.");
          }
          if (issues.length) {
            return { ok: false, summary: "Almost cracked — check these pipeline steps:", issues };
          }
          return {
            ok: true,
            summary: "Case #407 Solved! Rule check passed for all stages of the forensic regex pipeline.",
            issues: [
              "Expected verified entries for Evidence #07: ('SEAL-4821', 'DET-09', 'k.rao@bureau.gov') and ('SEAL-730', 'DET-14', 'm.chen@metro-lab.org').",
              "Note: Checked by deterministic rule inspection, not live Python execution."
            ]
          };
        }
      }
    }
  ];

  /* ── State Management ────────────────────────────────────────────────── */

  function loadState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return { completed: [], drafts: {}, lastChapter: 1 };
      const parsed = JSON.parse(raw);
      return {
        completed: Array.isArray(parsed.completed) ? parsed.completed : [],
        drafts: parsed.drafts && typeof parsed.drafts === "object" ? parsed.drafts : {},
        lastChapter: typeof parsed.lastChapter === "number" ? parsed.lastChapter : 1
      };
    } catch {
      return { completed: [], drafts: {}, lastChapter: 1 };
    }
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }

  let state = loadState();
  let activeChapterId = null;
  let hintLevel = 0;

  /* ── DOM References ──────────────────────────────────────────────────── */

  const landingView = document.getElementById("landing-view");
  const workspaceView = document.getElementById("workspace-view");
  const landingChapters = document.getElementById("landing-chapters");
  const sidebar = document.getElementById("sidebar");
  const sidebarBackdrop = document.getElementById("sidebar-backdrop");
  const sidebarNav = document.getElementById("sidebar-nav");
  const chapterMain = document.getElementById("chapter-main");
  const chapterContent = document.getElementById("chapter-content");
  const progressLabel = document.getElementById("progress-label");
  const progressFill = document.getElementById("progress-fill");
  const progressBarWrap = document.getElementById("progress-bar-wrap");
  const btnStart = document.getElementById("btn-start");
  const btnResume = document.getElementById("btn-resume");
  const btnHeroPlayground = document.getElementById("btn-hero-playground");
  const btnNavPlayground = document.getElementById("btn-nav-playground");
  const btnSidebarPlayground = document.getElementById("btn-sidebar-playground");
  const btnHome = document.getElementById("btn-home");
  const btnBackOverview = document.getElementById("btn-back-overview");
  const btnReset = document.getElementById("btn-reset-progress");
  const btnSidebarToggle = document.getElementById("btn-sidebar-toggle");
  const btnSidebarClose = document.getElementById("btn-sidebar-close");

  /* ── Rendering ───────────────────────────────────────────────────────── */

  function updateProgressUI() {
    const count = state.completed.length;
    const total = CHAPTERS.length;
    progressLabel.textContent = `${count} / ${total} chapters completed`;
    progressFill.style.width = `${Math.round((count / total) * 100)}%`;
    progressBarWrap.setAttribute("aria-valuenow", String(count));

    if (count > 0 && count < total) {
      btnResume.classList.remove("hidden");
      btnResume.textContent = `Resume Chapter ${state.lastChapter}`;
    } else {
      btnResume.classList.add("hidden");
    }
  }

  function renderLandingChapters() {
    landingChapters.innerHTML = CHAPTERS.map((ch) => {
      const done = state.completed.includes(ch.id);
      return `
        <button type="button" class="chapter-card ${done ? "completed" : ""}" data-open-chapter="${ch.id}" role="listitem">
          <div class="chapter-card-top">
            <span class="chapter-card-num">Chapter ${ch.id}</span>
            <span class="status-pill ${done ? "done" : ""}">${done ? "Completed" : "Open"}</span>
          </div>
          <h3>${escapeHtml(ch.title)}</h3>
          <p class="chapter-card-topic">${escapeHtml(ch.shortTopic)}</p>
          <span class="chapter-card-cta">${done ? "Revisit chapter" : "Investigate"} &rarr;</span>
        </button>
      `;
    }).join("");

    landingChapters.querySelectorAll("[data-open-chapter]").forEach((btn) => {
      btn.addEventListener("click", () => openChapter(Number(btn.getAttribute("data-open-chapter"))));
    });
  }

  function renderSidebar() {
    sidebarNav.innerHTML = CHAPTERS.map((ch) => {
      const active = ch.id === activeChapterId;
      const done = state.completed.includes(ch.id);
      return `
        <button type="button" class="chapter-nav-item ${active ? "active" : ""} ${done ? "completed" : ""}" data-nav-chapter="${ch.id}" aria-current="${active ? "page" : "false"}">
          <span class="nav-marker" aria-hidden="true">${done ? "&#10003;" : ch.id}</span>
          <span class="nav-meta">
            <span class="nav-chapter-title">${escapeHtml(ch.title)}</span>
            <span class="nav-chapter-sub">${escapeHtml(ch.shortTopic)}</span>
          </span>
        </button>
      `;
    }).join("");

    sidebarNav.querySelectorAll("[data-nav-chapter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openChapter(Number(btn.getAttribute("data-nav-chapter")));
        closeSidebar();
      });
    });
  }

  function renderChapter(ch) {
    hintLevel = 0;
    const done = state.completed.includes(ch.id);
    const draft = Object.prototype.hasOwnProperty.call(state.drafts, ch.id)
      ? state.drafts[ch.id]
      : ch.exercise.starter;

    const labHtml = ch.lab
      ? `
        <section class="panel lab-panel">
          <div class="panel-label">
            <span>Interactive Lab &middot; ${escapeHtml(ch.lab.title)}</span>
            <span class="validation-badge">Simulated &mdash; Not Python</span>
          </div>
          <div class="lab-controls">
            <input id="lab-regex-input" class="lab-regex-input" type="text" value="${escapeHtml(ch.lab.defaultPattern)}" aria-label="Test regex pattern" spellcheck="false" />
            <button type="button" class="btn btn-secondary btn-sm" id="btn-lab-reset">Reset Pattern</button>
          </div>
          <div id="lab-highlight-box" class="lab-highlight-box"></div>
          <p id="lab-status" class="lab-status"></p>
        </section>
      `
      : "";

    const testRows = ch.exercise.testCases
      .map(
        (tc) => `
          <tr>
            <td><code>${escapeHtml(JSON.stringify(tc.input))}</code></td>
            <td><code>${escapeHtml(typeof tc.expected === "string" ? tc.expected : JSON.stringify(tc.expected))}</code></td>
          </tr>`
      )
      .join("");

    const prevBtn =
      ch.id > 1
        ? `<button type="button" class="btn btn-secondary" id="btn-prev-chapter">&larr; Chapter ${ch.id - 1}</button>`
        : `<button type="button" class="btn btn-ghost" id="btn-prev-overview">&larr; Case Overview</button>`;
    const nextBtn =
      ch.id < CHAPTERS.length
        ? `<button type="button" class="btn btn-primary" id="btn-next-chapter">Chapter ${ch.id + 1} &rarr;</button>`
        : `<button type="button" class="btn btn-secondary" id="btn-finish-overview">Return to Overview</button>`;

    const allDoneBanner =
      ch.id === CHAPTERS.length && state.completed.length === CHAPTERS.length
        ? `
          <section class="completion-summary">
            <h3>Case #407 Closed — All 7 Chapters Complete</h3>
            <p>You mastered raw strings, character classes, <code>re.search()</code> / <code>re.match()</code> / <code>re.fullmatch()</code>, quantifiers, capturing groups with <code>re.findall()</code> / <code>re.finditer()</code>, and practical validation patterns.</p>
          </section>
        `
        : "";

    chapterContent.innerHTML = `
      <header class="chapter-header">
        <div class="chapter-meta-row">
          <span class="chapter-kicker">Chapter ${ch.id} of ${CHAPTERS.length}</span>
          <span class="status-pill ${done ? "done" : ""}" id="chapter-status-pill">${done ? "Completed" : "In Progress"}</span>
        </div>
        <h1 class="chapter-title">${escapeHtml(ch.title)}</h1>
        <p class="chapter-topic">${escapeHtml(ch.shortTopic)}</p>
      </header>

      <section class="panel panel-narrative">
        <div class="panel-label"><span>Case Briefing</span></div>
        <p>${escapeHtml(ch.narrative)}</p>
      </section>

      <section class="panel panel-evidence">
        <div class="panel-label"><span>${escapeHtml(ch.evidenceLabel)}</span></div>
        <pre class="evidence-pre"><code>${escapeHtml(ch.evidence)}</code></pre>
      </section>

      <section class="panel">
        <div class="panel-label"><span>Concept Breakdown</span></div>
        ${ch.explanationHtml}
      </section>

      <section class="panel">
        <div class="panel-label"><span>Python Example</span></div>
        <div class="code-block">
          <div class="code-block-header">
            <span>${escapeHtml(ch.codeTitle)}</span>
            <button type="button" class="btn btn-ghost btn-sm" id="btn-copy-example">Copy</button>
          </div>
          <pre class="code-pre"><code>${highlightPython(ch.codeExample)}</code></pre>
        </div>
      </section>

      ${labHtml}

      <section class="panel exercise-panel">
        <div class="panel-label">
          <span>${escapeHtml(ch.exercise.title)}</span>
          <span class="validation-badge">Simulated Check (Not Live Python)</span>
        </div>
        <p>${ch.exercise.prompt}</p>
        <ul class="requirements-list">
          ${ch.exercise.requirements.map((r) => `<li>${r}</li>`).join("")}
        </ul>
        <div class="data-table-wrap test-table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Sample Input</th><th>Expected Output</th></tr>
            </thead>
            <tbody>${testRows}</tbody>
          </table>
        </div>
        <div class="editor-shell">
          <div class="editor-toolbar">
            <span>mission_ch${ch.id}.py</span>
            <button type="button" class="btn btn-ghost btn-sm" id="btn-reset-starter">Reset Starter</button>
          </div>
          <textarea id="exercise-input" class="code-input" spellcheck="false" aria-label="Python mission code editor">${escapeHtml(draft)}</textarea>
        </div>
        <div class="exercise-actions">
          <button type="button" class="btn btn-primary" id="btn-check-answer">Check Mission</button>
          <button type="button" class="btn btn-secondary" id="btn-next-hint">Show Hint 1 of ${ch.exercise.hints.length}</button>
          <button type="button" class="btn btn-ghost" id="btn-toggle-solution">Show Solution</button>
        </div>
        <div id="exercise-feedback" aria-live="polite"></div>
        <div id="hint-box" class="feedback-box info hidden"></div>
        <div id="solution-box" class="solution-drawer hidden">
          <div class="code-block">
            <div class="code-block-header">
              <span>Reference Solution (Chapter ${ch.id})</span>
              <button type="button" class="btn btn-ghost btn-sm" id="btn-load-solution">Load into Editor</button>
            </div>
            <pre class="code-pre"><code>${highlightPython(ch.exercise.solution)}</code></pre>
          </div>
        </div>
      </section>

      ${allDoneBanner}

      <nav class="chapter-footer-nav" aria-label="Chapter pagination">
        ${prevBtn}
        ${nextBtn}
      </nav>
    `;

    // Interactive regex scanner lab
    if (ch.lab) {
      const labInput = document.getElementById("lab-regex-input");
      const labBox = document.getElementById("lab-highlight-box");
      const labStatus = document.getElementById("lab-status");
      const updateLab = () => {
        const res = renderRegexHighlights(ch.lab.sampleText, labInput.value);
        labBox.innerHTML = res.html;
        labStatus.textContent = res.error
          ? res.error
          : `JS RegExp simulation found ${res.count} match${res.count === 1 ? "" : "es"}.`;
      };
      labInput.addEventListener("input", updateLab);
      document.getElementById("btn-lab-reset").addEventListener("click", () => {
        labInput.value = ch.lab.defaultPattern;
        updateLab();
      });
      updateLab();
    }

    // Copy example
    const btnCopy = document.getElementById("btn-copy-example");
    btnCopy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(ch.codeExample);
        btnCopy.textContent = "Copied";
        window.setTimeout(() => { btnCopy.textContent = "Copy"; }, 1400);
      } catch {
        btnCopy.textContent = "Copy unavailable";
      }
    });

    // Editor autosave + Tab / Enter indentation
    const input = document.getElementById("exercise-input");
    input.addEventListener("input", () => {
      state.drafts[ch.id] = input.value;
      saveState();
    });
    input.addEventListener("keydown", (event) => {
      if (event.key === "Tab") {
        event.preventDefault();
        const start = input.selectionStart;
        const end = input.selectionEnd;
        input.setRangeText("    ", start, end, "end");
        state.drafts[ch.id] = input.value;
        saveState();
      } else if (event.key === "Enter") {
        event.preventDefault();
        const start = input.selectionStart;
        const end = input.selectionEnd;
        const lineStart = input.value.lastIndexOf("\n", start - 1) + 1;
        const line = input.value.slice(lineStart, start);
        const indent = line.match(/^\s*/)?.[0] || "";
        const extra = line.trimEnd().endsWith(":") ? "    " : "";
        input.setRangeText(`\n${indent}${extra}`, start, end, "end");
        state.drafts[ch.id] = input.value;
        saveState();
      }
    });

    // Reset starter
    document.getElementById("btn-reset-starter").addEventListener("click", () => {
      input.value = ch.exercise.starter;
      state.drafts[ch.id] = ch.exercise.starter;
      saveState();
      document.getElementById("exercise-feedback").innerHTML = "";
    });

    // Progressive hints
    const hintBox = document.getElementById("hint-box");
    const btnHint = document.getElementById("btn-next-hint");
    btnHint.addEventListener("click", () => {
      if (hintLevel < ch.exercise.hints.length) {
        hintLevel += 1;
        hintBox.classList.remove("hidden");
        hintBox.innerHTML =
          `<p class="feedback-title">Progressive Hints (${hintLevel}/${ch.exercise.hints.length})</p>` +
          `<ul class="feedback-list">${ch.exercise.hints
            .slice(0, hintLevel)
            .map((h) => `<li>${escapeHtml(h)}</li>`)
            .join("")}</ul>`;
        btnHint.textContent =
          hintLevel < ch.exercise.hints.length
            ? `Show Hint ${hintLevel + 1} of ${ch.exercise.hints.length}`
            : "All Hints Shown";
      }
    });

    // Solution drawer
    const solBox = document.getElementById("solution-box");
    const btnSol = document.getElementById("btn-toggle-solution");
    btnSol.addEventListener("click", () => {
      const hidden = solBox.classList.toggle("hidden");
      btnSol.textContent = hidden ? "Show Solution" : "Hide Solution";
    });
    document.getElementById("btn-load-solution").addEventListener("click", () => {
      input.value = ch.exercise.solution;
      state.drafts[ch.id] = ch.exercise.solution;
      saveState();
    });

    // Check mission
    document.getElementById("btn-check-answer").addEventListener("click", () => {
      const result = ch.exercise.validate(input.value);
      const fb = document.getElementById("exercise-feedback");
      const listHtml = result.issues.length
        ? `<ul class="feedback-list">${result.issues.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>`
        : "";
      fb.innerHTML = `
        <div class="feedback-box ${result.ok ? "success" : "error"}">
          <p class="feedback-title">${escapeHtml(result.summary)}</p>
          ${listHtml}
        </div>
      `;
      if (result.ok && !state.completed.includes(ch.id)) {
        state.completed.push(ch.id);
        state.completed.sort((a, b) => a - b);
        saveState();
        updateProgressUI();
        renderSidebar();
        const pill = document.getElementById("chapter-status-pill");
        if (pill) {
          pill.textContent = "Completed";
          pill.classList.add("done");
        }
        if (ch.id === CHAPTERS.length && state.completed.length === CHAPTERS.length) {
          renderChapter(ch);
          document.getElementById("exercise-feedback").innerHTML = `
            <div class="feedback-box success">
              <p class="feedback-title">${escapeHtml(result.summary)}</p>
              ${listHtml}
            </div>
          `;
        }
      }
    });

    // Pagination
    const prevChapterBtn = document.getElementById("btn-prev-chapter");
    if (prevChapterBtn) prevChapterBtn.addEventListener("click", () => openChapter(ch.id - 1));
    const prevOverviewBtn = document.getElementById("btn-prev-overview");
    if (prevOverviewBtn) prevOverviewBtn.addEventListener("click", showLanding);
    const nextChapterBtn = document.getElementById("btn-next-chapter");
    if (nextChapterBtn) nextChapterBtn.addEventListener("click", () => openChapter(ch.id + 1));
    const finishBtn = document.getElementById("btn-finish-overview");
    if (finishBtn) finishBtn.addEventListener("click", showLanding);
  }

  /* ── Regex Playground (JS RegExp Simulation) ─────────────────────────── */

  const PLAYGROUND_EXAMPLE = {
    pattern: "\\b(SEAL-\\d{3,5})\\b|\\b(DET-\\d{2})\\b|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}",
    text:
`[02:14] SEAL-4821 | DET-09 | k.rao@bureau.gov
[02:19] SEAL-12   | det-09 | invalid@
[02:27] SEAL-730  | DET-14 | m.chen@metro-lab.org
[02:33] STAMP: FILE.07 (try toggling flags i or m!)
[02:41] SEAL-991122 | NOTE: <b>safe escaped preview</b>`,
    flags: { g: true, i: false, m: false }
  };

  let pgState = {
    pattern: PLAYGROUND_EXAMPLE.pattern,
    text: PLAYGROUND_EXAMPLE.text,
    flags: { ...PLAYGROUND_EXAMPLE.flags }
  };

  /**
   * Pure, safe JS RegExp evaluator for the Regex Playground.
   * - Always escapes HTML in highlighted output (prevents XSS / HTML injection).
   * - Safely advances lastIndex on zero-length matches to prevent infinite loops.
   * - Caps iterations as an extra safeguard against runaway patterns.
   */
  function evaluatePlayground(text, pattern, flags) {
    const flagStr = `${flags.g ? "g" : ""}${flags.i ? "i" : ""}${flags.m ? "m" : ""}`;
    if (!pattern) {
      return {
        ok: true,
        emptyPattern: true,
        flagStr,
        matches: [],
        zeroLengthCount: 0,
        highlightedHtml: escapeHtml(text),
        error: null
      };
    }

    let re;
    try {
      re = new RegExp(pattern, flagStr);
    } catch (err) {
      return {
        ok: false,
        emptyPattern: false,
        flagStr,
        matches: [],
        zeroLengthCount: 0,
        highlightedHtml: escapeHtml(text),
        error: err.message
      };
    }

    const matches = [];
    let zeroLengthCount = 0;
    const MAX_MATCHES = 500;

    if (flags.g) {
      let match;
      while ((match = re.exec(text)) !== null) {
        matches.push({
          index: matches.length + 1,
          value: match[0],
          start: match.index,
          end: match.index + match[0].length,
          groups: match.slice(1)
        });
        if (match[0].length === 0) {
          zeroLengthCount += 1;
          if (re.lastIndex >= text.length) break;
          re.lastIndex += 1;
        }
        if (matches.length >= MAX_MATCHES) break;
      }
    } else {
      const match = re.exec(text);
      if (match) {
        matches.push({
          index: 1,
          value: match[0],
          start: match.index,
          end: match.index + match[0].length,
          groups: match.slice(1)
        });
        if (match[0].length === 0) zeroLengthCount = 1;
      }
    }

    let html = "";
    let cursor = 0;
    for (const m of matches) {
      if (m.start < cursor) continue;
      if (m.start > cursor) html += escapeHtml(text.slice(cursor, m.start));
      if (m.value.length > 0) {
        html += `<span class="rx-match" title="Match #${m.index} [${m.start}..${m.end}]">${escapeHtml(m.value)}</span>`;
      }
      cursor = m.end;
    }
    if (cursor < text.length) html += escapeHtml(text.slice(cursor));

    return {
      ok: true,
      emptyPattern: false,
      flagStr,
      matches,
      zeroLengthCount,
      highlightedHtml: html,
      error: null
    };
  }

  function updatePlaygroundNavState(isActive) {
    btnNavPlayground.classList.toggle("nav-active-tool", isActive);
    btnSidebarPlayground.classList.toggle("nav-active-tool", isActive);
  }

  function renderPlayground() {
    chapterContent.innerHTML = `
      <header class="chapter-header">
        <div class="chapter-meta-row">
          <span class="chapter-kicker">Metro Bureau Forensics Lab &middot; Sandbox Tool</span>
          <span class="validation-badge">JS RegExp Simulation &mdash; Not Python</span>
        </div>
        <h1 class="chapter-title">Regex Playground</h1>
        <p class="chapter-topic">Test custom patterns against sample evidence logs with live highlighting, match positions, and flags.</p>
      </header>

      <section class="panel lab-panel">
        <div class="panel-label">
          <span>Interactive Pattern Workbench</span>
          <span id="pg-flag-summary" class="validation-badge">Flags: /g</span>
        </div>

        <div class="pg-grid">
          <div>
            <label for="pg-pattern-input" class="pg-field-label">Regex Pattern</label>
            <div class="pg-pattern-row">
              <span class="pg-slash" aria-hidden="true">/</span>
              <input id="pg-pattern-input" class="pg-pattern-input" type="text" value="${escapeHtml(pgState.pattern)}" placeholder="e.g. \\bSEAL-\\d{3,5}\\b" spellcheck="false" autocomplete="off" />
              <span class="pg-slash" aria-hidden="true">/</span>
              <span id="pg-flags-preview" class="pg-flags-preview" aria-hidden="true">g</span>
            </div>
            <div class="pg-flags-bar" role="group" aria-label="Regex flags">
              <label class="pg-flag-chip">
                <input id="pg-flag-g" type="checkbox" ${pgState.flags.g ? "checked" : ""} />
                <span><code>g</code> Global (all matches)</span>
              </label>
              <label class="pg-flag-chip">
                <input id="pg-flag-i" type="checkbox" ${pgState.flags.i ? "checked" : ""} />
                <span><code>i</code> Case-insensitive</span>
              </label>
              <label class="pg-flag-chip">
                <input id="pg-flag-m" type="checkbox" ${pgState.flags.m ? "checked" : ""} />
                <span><code>m</code> Multiline (<code>^</code> / <code>$</code>)</span>
              </label>
            </div>
            <div class="pg-actions">
              <button id="pg-btn-example" class="btn btn-secondary btn-sm" type="button">Reset to Example</button>
              <button id="pg-btn-clear-pattern" class="btn btn-ghost btn-sm" type="button">Clear Pattern</button>
              <button id="pg-btn-clear-text" class="btn btn-ghost btn-sm" type="button">Clear Text</button>
            </div>
          </div>

          <div>
            <label for="pg-text-input" class="pg-field-label">Test Text</label>
            <textarea id="pg-text-input" class="pg-textarea" placeholder="Paste or type sample evidence text here..." spellcheck="false">${escapeHtml(pgState.text)}</textarea>
          </div>
        </div>
      </section>

      <section class="panel">
        <div class="pg-stats-row">
          <div class="panel-label" style="margin:0;"><span>Live Results</span></div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <span id="pg-count-pill" class="pg-count-pill">0 matches</span>
            <button id="pg-btn-copy" class="btn btn-secondary btn-sm" type="button">Copy Matches</button>
          </div>
        </div>

        <div id="pg-error-banner" class="pg-error-banner hidden" role="alert"></div>
        <div id="pg-highlight-box" class="lab-highlight-box" aria-live="polite"></div>
        <p id="pg-zero-note" class="pg-zero-note hidden"></p>

        <div id="pg-match-list" class="data-table-wrap pg-match-list"></div>

        <div class="callout pg-compat-note">
          <strong>Simulation note:</strong> This playground runs JavaScript&rsquo;s built-in <code>RegExp</code> engine in your browser to simulate Python regular expressions&mdash;it does <strong>not</strong> execute Python code. Most beginner patterns behave the same, but some Python-specific features (such as inline flags like <code>(?i)</code>, named groups <code>(?P&lt;name&gt;...)</code>, or Python&rsquo;s <code>\\A</code> / <code>\\Z</code> anchors) differ in JavaScript.
        </div>
      </section>
    `;

    const patternInput = document.getElementById("pg-pattern-input");
    const textInput = document.getElementById("pg-text-input");
    const flagG = document.getElementById("pg-flag-g");
    const flagI = document.getElementById("pg-flag-i");
    const flagM = document.getElementById("pg-flag-m");
    const flagsPreview = document.getElementById("pg-flags-preview");
    const flagSummary = document.getElementById("pg-flag-summary");
    const countPill = document.getElementById("pg-count-pill");
    const errorBanner = document.getElementById("pg-error-banner");
    const highlightBox = document.getElementById("pg-highlight-box");
    const zeroNote = document.getElementById("pg-zero-note");
    const matchList = document.getElementById("pg-match-list");
    const copyBtn = document.getElementById("pg-btn-copy");

    let lastMatches = [];

    const refresh = () => {
      pgState.pattern = patternInput.value;
      pgState.text = textInput.value;
      pgState.flags = { g: flagG.checked, i: flagI.checked, m: flagM.checked };

      const res = evaluatePlayground(pgState.text, pgState.pattern, pgState.flags);
      flagsPreview.textContent = res.flagStr || "—";
      flagSummary.textContent = `Flags: /${res.flagStr || "(none)"}`;
      highlightBox.innerHTML = pgState.text.length ? res.highlightedHtml : '<span style="color:var(--text-muted);">(empty test text)</span>';

      if (!res.ok) {
        errorBanner.classList.remove("hidden");
        errorBanner.innerHTML = `<strong>Invalid regex pattern:</strong> ${escapeHtml(res.error)}`;
        countPill.textContent = "Error";
        countPill.classList.add("empty");
        zeroNote.classList.add("hidden");
        matchList.innerHTML = "";
        lastMatches = [];
        return;
      }

      errorBanner.classList.add("hidden");
      lastMatches = res.matches;
      const count = res.matches.length;
      countPill.textContent = `${count} match${count === 1 ? "" : "es"}`;
      countPill.classList.toggle("empty", count === 0);

      if (res.zeroLengthCount > 0) {
        zeroNote.classList.remove("hidden");
        zeroNote.textContent = `Note: ${res.zeroLengthCount} zero-length match${res.zeroLengthCount === 1 ? "" : "es"} detected. Cursor advanced safely to prevent an infinite loop.`;
      } else {
        zeroNote.classList.add("hidden");
      }

      if (res.emptyPattern) {
        matchList.innerHTML = '<p style="color:var(--text-muted);margin:0;">Enter a regex pattern above to inspect matches and positions.</p>';
      } else if (count === 0) {
        matchList.innerHTML = '<p style="color:var(--text-muted);margin:0;">No matches found for this pattern and flag combination.</p>';
      } else {
        matchList.innerHTML = `
          <table class="data-table">
            <thead>
              <tr><th>#</th><th>Matched Value</th><th>Position (start–end)</th><th>Length</th></tr>
            </thead>
            <tbody>
              ${res.matches
                .map(
                  (m) => `
                <tr>
                  <td>${m.index}</td>
                  <td><code>${m.value.length ? escapeHtml(m.value) : "(empty match)"}</code></td>
                  <td><code>${m.start}–${m.end}</code></td>
                  <td>${m.value.length}</td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        `;
      }
    };

    patternInput.addEventListener("input", refresh);
    textInput.addEventListener("input", refresh);
    flagG.addEventListener("change", refresh);
    flagI.addEventListener("change", refresh);
    flagM.addEventListener("change", refresh);

    document.getElementById("pg-btn-example").addEventListener("click", () => {
      patternInput.value = PLAYGROUND_EXAMPLE.pattern;
      textInput.value = PLAYGROUND_EXAMPLE.text;
      flagG.checked = PLAYGROUND_EXAMPLE.flags.g;
      flagI.checked = PLAYGROUND_EXAMPLE.flags.i;
      flagM.checked = PLAYGROUND_EXAMPLE.flags.m;
      refresh();
    });

    document.getElementById("pg-btn-clear-pattern").addEventListener("click", () => {
      patternInput.value = "";
      refresh();
      patternInput.focus();
    });

    document.getElementById("pg-btn-clear-text").addEventListener("click", () => {
      textInput.value = "";
      refresh();
      textInput.focus();
    });

    copyBtn.addEventListener("click", async () => {
      if (!lastMatches.length) {
        copyBtn.textContent = "No Matches";
        window.setTimeout(() => { copyBtn.textContent = "Copy Matches"; }, 1200);
        return;
      }
      const summary = lastMatches
        .map((m) => `#${m.index} [${m.start}..${m.end}] ${m.value}`)
        .join("\n");
      try {
        await navigator.clipboard.writeText(summary);
        copyBtn.textContent = "Copied!";
        window.setTimeout(() => { copyBtn.textContent = "Copy Matches"; }, 1400);
      } catch {
        copyBtn.textContent = "Copy unavailable";
        window.setTimeout(() => { copyBtn.textContent = "Copy Matches"; }, 1400);
      }
    });

    refresh();
  }

  /* ── View Switching ──────────────────────────────────────────────────── */

  function openPlayground() {
    activeChapterId = "playground";
    closeSidebar();
    landingView.classList.add("hidden");
    workspaceView.classList.remove("hidden");
    renderSidebar();
    updatePlaygroundNavState(true);
    renderPlayground();
    updateProgressUI();
    window.scrollTo({ top: 0, behavior: "auto" });
    chapterMain.focus({ preventScroll: true });
  }

  function openChapter(id) {
    const ch = CHAPTERS.find((c) => c.id === id);
    if (!ch) return;
    activeChapterId = ch.id;
    state.lastChapter = ch.id;
    saveState();

    landingView.classList.add("hidden");
    workspaceView.classList.remove("hidden");
    renderSidebar();
    updatePlaygroundNavState(false);
    renderChapter(ch);
    updateProgressUI();
    window.scrollTo({ top: 0, behavior: "auto" });
    chapterMain.focus({ preventScroll: true });
  }

  function showLanding() {
    activeChapterId = null;
    closeSidebar();
    updatePlaygroundNavState(false);
    workspaceView.classList.add("hidden");
    landingView.classList.remove("hidden");
    renderLandingChapters();
    updateProgressUI();
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function openSidebar() {
    sidebar.classList.add("open");
    sidebarBackdrop.classList.remove("hidden");
    btnSidebarToggle.setAttribute("aria-expanded", "true");
  }

  function closeSidebar() {
    sidebar.classList.remove("open");
    sidebarBackdrop.classList.add("hidden");
    btnSidebarToggle.setAttribute("aria-expanded", "false");
  }

  /* ── Global Listeners & Init ─────────────────────────────────────────── */

  btnStart.addEventListener("click", () => openChapter(1));
  btnResume.addEventListener("click", () => openChapter(state.lastChapter || 1));
  btnHeroPlayground.addEventListener("click", openPlayground);
  btnNavPlayground.addEventListener("click", openPlayground);
  btnSidebarPlayground.addEventListener("click", openPlayground);
  btnHome.addEventListener("click", showLanding);
  btnBackOverview.addEventListener("click", showLanding);
  btnSidebarToggle.addEventListener("click", () => {
    if (sidebar.classList.contains("open")) closeSidebar();
    else openSidebar();
  });
  btnSidebarClose.addEventListener("click", closeSidebar);
  sidebarBackdrop.addEventListener("click", closeSidebar);

  btnReset.addEventListener("click", () => {
    if (!window.confirm("Reset all chapter progress and saved code drafts?")) return;
    state = { completed: [], drafts: {}, lastChapter: 1 };
    saveState();
    if (activeChapterId === "playground") openPlayground();
    else if (activeChapterId !== null) openChapter(activeChapterId);
    else showLanding();
  });

  renderLandingChapters();
  updateProgressUI();
})();
