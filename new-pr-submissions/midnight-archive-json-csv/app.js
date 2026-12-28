/* Midnight Archive — The Missing Records Mystery
 * Standalone PyBe Case Study Submission (local-only, zero external dependencies).
 *
 * Validation note: Because this standalone submission does not include a Python
 * interpreter or remote runtime, exercises are checked using deterministic
 * local rule-based inspection of the submitted code (comments stripped,
 * string literals normalized where appropriate).
 */

(function () {
  "use strict";

  const STORAGE_KEY = "pybe-midnight-archive-v1";

  /* ── Helpers ─────────────────────────────────────────────────────────── */

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /**
   * Lightweight single-pass Python syntax highlighter.
   * Purely local; handles comments, triple/single/double-quoted strings,
   * numbers, keywords, booleans/None, and function/method names.
   */
  function highlightPython(source) {
    const keywords = new Set([
      "import", "from", "as", "def", "return", "if", "elif", "else",
      "for", "while", "in", "not", "and", "or", "with", "try", "except",
      "finally", "raise", "pass", "break", "continue", "class", "is"
    ]);
    const literals = new Set(["True", "False", "None"]);
    const tokenRe =
      /(#[^\n]*|"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

    let result = "";
    let lastIndex = 0;
    let match;

    while ((match = tokenRe.exec(source)) !== null) {
      const idx = match.index;
      if (idx > lastIndex) {
        result += escapeHtml(source.slice(lastIndex, idx));
      }
      const tok = match[0];
      const nextChar = source[tokenRe.lastIndex] || "";

      if (tok.startsWith("#")) {
        result += `<span class="tok-com">${escapeHtml(tok)}</span>`;
      } else if (tok.startsWith('"') || tok.startsWith("'")) {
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

    if (lastIndex < source.length) {
      result += escapeHtml(source.slice(lastIndex));
    }
    return result;
  }

  /**
   * Remove Python # comments outside quoted strings so comments cannot
   * accidentally satisfy or break validation rules.
   */
  function stripPythonComments(code) {
    let out = "";
    let i = 0;
    let quote = null;
    while (i < code.length) {
      const ch = code[i];
      const next = code[i + 1];
      if (quote) {
        if (ch === "\\" && i + 1 < code.length) {
          out += ch + next;
          i += 2;
          continue;
        }
        out += ch;
        if (quote.length === 3 && code.slice(i, i + 3) === quote) {
          out += code.slice(i + 1, i + 3);
          i += 3;
          quote = null;
          continue;
        }
        if (quote.length === 1 && ch === quote) {
          quote = null;
        }
        i += 1;
      } else {
        if (ch === "#") {
          while (i < code.length && code[i] !== "\n") {
            i += 1;
          }
          continue;
        }
        if ((ch === '"' || ch === "'") && code.slice(i, i + 3) === ch.repeat(3)) {
          quote = ch.repeat(3);
          out += quote;
          i += 3;
          continue;
        }
        if (ch === '"' || ch === "'") {
          quote = ch;
        }
        out += ch;
        i += 1;
      }
    }
    return out;
  }

  function hasBalancedDelimiters(code) {
    const stack = [];
    const pairs = { "(": ")", "[": "]", "{": "}" };
    const closers = new Set([")", "]", "}"]);
    let quote = null;

    for (let i = 0; i < code.length; i += 1) {
      const ch = code[i];
      if (quote) {
        if (ch === "\\" && i + 1 < code.length) {
          i += 1;
          continue;
        }
        if (ch === quote) quote = null;
        continue;
      }
      if (ch === '"' || ch === "'") {
        quote = ch;
        continue;
      }
      if (pairs[ch]) {
        stack.push(pairs[ch]);
      } else if (closers.has(ch)) {
        if (stack.pop() !== ch) return false;
      }
    }
    return stack.length === 0 && quote === null;
  }

  /* ── Chapter Curriculum Data ─────────────────────────────────────────── */

  const CHAPTERS = [
    {
      id: 1,
      title: "The Missing Catalogue",
      shortTopic: "Serialization & JSON basics",
      narrative:
        "At 00:47, the Midnight Archive lost power in Wing B. Its live Python catalogue vanished because objects in RAM only exist while a program is running. Chief Archivist Elena hands you a backup printout and asks you to explain how the archive stores structured data so it can survive a restart.",
      evidenceLabel: "Evidence #01 — Comparing Memory vs. Disk Text",
      evidence:
`# In Python memory (lost when the process stops):
book = {"id": "BK-104", "title": "Atlas of Tides", "available": True, "copies": 3}

# In a JSON file on disk (plain text, UTF-8):
{"id": "BK-104", "title": "Atlas of Tides", "available": true, "copies": 3}`,
      explanationHtml: `
        <p><strong>Serialization</strong> is the process of converting an in-memory object (such as a Python dictionary or list) into a format that can be saved to a file or sent across a network. Converting that text back into a live object is called <strong>deserialization</strong>.</p>
        <p><strong>JSON (JavaScript Object Notation)</strong> is one of the most common text formats for structured data. It looks similar to Python dictionaries and lists, but it is <em>plain text</em> and has stricter syntax rules:</p>
        <div class="concept-grid">
          <div class="concept-box">
            <h4>Python dict (object in memory)</h4>
            <p>Supports single or double quotes, trailing commas, and Python literals <code>True</code>, <code>False</code>, <code>None</code>.</p>
            <pre>{'title': 'Atlas', 'missing': False, 'note': None,}</pre>
          </div>
          <div class="concept-box">
            <h4>JSON text (str)</h4>
            <p>Requires <strong>double quotes</strong> for keys and strings, forbids trailing commas, and uses <code>true</code>, <code>false</code>, <code>null</code>.</p>
            <pre>{"title": "Atlas", "missing": false, "note": null}</pre>
          </div>
        </div>
        <div class="callout">
          <strong>Key rule:</strong> In Python, <code>type(book)</code> is <code>dict</code> (you can index <code>book["title"]</code>). A JSON string has <code>type(raw_json)</code> equal to <code>str</code> — it is just characters until you parse it.
        </div>
      `,
      codeTitle: "catalogue_intro.py",
      codeExample:
`import json

# Python dictionary (live object in memory)
catalogue_entry = {
    "id": "BK-104",
    "title": "Atlas of Tides",
    "available": True,
    "last_borrower": None,
}

# JSON text (a Python str formatted according to JSON rules)
json_text = '{"id": "BK-104", "title": "Atlas of Tides", "available": true, "last_borrower": null}'

print(type(catalogue_entry))  # <class 'dict'>
print(type(json_text))        # <class 'str'>`,
      lab: {
        title: "Interactive Type Comparator",
        tabs: [
          {
            label: "Booleans",
            output:
`Python:  True  /  False     (capitalized keywords)
JSON:    true  /  false     (lowercase JSON literals)`,
            caption: "Using True or False inside raw JSON text causes a JSONDecodeError."
          },
          {
            label: "Missing Value",
            output:
`Python:  None
JSON:    null`,
            caption: "Python converts None to null during serialization and null back to None when parsing."
          },
          {
            label: "Quotes",
            output:
`Python:  {'id': 'BK-104'}   (single or double quotes allowed)
JSON:    {"id": "BK-104"}   (double quotes REQUIRED)`,
            caption: "Single-quoted keys or string values are invalid JSON."
          },
          {
            label: "Trailing Comma",
            output:
`Python:  {"a": 1, "b": 2,}  (allowed)
JSON:    {"a": 1, "b": 2,}  (INVALID — syntax error)`,
            caption: "A trailing comma after the last item in a JSON object or array is rejected by parsers."
          }
        ]
      },
      exercise: {
        title: "Exercise 1 — Author a Valid JSON String",
        prompt:
          "Fix the broken assignment below so that <code>record_json</code> is a valid JSON string stored inside single quotes in Python. It must represent an archive book with <code>\"id\"</code>, <code>\"title\"</code>, <code>\"available\"</code> set to JSON <code>false</code>, and <code>\"borrower\"</code> set to JSON <code>null</code> (no trailing comma).",
        requirements: [
          "Keep the variable name <code>record_json</code> assigned to a Python string.",
          "Inside the string, ensure valid JSON: double-quoted keys and strings, <code>false</code> (not <code>False</code>), <code>null</code> (not <code>None</code>), and no trailing comma.",
          "Include keys <code>id</code>, <code>title</code>, <code>available</code>, and <code>borrower</code>."
        ],
        starter:
`# Fix the JSON text inside the Python string literal:
record_json = "{'id': 'BK-209', 'title': 'Night Ledger', 'available': False, 'borrower': None,}"`,
        hint:
          "Wrap the JSON text in single quotes in Python so you can cleanly use double quotes inside: record_json = '{\"id\": \"BK-209\", ...}'. Change False to false, None to null, and delete the trailing comma.",
        solution:
`record_json = '{"id": "BK-209", "title": "Night Ledger", "available": false, "borrower": null}'`,
        validate(raw) {
          const code = stripPythonComments(raw).trim();
          const issues = [];
          const m = code.match(/record_json\s*=\s*(["'])([\s\S]*)\1/);
          if (!m) {
            return {
              ok: false,
              summary: "Assign a quoted string literal to record_json.",
              issues: [
                "Use the form record_json = '{...}' so Python stores JSON text as a str.",
                "If you use double quotes inside JSON, wrap the outer Python string in single quotes."
              ]
            };
          }
          const inner = m[2].trim();
          let parsed;
          try {
            parsed = JSON.parse(inner);
          } catch (err) {
            if (/'/.test(inner)) {
              issues.push("JSON requires double quotes (\") for keys and strings, not single quotes (').");
            }
            if (/\b(True|False|None)\b/.test(inner)) {
              issues.push("Use JSON literals true, false, and null (lowercase) instead of Python's True, False, or None.");
            }
            if (/,\s*[}\]]/.test(inner)) {
              issues.push("Remove the trailing comma before the closing brace.");
            }
            if (!issues.length) {
              issues.push("JSON parser error: " + err.message);
            }
            return {
              ok: false,
              summary: "record_json is not valid JSON yet.",
              issues
            };
          }
          if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
            issues.push("The JSON root value should be an object ({ ... }).");
          } else {
            for (const key of ["id", "title", "available", "borrower"]) {
              if (!(key in parsed)) issues.push(`Missing required key "${key}".`);
            }
            if (parsed.available !== false) {
              issues.push('Set "available" to the JSON boolean false.');
            }
            if (parsed.borrower !== null) {
              issues.push('Set "borrower" to JSON null.');
            }
          }
          if (issues.length) {
            return { ok: false, summary: "Valid JSON, but some case requirements are missing.", issues };
          }
          return {
            ok: true,
            summary: "Verified! record_json contains valid JSON text that can be stored or sent anywhere.",
            issues: [
              `Parsed preview: id=${JSON.stringify(parsed.id)}, title=${JSON.stringify(parsed.title)}, available=${parsed.available}, borrower=${parsed.borrower}.`
            ]
          };
        }
      }
    },

    {
      id: 2,
      title: "Decode the Evidence",
      shortTopic: "json.loads() string → dict",
      narrative:
        "A courier drops off a scrap of telemetry from the vault terminal: a single JSON string containing the last known location of the missing manuscript. Right now Python treats it as plain text — you cannot look up keys like ['wing'] until you deserialize it.",
      evidenceLabel: "Evidence #02 — Intercepted Telemetry String",
      evidence:
`raw_payload = '{"case": "MA-1924-B", "wing": "East", "shelf": 14, "sealed": false}'
# Trying raw_payload["wing"] raises:
# TypeError: string indices must be integers, not 'str'`,
      explanationHtml: `
        <p>Use <code>json.loads()</code> (think <strong>"load string"</strong>) to deserialize a JSON string into native Python objects.</p>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>JSON Type</th><th>Python Type Returned by <code>json.loads()</code></th></tr>
            </thead>
            <tbody>
              <tr><td>Object <code>{...}</code></td><td><code>dict</code></td></tr>
              <tr><td>Array <code>[...]</code></td><td><code>list</code></td></tr>
              <tr><td>String <code>"abc"</code></td><td><code>str</code></td></tr>
              <tr><td>Number <code>14</code> / <code>3.5</code></td><td><code>int</code> / <code>float</code></td></tr>
              <tr><td><code>true</code> / <code>false</code></td><td><code>True</code> / <code>False</code> (<code>bool</code>)</td></tr>
              <tr><td><code>null</code></td><td><code>None</code> (<code>NoneType</code>)</td></tr>
            </tbody>
          </table>
        </div>
        <div class="callout">
          <strong>Remember the <code>s</code>:</strong> <code>json.loads(text)</code> takes a <strong>s</strong>tring (or bytes). <code>json.load(file_obj)</code> takes an open file object — you will use that in Chapter 4.
        </div>
      `,
      codeTitle: "decode_evidence.py",
      codeExample:
`import json

raw_payload = '{"case": "MA-1924-B", "wing": "East", "shelf": 14, "sealed": false}'

# Deserialize JSON string -> Python dictionary
clue = json.loads(raw_payload)

print(type(clue))       # <class 'dict'>
print(clue["wing"])     # East
print(clue["shelf"])    # 14
print(clue["sealed"])   # False (Python bool, not JSON false)`,
      lab: {
        title: "Trace json.loads() Output",
        tabs: [
          {
            label: "Input (str)",
            output:
`type(raw_payload) -> <class 'str'>
raw_payload[0]    -> '{'
raw_payload["wing"] -> TypeError: string indices must be integers`,
            caption: "Before json.loads(), Python sees only a sequence of characters."
          },
          {
            label: "After json.loads()",
            output:
`clue = json.loads(raw_payload)
type(clue)          -> <class 'dict'>
clue["wing"]        -> 'East'
clue["shelf"] + 1   -> 15   (real Python int!)
clue["sealed"]      -> False (real Python bool!)`,
            caption: "After decoding, every field has its matching Python type."
          }
        ]
      },
      exercise: {
        title: "Exercise 2 — Deserialize the Clue Payload",
        prompt:
          "Import the <code>json</code> module, parse <code>raw_clue</code> into a dictionary named <code>clue</code> using <code>json.loads()</code>, and print the value of the <code>\"wing\"</code> key.",
        requirements: [
          "Import <code>json</code>.",
          "Call <code>json.loads(raw_clue)</code> and store the result in <code>clue</code>.",
          "Print <code>clue[\"wing\"]</code> (or <code>clue.get(\"wing\")</code>)."
        ],
        starter:
`raw_clue = '{"wing": "North Vault", "cabinet": 7, "verified": true}'

# 1. Import json
# 2. Decode raw_clue into a dict named clue
# 3. Print the wing value`,
        hint:
          "Add `import json`, then `clue = json.loads(raw_clue)`, then `print(clue[\"wing\"])`.",
        solution:
`import json

raw_clue = '{"wing": "North Vault", "cabinet": 7, "verified": true}'
clue = json.loads(raw_clue)
print(clue["wing"])`,
        validate(raw) {
          const code = stripPythonComments(raw);
          const issues = [];
          if (!hasBalancedDelimiters(code)) {
            issues.push("Check that all parentheses, brackets, and quotes are balanced.");
          }
          if (!/\bimport\s+json\b/.test(code) && !/\bfrom\s+json\s+import\s+loads\b/.test(code)) {
            issues.push("Import the json module (`import json`).");
          }
          const usesLoads = /\bclue\s*=\s*(?:json\.)?loads\s*\(\s*raw_clue\s*\)/.test(code);
          if (!usesLoads) {
            if (/\bjson\.load\s*\(/.test(code)) {
              issues.push("Use `json.loads(raw_clue)` (with an 's' for string), not `json.load()`.");
            } else {
              issues.push("Assign `clue = json.loads(raw_clue)` to decode the JSON string.");
            }
          }
          if (!/\bprint\s*\(\s*clue\s*(?:\[\s*["']wing["']\s*\]|\.get\s*\(\s*["']wing["'](?:\s*,[^)]*)?\))\s*\)/.test(code)) {
            issues.push('Print the "wing" field using `print(clue["wing"])` or `print(clue.get("wing"))`.');
          }
          if (issues.length) {
            return { ok: false, summary: "Almost there — review these items:", issues };
          }
          return {
            ok: true,
            summary: "Rule check passed! Your code decodes raw_clue into a dict and accesses the wing key.",
            issues: ['Expected result if run in Python: North Vault (and type(clue) is dict).']
          };
        }
      }
    },

    {
      id: 3,
      title: "Seal the Archive",
      shortTopic: "json.dumps() dict → JSON string",
      narrative:
        "You have reconstructed a missing record as a Python dictionary. Before the security team can log it into the audit ledger, it must be serialized back into a cleanly formatted JSON string that humans can inspect during the midnight review.",
      evidenceLabel: "Evidence #03 — Compact vs. Indented JSON",
      evidence:
`# Compact output (default):
{"id":"MS-08","title":"Clockmaker's Index","sealed":true,"tags":["clock","index"]}

# Pretty-printed with indent=2:
{
  "id": "MS-08",
  "title": "Clockmaker's Index",
  "sealed": true,
  "tags": [
    "clock",
    "index"
  ]
}`,
      explanationHtml: `
        <p><code>json.dumps()</code> (<strong>"dump string"</strong>) serializes a Python object into a JSON-formatted <code>str</code>.</p>
        <p>By default, <code>json.dumps()</code> produces compact single-line output to save space. For logs, debugging, and human review, pass optional formatting arguments:</p>
        <ul>
          <li><code>indent=2</code> (or <code>indent=4</code>): adds newlines and indentation for readability.</li>
          <li><code>sort_keys=True</code>: orders dictionary keys alphabetically so diffs are predictable.</li>
        </ul>
        <div class="callout">
          <strong>Remember the <code>s</code>:</strong> <code>json.dumps(obj)</code> returns a JSON <code>str</code>. It does <em>not</em> write a file by itself.
        </div>
      `,
      codeTitle: "seal_record.py",
      codeExample:
`import json

record = {
    "title": "Clockmaker's Index",
    "id": "MS-08",
    "sealed": True,
    "missing_pages": None,
}

# Serialize Python dict -> pretty JSON string
formatted_json = json.dumps(record, indent=2, sort_keys=True)

print(type(formatted_json))  # <class 'str'>
print(formatted_json)`,
      lab: {
        title: "Preview json.dumps() Formatting",
        tabs: [
          {
            label: "Default (compact)",
            output: '{"title": "Clockmaker\'s Index", "id": "MS-08", "sealed": true, "missing_pages": null}',
            caption: "No newlines — smaller over the network, harder to read in a report."
          },
          {
            label: "indent=2",
            output:
`{
  "title": "Clockmaker's Index",
  "id": "MS-08",
  "sealed": true,
  "missing_pages": null
}`,
            caption: "Each nesting level is indented by 2 spaces."
          },
          {
            label: "indent=2, sort_keys=True",
            output:
`{
  "id": "MS-08",
  "missing_pages": null,
  "sealed": true,
  "title": "Clockmaker's Index"
}`,
            caption: "Alphabetical keys make file comparisons and version-control diffs cleaner."
          }
        ]
      },
      exercise: {
        title: "Exercise 3 — Format the Archive Entry",
        prompt:
          "Use <code>json.dumps()</code> to serialize the <code>entry</code> dictionary into a readable JSON string named <code>json_output</code> with <code>indent=2</code> (or <code>indent=4</code>) and <code>sort_keys=True</code>.",
        requirements: [
          "Import <code>json</code>.",
          "Call <code>json.dumps()</code> with <code>entry</code> as the first argument.",
          "Pass <code>indent=2</code> (or <code>4</code>) and <code>sort_keys=True</code>.",
          "Store the result in <code>json_output</code>."
        ],
        starter:
`import json

entry = {
    "title": "Lantern Registry",
    "id": "MS-12",
    "verified": True,
    "notes": None,
}

# Serialize entry to a formatted, key-sorted JSON string named json_output`,
        hint:
          "Write: `json_output = json.dumps(entry, indent=2, sort_keys=True)`.",
        solution:
`import json

entry = {
    "title": "Lantern Registry",
    "id": "MS-12",
    "verified": True,
    "notes": None,
}

json_output = json.dumps(entry, indent=2, sort_keys=True)
print(json_output)`,
        validate(raw) {
          const code = stripPythonComments(raw);
          const issues = [];
          if (!hasBalancedDelimiters(code)) {
            issues.push("Check that all parentheses, brackets, and quotes are balanced.");
          }
          if (!/\bimport\s+json\b/.test(code) && !/\bfrom\s+json\s+import\s+dumps\b/.test(code)) {
            issues.push("Ensure the json module is imported.");
          }
          const callMatch = code.match(/\bjson_output\s*=\s*(?:json\.)?dumps\s*\(([\s\S]*?)\)/);
          if (!callMatch) {
            if (/\bjson\.dump\s*\(/.test(code)) {
              issues.push("Use `json.dumps()` (returns a string), not `json.dump()` (writes to a file).");
            } else {
              issues.push("Assign `json_output = json.dumps(entry, indent=2, sort_keys=True)`.");
            }
          } else {
            const args = callMatch[1];
            if (!/\bentry\b/.test(args)) {
              issues.push("Pass `entry` as the object to serialize.");
            }
            if (!/\bindent\s*=\s*[24]\b/.test(args)) {
              issues.push("Include `indent=2` (or `indent=4`) for readable indentation.");
            }
            if (!/\bsort_keys\s*=\s*True\b/.test(args)) {
              issues.push("Include `sort_keys=True` to keep the output keys in deterministic order.");
            }
          }
          if (issues.length) {
            return { ok: false, summary: "Check these formatting details:", issues };
          }
          return {
            ok: true,
            summary: "Rule check passed! entry is serialized with indentation and sorted keys.",
            issues: ['Expected result type in Python: <class \'str\'> with keys ordered id, notes, title, verified.']
          };
        }
      }
    },

    {
      id: 4,
      title: "Save the Records",
      shortTopic: "json.dump(), json.load(), with open()",
      narrative:
        "Strings in memory still disappear when the terminal closes. To rebuild Wing B's permanent catalogue, you must write the recovered records directly to a JSON file and verify you can read them back safely.",
      evidenceLabel: "Evidence #04 — Comparing the Four json Functions",
      evidence:
`# String <-> Python object (ends with 's' for string)
text = json.dumps(data, indent=2)   # dict/list -> str
data = json.loads(text)             # str -> dict/list

# File <-> Python object (no 's')
with open("catalogue.json", "w", encoding="utf-8") as f:
    json.dump(data, f, indent=2)    # dict/list -> file

with open("catalogue.json", "r", encoding="utf-8") as f:
    loaded = json.load(f)           # file -> dict/list`,
      explanationHtml: `
        <p>When working with files on disk, pair <code>json.dump()</code> / <code>json.load()</code> with Python's <code>with open(...)</code> <strong>context manager</strong>.</p>
        <ul>
          <li><code>"w"</code> mode creates the file or <strong>overwrites</strong> its existing contents for writing.</li>
          <li><code>"r"</code> mode opens an existing file for <strong>reading</strong> (default mode).</li>
          <li><code>encoding="utf-8"</code> ensures consistent text handling across Windows, macOS, and Linux.</li>
          <li><code>with open(...) as f:</code> automatically closes the file when the block finishes, even if an error occurs.</li>
        </ul>
        <div class="callout">
          <strong>Common mistake:</strong> Writing <code>json.dump(data, "catalogue.json")</code> fails with <code>AttributeError</code>. The second argument must be an open file object (like <code>f</code>), not a filename string.
        </div>
      `,
      codeTitle: "persist_catalogue.py",
      codeExample:
`import json

catalogue = {
    "archive": "Midnight Archive",
    "items": ["Atlas of Tides", "Clockmaker's Index"],
}

# Save to disk
with open("catalogue.json", "w", encoding="utf-8") as f:
    json.dump(catalogue, f, indent=2)

# Read back from disk
with open("catalogue.json", "r", encoding="utf-8") as f:
    restored = json.load(f)

print(restored["items"][0])  # Atlas of Tides`,
      lab: {
        title: "File Mode & Function Quick Reference",
        tabs: [
          {
            label: "json.dump vs dumps",
            output:
`json.dumps(obj)       -> returns a JSON str (does not touch disk)
json.dump(obj, f)     -> writes JSON directly into file object f`,
            caption: "Use dump() inside a `with open(..., 'w') as f:` block."
          },
          {
            label: "json.load vs loads",
            output:
`json.loads(text)      -> parses a JSON str from memory
json.load(f)          -> reads and parses JSON from file object f`,
            caption: "Use load() inside a `with open(..., 'r') as f:` block."
          },
          {
            label: "File Modes",
            output:
`"r"   Read only (fails with FileNotFoundError if missing)
"w"   Write (creates file or truncates existing contents!)
"a"   Append (usually NOT suitable for JSON — concatenating two objects breaks JSON syntax)`,
            caption: "To add an item to a JSON file, read it with 'r', modify the Python list/dict, then rewrite with 'w'."
          }
        ]
      },
      exercise: {
        title: "Exercise 4 — Write and Reload catalogue.json",
        prompt:
          "Use two <code>with open(...)</code> blocks: first save <code>catalogue</code> to <code>\"catalogue.json\"</code> using <code>\"w\"</code> mode and <code>json.dump()</code>; then read it back using <code>\"r\"</code> mode and <code>json.load()</code> into a variable named <code>restored</code>.",
        requirements: [
          "Open <code>\"catalogue.json\"</code> with mode <code>\"w\"</code> and call <code>json.dump(catalogue, ..., ...)</code>.",
          "Open <code>\"catalogue.json\"</code> with mode <code>\"r\"</code> and assign <code>restored = json.load(...)</code>.",
          "Use <code>with open(...) as ...:</code> context managers for both operations."
        ],
        starter:
`import json

catalogue = {"wing": "B", "books": 2}

# 1. Write catalogue to "catalogue.json" using with open(..., "w", encoding="utf-8")


# 2. Read "catalogue.json" back into restored using with open(..., "r", encoding="utf-8")
`,
        hint:
          "Inside the first `with open(\"catalogue.json\", \"w\", encoding=\"utf-8\") as f:` block, call `json.dump(catalogue, f, indent=2)`. Inside the second `\"r\"` block, write `restored = json.load(f)`.",
        solution:
`import json

catalogue = {"wing": "B", "books": 2}

with open("catalogue.json", "w", encoding="utf-8") as f:
    json.dump(catalogue, f, indent=2)

with open("catalogue.json", "r", encoding="utf-8") as f:
    restored = json.load(f)`,
        validate(raw) {
          const code = stripPythonComments(raw);
          const issues = [];
          if (!hasBalancedDelimiters(code)) {
            issues.push("Check that all parentheses, brackets, and quotes are balanced.");
          }
          const writeOpen = code.match(/with\s+open\s*\(\s*["']catalogue\.json["']\s*,\s*["']w["'][^)]*\)\s+as\s+(\w+)\s*:/);
          if (!writeOpen) {
            issues.push('Open `"catalogue.json"` in `"w"` mode using `with open("catalogue.json", "w", encoding="utf-8") as f:`.');
          } else {
            const varName = writeOpen[1];
            const dumpRe = new RegExp(`\\bjson\\.dump\\s*\\(\\s*catalogue\\s*,\\s*${varName}\\b`);
            if (!dumpRe.test(code)) {
              issues.push(`Call \`json.dump(catalogue, ${varName}, indent=2)\` (use the file handle \`${varName}\`, not the filename string).`);
            }
          }
          const readOpen = code.match(/with\s+open\s*\(\s*["']catalogue\.json["']\s*,\s*["']r["'][^)]*\)\s+as\s+(\w+)\s*:/);
          if (!readOpen) {
            issues.push('Open `"catalogue.json"` in `"r"` mode using `with open("catalogue.json", "r", encoding="utf-8") as f:`.');
          } else {
            const varName = readOpen[1];
            const loadRe = new RegExp(`\\brestored\\s*=\\s*json\\.load\\s*\\(\\s*${varName}\\s*\\)`);
            if (!loadRe.test(code)) {
              issues.push(`Assign \`restored = json.load(${varName})\` inside the read block.`);
            }
          }
          if (issues.length) {
            return { ok: false, summary: "Check your file operations:", issues };
          }
          return {
            ok: true,
            summary: "Rule check passed! Both context managers and json.dump()/json.load() calls are properly structured.",
            issues: ["Tip: In real projects, wrap the read step in try/except FileNotFoundError if the file might not exist yet."]
          };
        }
      }
    },

    {
      id: 5,
      title: "The Visitor Register",
      shortTopic: "csv.reader(), csv.writer(), newline=\"\"",
      narrative:
        "Next to the vault terminal lies the night visitor register — a plain tabular file recording who entered Wing B and when. Unlike nested JSON objects, this log is rows and columns, making CSV (Comma-Separated Values) the natural fit.",
      evidenceLabel: "Evidence #05 — visitor_register.csv",
      evidence:
`timestamp,name,wing,action
00:12,Elena Vance,B,audit
00:31,"Mercer, Julian",B,entry
00:46,Tariq Noor,B,exit`,
      explanationHtml: `
        <p>Notice line 3: <code>"Mercer, Julian"</code> contains a comma inside a quoted field. Using naive <code>line.split(",")</code> would break that name into two columns! Python's built-in <code>csv</code> module handles quoting and escaping correctly.</p>
        <ul>
          <li><code>csv.reader(f)</code> yields each row as a <code>list</code> of strings (e.g., <code>["00:31", "Mercer, Julian", "B", "entry"]</code>).</li>
          <li><code>csv.writer(f)</code> writes rows using <code>writer.writerow([...])</code> or <code>writer.writerows([...])</code>.</li>
          <li><strong>Why <code>newline=""</code>?</strong> The <code>csv</code> module manages line endings itself. On Windows, omitting <code>newline=""</code> when writing causes Python to translate line endings twice, leaving blank rows between every record.</li>
        </ul>
      `,
      codeTitle: "visitor_register.py",
      codeExample:
`import csv

rows = [
    ["timestamp", "name", "wing"],
    ["00:31", "Mercer, Julian", "B"],
    ["00:46", "Tariq Noor", "B"],
]

# Writing CSV (always pass newline="")
with open("visitor_register.csv", "w", newline="", encoding="utf-8") as f:
    writer = csv.writer(f)
    writer.writerows(rows)

# Reading CSV
with open("visitor_register.csv", "r", newline="", encoding="utf-8") as f:
    reader = csv.reader(f)
    header = next(reader)
    for row in reader:
        print(f"{row[0]} — {row[1]} (Wing {row[2]})")`,
      lab: {
        title: "Why line.split(',') Fails vs. csv.reader()",
        tabs: [
          {
            label: "Broken split(',')",
            output:
`line = '00:31,"Mercer, Julian",B,entry'
line.split(",")
-> ['00:31', '"Mercer', ' Julian"', 'B', 'entry']   # 5 WRONG columns!`,
            caption: "Naive string splitting breaks whenever a value contains a comma."
          },
          {
            label: "csv.reader()",
            output:
`row = next(csv.reader([line]))
-> ['00:31', 'Mercer, Julian', 'B', 'entry']        # 4 exact columns!`,
            caption: "csv.reader() respects RFC-style quotes and keeps the name intact."
          },
          {
            label: "With vs. Without newline=\"\"",
            output:
`With newline="":     row1\\r\\nrow2\\r\\nrow3   (clean table)
Without newline="":  row1\\r\\r\\nrow2\\r\\r\\nrow3  (extra blank lines on Windows!)`,
            caption: "Always open CSV files with newline=\"\" when using Python's csv module."
          }
        ]
      },
      exercise: {
        title: "Exercise 5 — Export Recovered Visitors to CSV",
        prompt:
          "Open <code>\"visitors.csv\"</code> for writing with <code>newline=\"\"</code>, create a <code>csv.writer</code>, write the header row <code>[\"name\", \"wing\"]</code>, and write every row in <code>entries</code>.",
        requirements: [
          "Import <code>csv</code>.",
          "Open <code>\"visitors.csv\"</code> with mode <code>\"w\"</code> and <code>newline=\"\"</code>.",
          "Create a writer via <code>csv.writer(f)</code>.",
          "Write the header row and the data rows using <code>writerow()</code> and/or <code>writerows()</code>."
        ],
        starter:
`import csv

entries = [
    ["Elena Vance", "B"],
    ["Mercer, Julian", "B"],
]

# Open "visitors.csv" with mode "w" and newline="", create csv.writer,
# write header ["name", "wing"] and then write entries.
`,
        hint:
          "Use `with open(\"visitors.csv\", \"w\", newline=\"\", encoding=\"utf-8\") as f:`, then `writer = csv.writer(f)`, `writer.writerow([\"name\", \"wing\"])`, `writer.writerows(entries)`.",
        solution:
`import csv

entries = [
    ["Elena Vance", "B"],
    ["Mercer, Julian", "B"],
]

with open("visitors.csv", "w", newline="", encoding="utf-8") as f:
    writer = csv.writer(f)
    writer.writerow(["name", "wing"])
    writer.writerows(entries)`,
        validate(raw) {
          const code = stripPythonComments(raw);
          const issues = [];
          if (!hasBalancedDelimiters(code)) {
            issues.push("Check that all parentheses, brackets, and quotes are balanced.");
          }
          if (!/\bimport\s+csv\b/.test(code)) {
            issues.push("Import the built-in `csv` module.");
          }
          const openMatch = code.match(/with\s+open\s*\(([^)]*)\)\s+as\s+(\w+)\s*:/);
          if (!openMatch) {
            issues.push('Use a `with open("visitors.csv", "w", newline="", encoding="utf-8") as f:` block.');
          } else {
            const openArgs = openMatch[1];
            const fh = openMatch[2];
            if (!/["']visitors\.csv["']/.test(openArgs)) {
              issues.push('Target `"visitors.csv"` as the filename.');
            }
            if (!/["']w["']/.test(openArgs)) {
              issues.push('Open the file in write mode (`"w"`).');
            }
            if (!/newline\s*=\s*(?:""|'')/.test(openArgs)) {
              issues.push('Include `newline=""` in `open(...)` to prevent blank rows on Windows.');
            }
            const writerMatch = code.match(new RegExp(`\\b(\\w+)\\s*=\\s*csv\\.writer\\s*\\(\\s*${fh}\\s*\\)`));
            if (!writerMatch) {
              issues.push(`Create a writer with \`writer = csv.writer(${fh})\`.`);
            } else {
              const w = writerMatch[1];
              if (!new RegExp(`\\b${w}\\.writerow\\s*\\(`).test(code)) {
                issues.push(`Use \`${w}.writerow(["name", "wing"])\` to write the header row.`);
              }
              if (!new RegExp(`\\b${w}\\.writerows\\s*\\(\\s*entries\\s*\\)`).test(code) &&
                  !new RegExp(`for\\s+\\w+\\s+in\\s+entries\\s*:[\\s\\S]*${w}\\.writerow\\s*\\(`).test(code)) {
                issues.push(`Write the rows from \`entries\` using \`${w}.writerows(entries)\` or a loop with \`writerow()\`.`);
              }
            }
          }
          if (issues.length) {
            return { ok: false, summary: "Review these CSV requirements:", issues };
          }
          return {
            ok: true,
            summary: "Rule check passed! Your CSV writer safely quotes fields like \"Mercer, Julian\" and prevents extra blank lines.",
            issues: ['Expected CSV output:\nname,wing\nElena Vance,B\n"Mercer, Julian",B']
          };
        }
      }
    },

    {
      id: 6,
      title: "Corrupted Evidence",
      shortTopic: "json.JSONDecodeError & try/except",
      narrative:
        "The emergency dump from Wing B came back truncated during the power failure. One malformed line in a batch of records can crash an entire recovery script unless you catch the decoding error cleanly and log the failure for inspection.",
      evidenceLabel: "Evidence #06 — Corrupted Recovery Fragments",
      evidence:
`Fragment A: '{"id": "BK-101", "status": "ok"}'            # Valid
Fragment B: '{"id": "BK-102", "status": "missing"'        # Missing closing '}'
Fragment C: "{'id': 'BK-103', 'status': 'ok'}"            # Single quotes (invalid JSON)
Fragment D: '{"id": "BK-104", "copies": 2,}'              # Trailing comma (invalid JSON)`,
      explanationHtml: `
        <p>When <code>json.loads()</code> or <code>json.load()</code> receives invalid JSON text, Python raises <code>json.JSONDecodeError</code> (which is a subclass of <code>ValueError</code>).</p>
        <p>By wrapping the parse call in <code>try</code> / <code>except json.JSONDecodeError as err</code>, your program can:</p>
        <ul>
          <li>Keep running instead of crashing on the first bad record.</li>
          <li>Inspect diagnostic details such as <code>err.msg</code>, <code>err.lineno</code>, and <code>err.colno</code>.</li>
          <li>Return a safe fallback (such as <code>None</code>) or place the raw text in a quarantine list.</li>
        </ul>
        <div class="callout">
          <strong>Be specific:</strong> Catch <code>json.JSONDecodeError</code> rather than a bare <code>except:</code> so unrelated bugs (like a <code>NameError</code> or typo) are not silently hidden.
        </div>
      `,
      codeTitle: "safe_parse.py",
      codeExample:
`import json

def safe_parse_record(raw_text):
    try:
        return json.loads(raw_text)
    except json.JSONDecodeError as err:
        print(f"Corrupted JSON at line {err.lineno}, col {err.colno}: {err.msg}")
        return None

print(safe_parse_record('{"id": "BK-101"}'))   # {'id': 'BK-101'}
print(safe_parse_record('{"id": "BK-102"'))    # prints error, returns None`,
      lab: {
        title: "Inspect Corrupted JSON Fragments",
        tabs: [
          {
            label: "Missing Brace",
            output:
`Input:  '{"id": "BK-102", "status": "missing"'
Error:  json.JSONDecodeError: Expecting ',' delimiter: line 1 column 38`,
            caption: "Truncated downloads and interrupted writes often cut off the closing brace."
          },
          {
            label: "Single Quotes",
            output:
`Input:  "{'id': 'BK-103'}"
Error:  json.JSONDecodeError: Expecting property name enclosed in double quotes: line 1 column 2`,
            caption: "Someone printed a Python dict with str(d) instead of json.dumps(d)."
          },
          {
            label: "Trailing Comma",
            output:
`Input:  '{"id": "BK-104", "copies": 2,}'
Error:  json.JSONDecodeError: Expecting property name enclosed in double quotes: line 1 column 30`,
            caption: "Hand-edited JSON config files frequently leave an extra comma after the last item."
          }
        ]
      },
      exercise: {
        title: "Exercise 6 — Build safe_parse(raw_text)",
        prompt:
          "Complete <code>safe_parse(raw_text)</code> so it tries to decode <code>raw_text</code> with <code>json.loads()</code>, catches <code>json.JSONDecodeError</code> specifically, and returns <code>None</code> when parsing fails.",
        requirements: [
          "Keep the function signature <code>def safe_parse(raw_text):</code>.",
          "Wrap <code>return json.loads(raw_text)</code> inside a <code>try:</code> block.",
          "Catch <code>except json.JSONDecodeError</code> (not a bare <code>except:</code>).",
          "Return <code>None</code> inside the <code>except</code> block."
        ],
        starter:
`import json

def safe_parse(raw_text):
    # Try parsing raw_text with json.loads()
    # If json.JSONDecodeError is raised, return None
    pass`,
        hint:
          "Replace `pass` with:\n    try:\n        return json.loads(raw_text)\n    except json.JSONDecodeError:\n        return None",
        solution:
`import json

def safe_parse(raw_text):
    try:
        return json.loads(raw_text)
    except json.JSONDecodeError as err:
        print(f"Skipping corrupted record: {err.msg}")
        return None`,
        validate(raw) {
          const code = stripPythonComments(raw);
          const issues = [];
          if (!hasBalancedDelimiters(code)) {
            issues.push("Check that all parentheses, brackets, and quotes are balanced.");
          }
          if (!/\bdef\s+safe_parse\s*\(\s*raw_text\s*\)\s*:/.test(code)) {
            issues.push("Keep the function definition `def safe_parse(raw_text):`.");
          }
          if (!/\btry\s*:/.test(code)) {
            issues.push("Use a `try:` block around `json.loads(raw_text)`.");
          }
          if (!/\bjson\.loads\s*\(\s*raw_text\s*\)/.test(code)) {
            issues.push("Decode the input string with `json.loads(raw_text)`.");
          }
          if (/\bexcept\s*:/.test(code)) {
            issues.push("Avoid a bare `except:`. Catch `json.JSONDecodeError` specifically.");
          } else if (!/\bexcept\s+json\.JSONDecodeError(?:\s+as\s+\w+)?\s*:/.test(code)) {
            issues.push("Catch `except json.JSONDecodeError:` (or `except json.JSONDecodeError as err:`).");
          }
          if (!/\breturn\s+None\b/.test(code)) {
            issues.push("Return `None` when a `json.JSONDecodeError` occurs.");
          }
          if (issues.length) {
            return { ok: false, summary: "Check your error-handling logic:", issues };
          }
          return {
            ok: true,
            summary: "Rule check passed! safe_parse() gracefully handles malformed JSON without hiding unrelated exceptions.",
            issues: ["Valid inputs return a Python object; malformed JSON returns None."]
          };
        }
      }
    },

    {
      id: 7,
      title: "Final Investigation",
      shortTopic: "Full JSON + CSV recovery pipeline",
      narrative:
        "You have all the tools needed to close Case #1924-B. Archivist Elena hands you a mixed batch of raw JSON fragments from the midnight crash. Your task is to write a recovery pipeline that safely parses valid entries, skips corrupted ones, exports the clean records to a CSV report, and saves a summary JSON manifest.",
      evidenceLabel: "Evidence #07 — Final Recovery Batch",
      evidence:
`fragments = [
    '{"id": "BK-101", "title": "Atlas of Tides"}',
    '{"id": "BK-102", "title": "Broken',
    '{"id": "BK-103", "title": "Lantern, The"}',
]
# Expected outputs:
# 1) recovered.csv      -> id,title rows for valid records only
# 2) manifest.json      -> {"recovered": 2, "corrupted": 1}`,
      explanationHtml: `
        <p>Real-world data pipelines combine every concept from this investigation:</p>
        <ol>
          <li><strong>Deserialize defensively</strong> with <code>json.loads()</code> inside <code>try</code> / <code>except json.JSONDecodeError</code>.</li>
          <li><strong>Track both outcomes</strong>: collect valid dictionaries and count corrupted fragments.</li>
          <li><strong>Export tabular reports</strong> with <code>csv.writer()</code> and <code>newline=""</code>.</li>
          <li><strong>Persist metadata</strong> with <code>json.dump(..., indent=2)</code> inside a <code>with open(..., "w", encoding="utf-8")</code> block.</li>
        </ol>
        <p>Write the complete pipeline in the exercise below, then reveal the reference solution to compare your approach.</p>
      `,
      codeTitle: "pipeline_blueprint.py",
      codeExample:
`# Pattern for separating valid and invalid JSON records:
valid_records = []
corrupted_count = 0

for raw in fragments:
    try:
        valid_records.append(json.loads(raw))
    except json.JSONDecodeError:
        corrupted_count += 1`,
      exercise: {
        title: "Final Challenge — Reconstruct the Archive",
        prompt:
          "Complete the recovery script so it: (1) decodes each fragment with <code>json.loads()</code> inside <code>try/except json.JSONDecodeError</code>, (2) writes valid rows to <code>\"recovered.csv\"</code> using <code>csv.writer()</code> and <code>newline=\"\"</code>, and (3) saves a JSON manifest containing <code>recovered</code> and <code>corrupted</code> counts to <code>\"manifest.json\"</code> using <code>json.dump()</code>.",
        requirements: [
          "Import both <code>json</code> and <code>csv</code>.",
          "Use <code>try</code> / <code>except json.JSONDecodeError</code> around <code>json.loads()</code>.",
          "Write <code>\"recovered.csv\"</code> with <code>\"w\"</code>, <code>newline=\"\"</code>, and <code>csv.writer()</code>.",
          "Write <code>\"manifest.json\"</code> with <code>\"w\"</code> and <code>json.dump(..., indent=2)</code>."
        ],
        starter:
`import json
import csv

fragments = [
    '{"id": "BK-101", "title": "Atlas of Tides"}',
    '{"id": "BK-102", "title": "Broken',
    '{"id": "BK-103", "title": "Lantern, The"}',
]

valid = []
corrupted = 0

# 1. Loop through fragments, try json.loads(), catch json.JSONDecodeError


# 2. Write valid records to "recovered.csv" (header: ["id", "title"])


# 3. Write {"recovered": len(valid), "corrupted": corrupted} to "manifest.json"
`,
        hint:
          "Loop over fragments: try `valid.append(json.loads(raw))`, except `json.JSONDecodeError`: `corrupted += 1`. Then open `recovered.csv` with `newline=\"\"` and write rows, and open `manifest.json` with `\"w\"` and call `json.dump(manifest, f, indent=2)`.",
        solution:
`import json
import csv

fragments = [
    '{"id": "BK-101", "title": "Atlas of Tides"}',
    '{"id": "BK-102", "title": "Broken',
    '{"id": "BK-103", "title": "Lantern, The"}',
]

valid = []
corrupted = 0

for raw in fragments:
    try:
        valid.append(json.loads(raw))
    except json.JSONDecodeError:
        corrupted += 1

with open("recovered.csv", "w", newline="", encoding="utf-8") as csv_file:
    writer = csv.writer(csv_file)
    writer.writerow(["id", "title"])
    for item in valid:
        writer.writerow([item["id"], item["title"]])

manifest = {"recovered": len(valid), "corrupted": corrupted}
with open("manifest.json", "w", encoding="utf-8") as json_file:
    json.dump(manifest, json_file, indent=2)`,
        validate(raw) {
          const code = stripPythonComments(raw);
          const issues = [];
          if (!hasBalancedDelimiters(code)) {
            issues.push("Check that all parentheses, brackets, and quotes are balanced.");
          }
          if (!/\bimport\s+json\b/.test(code) || !/\bimport\s+csv\b/.test(code)) {
            issues.push("Import both `json` and `csv`.");
          }
          if (!/\btry\s*:/.test(code) || !/\bjson\.loads\s*\(/.test(code) ||
              !/\bexcept\s+json\.JSONDecodeError(?:\s+as\s+\w+)?\s*:/.test(code)) {
            issues.push("Loop through `fragments` and wrap `json.loads()` in `try` / `except json.JSONDecodeError`.");
          }
          const csvOpen = code.match(/with\s+open\s*\(\s*["']recovered\.csv["']([^)]*)\)\s+as\s+(\w+)\s*:/);
          if (!csvOpen) {
            issues.push('Open `"recovered.csv"` using `with open("recovered.csv", "w", newline="", encoding="utf-8") as f:`.');
          } else {
            if (!/["']w["']/.test(csvOpen[1]) || !/newline\s*=\s*(?:""|'')/.test(csvOpen[1])) {
              issues.push('Include mode `"w"` and `newline=""` when opening `"recovered.csv"`.');
            }
            if (!new RegExp(`csv\\.writer\\s*\\(\\s*${csvOpen[2]}\\s*\\)`).test(code)) {
              issues.push(`Create a \`csv.writer(${csvOpen[2]})\` to export the rows.`);
            }
          }
          const jsonOpen = code.match(/with\s+open\s*\(\s*["']manifest\.json["']([^)]*)\)\s+as\s+(\w+)\s*:/);
          if (!jsonOpen) {
            issues.push('Open `"manifest.json"` using `with open("manifest.json", "w", encoding="utf-8") as f:`.');
          } else {
            if (!/["']w["']/.test(jsonOpen[1])) {
              issues.push('Open `"manifest.json"` in `"w"` mode.');
            }
            if (!new RegExp(`json\\.dump\\s*\\([^,]+,\\s*${jsonOpen[2]}\\b`).test(code)) {
              issues.push(`Call \`json.dump(manifest, ${jsonOpen[2]}, indent=2)\` to save the manifest.`);
            }
          }
          if (issues.length) {
            return { ok: false, summary: "Almost solved — check these pipeline steps:", issues };
          }
          return {
            ok: true,
            summary: "Case #1924-B Closed! Rule check passed for all stages of the recovery pipeline.",
            issues: [
              'Expected recovered.csv: id,title / BK-101,Atlas of Tides / BK-103,"Lantern, The".',
              'Expected manifest.json: {"recovered": 2, "corrupted": 1}.'
            ]
          };
        }
      }
    }
  ];

  /* ── State Persistence ───────────────────────────────────────────────── */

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
      /* Ignore storage quota or private browsing errors */
    }
  }

  let state = loadState();
  let activeChapterId = null;
  let activeLabTab = 0;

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
  const btnHome = document.getElementById("btn-home");
  const btnBackOverview = document.getElementById("btn-back-overview");
  const btnReset = document.getElementById("btn-reset-progress");
  const btnSidebarToggle = document.getElementById("btn-sidebar-toggle");
  const btnSidebarClose = document.getElementById("btn-sidebar-close");

  /* ── Rendering ───────────────────────────────────────────────────────── */

  function updateProgressUI() {
    const count = state.completed.length;
    const total = CHAPTERS.length;
    const pct = Math.round((count / total) * 100);
    progressLabel.textContent = `${count} / ${total} chapters completed`;
    progressFill.style.width = `${pct}%`;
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
      btn.addEventListener("click", () => {
        openChapter(Number(btn.getAttribute("data-open-chapter")));
      });
    });
  }

  function renderSidebar() {
    sidebarNav.innerHTML = CHAPTERS.map((ch) => {
      const active = ch.id === activeChapterId;
      const done = state.completed.includes(ch.id);
      return `
        <button
          type="button"
          class="chapter-nav-item ${active ? "active" : ""} ${done ? "completed" : ""}"
          data-nav-chapter="${ch.id}"
          aria-current="${active ? "page" : "false"}"
        >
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
    const done = state.completed.includes(ch.id);
    const draft = Object.prototype.hasOwnProperty.call(state.drafts, ch.id)
      ? state.drafts[ch.id]
      : ch.exercise.starter;

    const labHtml = ch.lab
      ? `
        <section class="panel lab-panel">
          <div class="panel-label">
            <span>Interactive Inspection &middot; ${escapeHtml(ch.lab.title)}</span>
          </div>
          <div class="tab-row" role="tablist">
            ${ch.lab.tabs
              .map(
                (t, idx) => `
              <button type="button" role="tab" aria-selected="${idx === activeLabTab}" class="tab-btn ${idx === activeLabTab ? "active" : ""}" data-lab-tab="${idx}">
                ${escapeHtml(t.label)}
              </button>`
              )
              .join("")}
          </div>
          <pre id="lab-output" class="lab-output">${escapeHtml(ch.lab.tabs[activeLabTab].output)}</pre>
          <p id="lab-caption" class="lab-caption">${escapeHtml(ch.lab.tabs[activeLabTab].caption)}</p>
        </section>
      `
      : "";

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
            <h3>Archive Restored — Case #1924-B Complete</h3>
            <p>You have completed all seven chapters of Midnight Archive: serialization fundamentals, <code>json.loads()</code>, <code>json.dumps()</code>, file persistence with <code>json.dump()</code> / <code>json.load()</code>, tabular CSV workflows with <code>newline=""</code>, and safe error handling for <code>json.JSONDecodeError</code>.</p>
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
          <span class="validation-badge">Local Rule Check (Not Live Python)</span>
        </div>
        <p class="exercise-prompt">${ch.exercise.prompt}</p>
        <ul class="requirements-list">
          ${ch.exercise.requirements.map((r) => `<li>${r}</li>`).join("")}
        </ul>
        <div class="editor-shell">
          <div class="editor-toolbar">
            <span>draft_ch${ch.id}.py</span>
            <button type="button" class="btn btn-ghost btn-sm" id="btn-reset-starter">Reset Starter</button>
          </div>
          <textarea id="exercise-input" class="code-input" spellcheck="false" aria-label="Python exercise code editor">${escapeHtml(draft)}</textarea>
        </div>
        <div class="exercise-actions">
          <button type="button" class="btn btn-primary" id="btn-check-answer">Check Answer</button>
          <button type="button" class="btn btn-secondary" id="btn-toggle-hint">Show Hint</button>
          <button type="button" class="btn btn-ghost" id="btn-toggle-solution">Show Solution</button>
        </div>
        <div id="exercise-feedback" aria-live="polite"></div>
        <div id="hint-box" class="feedback-box info hidden">
          <p class="feedback-title">Hint</p>
          <p>${escapeHtml(ch.exercise.hint)}</p>
        </div>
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

    // Bind lab tabs
    if (ch.lab) {
      chapterContent.querySelectorAll("[data-lab-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeLabTab = Number(btn.getAttribute("data-lab-tab"));
          chapterContent.querySelectorAll("[data-lab-tab]").forEach((b, i) => {
            b.classList.toggle("active", i === activeLabTab);
            b.setAttribute("aria-selected", String(i === activeLabTab));
          });
          document.getElementById("lab-output").textContent = ch.lab.tabs[activeLabTab].output;
          document.getElementById("lab-caption").textContent = ch.lab.tabs[activeLabTab].caption;
        });
      });
    }

    // Copy example button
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

    // Editor persistence & Tab support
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
        input.value = input.value.slice(0, start) + "    " + input.value.slice(end);
        input.selectionStart = input.selectionEnd = start + 4;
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

    // Hint & Solution toggles
    const hintBox = document.getElementById("hint-box");
    const btnHint = document.getElementById("btn-toggle-hint");
    btnHint.addEventListener("click", () => {
      const hidden = hintBox.classList.toggle("hidden");
      btnHint.textContent = hidden ? "Show Hint" : "Hide Hint";
    });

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

    // Validate answer
    document.getElementById("btn-check-answer").addEventListener("click", () => {
      const result = ch.exercise.validate(input.value);
      const fb = document.getElementById("exercise-feedback");
      const listHtml = result.issues.length
        ? `<ul class="feedback-list">${result.issues.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`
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

    // Footer navigation
    const prevChapterBtn = document.getElementById("btn-prev-chapter");
    if (prevChapterBtn) prevChapterBtn.addEventListener("click", () => openChapter(ch.id - 1));
    const prevOverviewBtn = document.getElementById("btn-prev-overview");
    if (prevOverviewBtn) prevOverviewBtn.addEventListener("click", showLanding);
    const nextChapterBtn = document.getElementById("btn-next-chapter");
    if (nextChapterBtn) nextChapterBtn.addEventListener("click", () => openChapter(ch.id + 1));
    const finishBtn = document.getElementById("btn-finish-overview");
    if (finishBtn) finishBtn.addEventListener("click", showLanding);
  }

  /* ── View Switching ──────────────────────────────────────────────────── */

  function openChapter(id) {
    const ch = CHAPTERS.find((c) => c.id === id);
    if (!ch) return;
    activeChapterId = ch.id;
    activeLabTab = 0;
    state.lastChapter = ch.id;
    saveState();

    landingView.classList.add("hidden");
    workspaceView.classList.remove("hidden");
    renderSidebar();
    renderChapter(ch);
    updateProgressUI();
    window.scrollTo({ top: 0, behavior: "auto" });
    chapterMain.focus({ preventScroll: true });
  }

  function showLanding() {
    activeChapterId = null;
    closeSidebar();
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
    if (activeChapterId !== null) {
      openChapter(activeChapterId);
    } else {
      showLanding();
    }
  });

  renderLandingChapters();
  updateProgressUI();
})();
