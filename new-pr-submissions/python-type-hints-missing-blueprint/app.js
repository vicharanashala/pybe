/* The Missing Blueprint — A Python Type Hints Mystery
 * Standalone PyBe Intake Submission (local-only, zero external dependencies).
 *
 * VALIDATION DISCLOSURE:
 * This standalone app does NOT execute Python code or run a static type checker
 * (such as mypy or pyright). Exercises are validated using deterministic local
 * rule-based inspection of Python code structure after stripping comments.
 */

(function () {
  "use strict";

  const STORAGE_KEY = "pybe-missing-blueprint-v1";

  /* ── Helpers ─────────────────────────────────────────────────────────── */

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
      "finally", "raise", "pass", "break", "continue", "class", "is"
    ]);
    const types = new Set([
      "str", "int", "float", "bool", "list", "dict", "tuple", "set",
      "Optional", "Union", "Any", "Sequence", "Mapping", "TypeError"
    ]);
    const literals = new Set(["True", "False", "None"]);
    const tokenRe =
      /(#[^\n]*|"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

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
      } else if (tok.startsWith('"') || tok.startsWith("'")) {
        result += `<span class="tok-str">${escapeHtml(tok)}</span>`;
      } else if (/^\d/.test(tok)) {
        result += `<span class="tok-num">${escapeHtml(tok)}</span>`;
      } else if (keywords.has(tok)) {
        result += `<span class="tok-kw">${escapeHtml(tok)}</span>`;
      } else if (types.has(tok)) {
        result += `<span class="tok-type">${escapeHtml(tok)}</span>`;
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
        if (quote.length === 3 && code.slice(i, i + 3) === quote) {
          out += code.slice(i + 1, i + 3);
          i += 3;
          quote = null;
          continue;
        }
        if (quote.length === 1 && ch === quote) quote = null;
        i += 1;
      } else {
        if (ch === "#") {
          while (i < code.length && code[i] !== "\n") i += 1;
          continue;
        }
        if ((ch === '"' || ch === "'") && code.slice(i, i + 3) === ch.repeat(3)) {
          quote = ch.repeat(3);
          out += quote;
          i += 3;
          continue;
        }
        if (ch === '"' || ch === "'") quote = ch;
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
      if (pairs[ch]) stack.push(pairs[ch]);
      else if (closers.has(ch)) {
        if (stack.pop() !== ch) return false;
      }
    }
    return stack.length === 0 && quote === null;
  }

  /* ── Curriculum: Seven Progressive Chapters ──────────────────────────── */

  const CHAPTERS = [
    {
      id: 1,
      title: "The Unlabelled Blueprint",
      shortTopic: "Variable annotations & readability",
      narrative:
        "You arrive at Elena Vasquez's office after her sudden disappearance. On her drafting terminal sits the Civic Grid configuration file — every value is intact, but every label explaining what kind of data each variable holds has been stripped away.",
      evidenceLabel: "Blueprint Fragment #01 — Module Configuration",
      evidence:
`station_name = "North Relay"
sector_count = 12
load_ratio = 0.78
online = True`,
      explanationHtml: `
        <p><strong>Type hints</strong> (also called <em>type annotations</em>) attach expected data types to variables, function parameters, and return values. Introduced in PEP 484 (and extended in PEP 526 for variables), they make Python code easier to read, navigate, and check before bugs reach production.</p>
        <div class="concept-grid">
          <div class="concept-box">
            <h4>Basic Variable Syntax</h4>
            <p>Place a colon and type name right after the variable name: <code>name: str = "Elena"</code> or <code>age: int = 34</code>.</p>
          </div>
          <div class="concept-box">
            <h4>Why Teams Use Them</h4>
            <p>Editors give accurate autocomplete, reviewers understand intent immediately, and static type checkers can flag mismatches before you run the program.</p>
          </div>
        </div>
        <div class="callout">
          <strong>Annotation without assignment:</strong> You can also declare a variable's type before assigning it (<code>timeout: int</code>), though it only becomes readable at runtime once assigned.
        </div>
      `,
      compare: {
        title: "Before & After Comparison",
        tabs: [
          {
            label: "Unannotated",
            code:
`station_name = "North Relay"
sector_count = 12
load_ratio = 0.78
online = True`,
            caption: "Valid Python, but tools cannot tell whether sector_count is meant to stay an int or later hold text."
          },
          {
            label: "Annotated",
            code:
`station_name: str = "North Relay"
sector_count: int = 12
load_ratio: float = 0.78
online: bool = True`,
            caption: "Clear contract: text, whole number, decimal ratio, and boolean flag are documented directly in code."
          }
        ]
      },
      codeTitle: "blueprint_config.py",
      codeExample:
`# Basic Python variable annotations
architect: str = "Elena Vasquez"
blueprint_rev: int = 4
voltage_kv: float = 13.8
is_locked: bool = False

print(f"{architect} — rev {blueprint_rev} ({voltage_kv} kV)")`,
      exercise: {
        title: "Restore #1 — Annotate the Grid Variables",
        prompt:
          "Add accurate variable type annotations (<code>str</code>, <code>int</code>, <code>float</code>, <code>bool</code>) to all four configuration variables in the blueprint header.",
        requirements: [
          "Annotate <code>station_name</code> as <code>str</code>.",
          "Annotate <code>sector_count</code> as <code>int</code>.",
          "Annotate <code>load_ratio</code> as <code>float</code>.",
          "Annotate <code>online</code> as <code>bool</code>."
        ],
        starter:
`station_name = "North Relay"
sector_count = 12
load_ratio = 0.78
online = True`,
        hints: [
          "Put `: type_name` directly between the variable name and `=`.",
          "For example: `station_name: str = \"North Relay\"` and `load_ratio: float = 0.78`."
        ],
        solution:
`station_name: str = "North Relay"
sector_count: int = 12
load_ratio: float = 0.78
online: bool = True`,
        validate(raw) {
          const code = stripPythonComments(raw);
          const issues = [];
          if (!hasBalancedDelimiters(code)) {
            issues.push("Check that all quotes and brackets are balanced.");
          }
          if (!/\bstation_name\s*:\s*str\s*=/.test(code)) {
            issues.push("Annotate `station_name` with `: str` before `=`.");
          }
          if (!/\bsector_count\s*:\s*int\s*=/.test(code)) {
            issues.push("Annotate `sector_count` with `: int` before `=`.");
          }
          if (!/\bload_ratio\s*:\s*float\s*=/.test(code)) {
            issues.push("Annotate `load_ratio` with `: float` before `=`.");
          }
          if (!/\bonline\s*:\s*bool\s*=/.test(code)) {
            issues.push("Annotate `online` with `: bool` before `=`.");
          }
          if (issues.length) return { ok: false, summary: "Some variable annotations need adjustment:", issues };
          return {
            ok: true,
            summary: "Rule check passed! All four blueprint variables carry accurate type annotations.",
            issues: ["Checked by deterministic local rule inspection (not live Python execution)."]
          };
        }
      }
    },

    {
      id: 2,
      title: "Identify the Inputs",
      shortTopic: "Function parameter annotations",
      narrative:
        "Next, you uncover a maintenance scheduler function with three unlabelled parameters. Calling it with the wrong order of arguments could dispatch a crew for '3' hours as a string or treat a site name as a flag.",
      evidenceLabel: "Blueprint Fragment #02 — Unlabelled Function Signature",
      evidence:
`def schedule_inspection(site, hours, urgent=False):
    label = "URGENT" if urgent else "STANDARD"
    return f"[{label}] {site} ({hours}h)"`,
      explanationHtml: `
        <p><strong>Parameter annotations</strong> describe the expected type of every argument a function receives. When a parameter also has a default value, the annotation goes <em>before</em> the equals sign with spaces around <code>=</code>:</p>
        <ul>
          <li><code>site: str</code> — required string parameter.</li>
          <li><code>hours: int</code> — required integer parameter.</li>
          <li><code>urgent: bool = False</code> — optional boolean parameter defaulting to <code>False</code>.</li>
        </ul>
        <div class="callout">
          <strong>Spacing rule (PEP 8):</strong> Put no space before <code>:</code>, one space after <code>:</code>, and spaces around <code>=</code> when a default value accompanies an annotation: <code>retries: int = 3</code>.
        </div>
      `,
      compare: {
        title: "Before & After Signature",
        tabs: [
          {
            label: "Before",
            code: `def connect_node(host, port=5432, tls=True): ...`,
            caption: "Callers must read the body or guess whether port is an int or a str."
          },
          {
            label: "After",
            code: `def connect_node(host: str, port: int = 5432, tls: bool = True): ...`,
            caption: "Every input type and default is immediately obvious at the call site."
          }
        ]
      },
      codeTitle: "parameter_annotations.py",
      codeExample:
`def build_badge(owner: str, level: int, active: bool = True) -> str:
    state = "ACTIVE" if active else "REVOKED"
    return f"{owner} [L{level}] - {state}"

print(build_badge("Elena", 5))`,
      exercise: {
        title: "Restore #2 — Annotate the Scheduler Inputs",
        prompt:
          "Add parameter annotations to <code>schedule_inspection</code>: <code>site</code> as <code>str</code>, <code>hours</code> as <code>int</code>, and <code>urgent</code> as <code>bool = False</code>.",
        requirements: [
          "Keep the function name <code>schedule_inspection</code> and default value <code>False</code>.",
          "Annotate <code>site: str</code>, <code>hours: int</code>, and <code>urgent: bool = False</code>.",
          "Keep the function body intact."
        ],
        starter:
`def schedule_inspection(site, hours, urgent=False):
    label = "URGENT" if urgent else "STANDARD"
    return f"[{label}] {site} ({hours}h)"`,
        hints: [
          "When a parameter has a default value, write `param: type = default`.",
          "Signature: `def schedule_inspection(site: str, hours: int, urgent: bool = False):`"
        ],
        solution:
`def schedule_inspection(site: str, hours: int, urgent: bool = False):
    label = "URGENT" if urgent else "STANDARD"
    return f"[{label}] {site} ({hours}h)"`,
        validate(raw) {
          const code = stripPythonComments(raw);
          const issues = [];
          if (!hasBalancedDelimiters(code)) issues.push("Check that all parentheses and quotes are balanced.");
          const sigMatch = code.match(/def\s+schedule_inspection\s*\(([\s\S]*?)\)\s*(?:->\s*[^:]+)?\s*:/);
          if (!sigMatch) {
            issues.push("Keep the function definition `def schedule_inspection(...):`.");
            return { ok: false, summary: "Function signature not found.", issues };
          }
          const sig = sigMatch[1];
          if (!/\bsite\s*:\s*str\b/.test(sig)) issues.push("Annotate parameter `site` as `site: str`.");
          if (!/\bhours\s*:\s*int\b/.test(sig)) issues.push("Annotate parameter `hours` as `hours: int`.");
          if (!/\burgent\s*:\s*bool\s*=\s*False\b/.test(sig)) {
            issues.push("Annotate parameter `urgent` as `urgent: bool = False` (type before `=`).");
          }
          if (issues.length) return { ok: false, summary: "Check the parameter annotations:", issues };
          return {
            ok: true,
            summary: "Rule check passed! All three parameter annotations and the default value are accurate.",
            issues: ["Checked via local rule inspection (not live Python execution)."]
          };
        }
      }
    },

    {
      id: 3,
      title: "Predict the Output",
      shortTopic: "Return annotations (-> str, int, bool, None)",
      narrative:
        "Knowing the inputs is only half the contract. Three helper functions in the grid blueprint return different kinds of values — one builds a label, one checks a threshold, and one only prints an audit log with no return value.",
      evidenceLabel: "Blueprint Fragment #03 — Missing Return Types",
      evidence:
`def format_tag(code: str, index: int):
    return f"{code}-{index:02d}"

def is_overloaded(watts: int, limit: int):
    return watts > limit

def log_event(message: str):
    print(f"[GRID] {message}")`,
      explanationHtml: `
        <p><strong>Return type annotations</strong> appear after the closing parenthesis using an arrow <code>-&gt;</code> right before the colon:</p>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Annotation</th><th>Meaning</th><th>Typical Body</th></tr>
            </thead>
            <tbody>
              <tr><td><code>-&gt; str</code></td><td>Returns text</td><td><code>return f"..."</code></td></tr>
              <tr><td><code>-&gt; int</code></td><td>Returns a whole number</td><td><code>return total + 1</code></td></tr>
              <tr><td><code>-&gt; bool</code></td><td>Returns <code>True</code> or <code>False</code></td><td><code>return watts &gt; limit</code></td></tr>
              <tr><td><code>-&gt; None</code></td><td>Performs an action, returns nothing meaningful</td><td><code>print(...)</code> (no value returned)</td></tr>
            </tbody>
          </table>
        </div>
        <div class="callout">
          <strong>Remember <code>-&gt; None</code>:</strong> In Python, any function that falls off the end without returning a value implicitly returns <code>None</code>. Annotating it explicitly as <code>-&gt; None</code> signals that callers should not use its result.
        </div>
      `,
      compare: {
        title: "Value Return vs. Side-Effect Return",
        tabs: [
          {
            label: "Returns Value",
            code:
`def double_load(load: int) -> int:
    return load * 2`,
            caption: "Callers expect an int they can pass into further calculations."
          },
          {
            label: "Returns None",
            code:
`def alert_operator(message: str) -> None:
    print("ALERT:", message)`,
            caption: "The function produces a side effect (printing) and returns None."
          }
        ]
      },
      codeTitle: "return_annotations.py",
      codeExample:
`def format_tag(code: str, index: int) -> str:
    return f"{code}-{index:02d}"

def is_overloaded(watts: int, limit: int) -> bool:
    return watts > limit

def log_event(message: str) -> None:
    print(f"[GRID] {message}")`,
      exercise: {
        title: "Restore #3 — Add Return Type Annotations",
        prompt:
          "Add accurate return annotations (<code>-&gt; str</code>, <code>-&gt; bool</code>, and <code>-&gt; None</code>) to all three helper functions below.",
        requirements: [
          "Annotate <code>format_tag</code> to return <code>-&gt; str</code>.",
          "Annotate <code>is_overloaded</code> to return <code>-&gt; bool</code>.",
          "Annotate <code>log_event</code> to return <code>-&gt; None</code>."
        ],
        starter:
`def format_tag(code: str, index: int):
    return f"{code}-{index:02d}"

def is_overloaded(watts: int, limit: int):
    return watts > limit

def log_event(message: str):
    print(f"[GRID] {message}")`,
        hints: [
          "Place `-> ReturnType` between `)` and `:` on each `def` line.",
          "`log_event` only calls `print(...)` and returns no value, so use `-> None`."
        ],
        solution:
`def format_tag(code: str, index: int) -> str:
    return f"{code}-{index:02d}"

def is_overloaded(watts: int, limit: int) -> bool:
    return watts > limit

def log_event(message: str) -> None:
    print(f"[GRID] {message}")`,
        validate(raw) {
          const code = stripPythonComments(raw);
          const issues = [];
          if (!hasBalancedDelimiters(code)) issues.push("Check that parentheses and quotes are balanced.");
          if (!/def\s+format_tag\s*\([^)]*\)\s*->\s*str\s*:/.test(code)) {
            issues.push("Add `-> str` to `format_tag(...)`.");
          }
          if (!/def\s+is_overloaded\s*\([^)]*\)\s*->\s*bool\s*:/.test(code)) {
            issues.push("Add `-> bool` to `is_overloaded(...)`.");
          }
          if (!/def\s+log_event\s*\([^)]*\)\s*->\s*None\s*:/.test(code)) {
            issues.push("Add `-> None` to `log_event(...)`.");
          }
          if (issues.length) return { ok: false, summary: "Check the return annotations:", issues };
          return {
            ok: true,
            summary: "Rule check passed! All three return contracts are accurately annotated.",
            issues: ["Checked by local rule inspection (not live Python execution)."]
          };
        }
      }
    },

    {
      id: 4,
      title: "The Collection Registry",
      shortTopic: "list, dict, tuple, set & nested types",
      narrative:
        "Real grid telemetry rarely consists of single numbers. Elena's registry maps sensor names to lists of integer readings, checks unique alert tags, and stores fixed coordinate pairs.",
      evidenceLabel: "Blueprint Fragment #04 — Container Types",
      evidence:
`sectors: list[str] = ["North", "East"]
counts: list[int] = [14, 9, 22]
sensor_log: dict[str, list[int]] = {"A1": [120, 125], "B2": [98]}
origin: tuple[int, int] = (40, 74)
active_flags: set[str] = {"OK", "BACKUP"}`,
      explanationHtml: `
        <p>In Python 3.9+, built-in collection types accept square brackets directly to describe their contents:</p>
        <ul>
          <li><code>list[str]</code> / <code>list[int]</code> — a list whose items are all strings or integers.</li>
          <li><code>dict[str, int]</code> — a dictionary mapping string keys to integer values.</li>
          <li><code>set[str]</code> — a set of unique string items.</li>
          <li><code>tuple[str, int]</code> — a <strong>fixed-length</strong> 2-item tuple with a string followed by an int. (For variable-length tuples of one type, write <code>tuple[int, ...]</code>.)</li>
          <li><strong>Nested types:</strong> Combine them naturally, e.g. <code>dict[str, list[int]]</code>.</li>
        </ul>
      `,
      compare: {
        title: "Shallow vs. Parameterized Collections",
        tabs: [
          {
            label: "Too Vague",
            code: `def summarize(names: list, readings: dict) -> set: ...`,
            caption: "Readers still do not know what keys, values, or element types live inside each container."
          },
          {
            label: "Precise",
            code: `def summarize(names: list[str], readings: dict[str, list[int]]) -> set[str]: ...`,
            caption: "Every nesting level is explicit — no guessing needed."
          }
        ]
      },
      codeTitle: "collection_registry.py",
      codeExample:
`def locate_peak(readings: dict[str, list[int]]) -> tuple[str, int]:
    best_sensor = ""
    best_value = -1
    for sensor, values in readings.items():
        if values and max(values) > best_value:
            best_sensor = sensor
            best_value = max(values)
    return (best_sensor, best_value)`,
      exercise: {
        title: "Restore #4 — Annotate Nested Collections",
        prompt:
          "Annotate <code>summarize_sensors</code> so <code>names</code> is a list of strings, <code>readings</code> is a dict mapping string keys to lists of ints, and the return type is a set of strings.",
        requirements: [
          "Annotate <code>names: list[str]</code>.",
          "Annotate <code>readings: dict[str, list[int]]</code>.",
          "Annotate the return type as <code>-&gt; set[str]</code>."
        ],
        starter:
`def summarize_sensors(names, readings):
    return {name for name in names if name in readings}`,
        hints: [
          "Use lowercase built-in generics (`list[...]`, `dict[...]`, `set[...]`).",
          "Signature: `def summarize_sensors(names: list[str], readings: dict[str, list[int]]) -> set[str]:`"
        ],
        solution:
`def summarize_sensors(names: list[str], readings: dict[str, list[int]]) -> set[str]:
    return {name for name in names if name in readings}`,
        validate(raw) {
          const code = stripPythonComments(raw);
          const issues = [];
          if (!hasBalancedDelimiters(code)) issues.push("Check that brackets and parentheses are balanced.");
          const sigMatch = code.match(/def\s+summarize_sensors\s*\(([\s\S]*?)\)\s*(->\s*[^:]+)?\s*:/);
          if (!sigMatch) {
            issues.push("Keep the function definition `def summarize_sensors(...):`.");
            return { ok: false, summary: "Function signature missing.", issues };
          }
          const params = sigMatch[1];
          const ret = sigMatch[2] || "";
          if (!/\bnames\s*:\s*list\s*\[\s*str\s*\]/.test(params)) {
            issues.push("Annotate `names` as `list[str]`.");
          }
          if (!/\breadings\s*:\s*dict\s*\[\s*str\s*,\s*list\s*\[\s*int\s*\]\s*\]/.test(params)) {
            issues.push("Annotate `readings` as `dict[str, list[int]]`.");
          }
          if (!/->\s*set\s*\[\s*str\s*\]/.test(ret)) {
            issues.push("Annotate the return type as `-> set[str]`.");
          }
          if (issues.length) return { ok: false, summary: "Check your collection annotations:", issues };
          return {
            ok: true,
            summary: "Rule check passed! Nested collection annotations are exact.",
            issues: ["Checked via local rule inspection (not live Python execution)."]
          };
        }
      }
    },

    {
      id: 5,
      title: "Conflicting Evidence",
      shortTopic: "Union types (|) & Optional (| None)",
      narrative:
        "Two recovered blueprint modules disagree on how IDs are stored: older sectors use integers (104), while newer sectors use strings ('SEC-104'). Worse, lookups sometimes return nothing at all (None).",
      evidenceLabel: "Blueprint Fragment #05 — Multiple Possible Types",
      evidence:
`# Python 3.10+ modern union syntax:
record_id: int | str = "SEC-104"
note: str | None = None

# Equivalent legacy typing syntax (Python 3.9 and earlier):
from typing import Optional, Union
record_id: Union[int, str] = "SEC-104"
note: Optional[str] = None`,
      explanationHtml: `
        <p>When a value may legitimately belong to more than one type, use a <strong>union type</strong>:</p>
        <ul>
          <li><code>str | int</code> means the value can be a <code>str</code> <em>or</em> an <code>int</code>.</li>
          <li><code>str | None</code> means the value is either a <code>str</code> or <code>None</code> (commonly called an <em>optional</em> value).</li>
          <li><strong>Legacy <code>typing</code> equivalents:</strong> <code>Union[str, int]</code> equals <code>str | int</code>, and <code>Optional[str]</code> is shorthand for <code>Union[str, None]</code> (or <code>str | None</code>).</li>
        </ul>
        <div class="callout">
          <strong>Important distinction:</strong> <code>Optional[str]</code> does <em>not</em> mean "the parameter can be omitted when calling the function" — it means "the value may be <code>None</code>." To make a parameter omittable, also give it a default like <code>= None</code>.
        </div>
      `,
      compare: {
        title: "Modern (3.10+) vs. typing Module",
        tabs: [
          {
            label: "Python 3.10+ (|)",
            code:
`def lookup(key: int | str) -> str | None:
    ...`,
            caption: "Built-in union syntax — no extra import required."
          },
          {
            label: "Legacy typing",
            code:
`from typing import Optional, Union

def lookup(key: Union[int, str]) -> Optional[str]:
    ...`,
            caption: "Equivalent form used in codebases supporting Python 3.9 or earlier."
          }
        ]
      },
      codeTitle: "unions_and_optional.py",
      codeExample:
`def find_blueprint_note(record_id: int | str, notes: dict[str, str]) -> str | None:
    key = str(record_id)
    return notes.get(key)

sample = {"104": "Verify transformer seal"}
print(find_blueprint_note(104, sample))    # Verify transformer seal
print(find_blueprint_note("999", sample))  # None`,
      exercise: {
        title: "Restore #5 — Annotate Union & Optional Types",
        prompt:
          "Annotate <code>find_blueprint_note</code> so <code>record_id</code> accepts either <code>int</code> or <code>str</code>, <code>notes</code> is <code>dict[str, str]</code>, and the return type allows <code>str</code> or <code>None</code>.",
        requirements: [
          "Annotate <code>record_id</code> as <code>int | str</code> (or <code>str | int</code> / <code>Union[int, str]</code>).",
          "Annotate <code>notes</code> as <code>dict[str, str]</code>.",
          "Annotate the return type as <code>-&gt; str | None</code> (or <code>-&gt; Optional[str]</code>)."
        ],
        starter:
`def find_blueprint_note(record_id, notes):
    return notes.get(str(record_id))`,
        hints: [
          "Use the pipe operator `|` for unions in Python 3.10+: `int | str` and `str | None`.",
          "Signature: `def find_blueprint_note(record_id: int | str, notes: dict[str, str]) -> str | None:`"
        ],
        solution:
`def find_blueprint_note(record_id: int | str, notes: dict[str, str]) -> str | None:
    return notes.get(str(record_id))`,
        validate(raw) {
          const code = stripPythonComments(raw);
          const issues = [];
          if (!hasBalancedDelimiters(code)) issues.push("Check that brackets and parentheses are balanced.");
          const sigMatch = code.match(/def\s+find_blueprint_note\s*\(([\s\S]*?)\)\s*(->\s*[^:]+)?\s*:/);
          if (!sigMatch) {
            issues.push("Keep the function definition `def find_blueprint_note(...):`.");
            return { ok: false, summary: "Function signature missing.", issues };
          }
          const params = sigMatch[1];
          const ret = sigMatch[2] || "";
          const idOk =
            /\brecord_id\s*:\s*(?:int\s*\|\s*str|str\s*\|\s*int|Union\s*\[\s*(?:int\s*,\s*str|str\s*,\s*int)\s*\])/.test(params);
          if (!idOk) {
            issues.push("Annotate `record_id` as `int | str` (or `Union[int, str]`).");
          }
          if (!/\bnotes\s*:\s*dict\s*\[\s*str\s*,\s*str\s*\]/.test(params)) {
            issues.push("Annotate `notes` as `dict[str, str]`.");
          }
          const retOk =
            /->\s*(?:str\s*\|\s*None|None\s*\|\s*str|Optional\s*\[\s*str\s*\])/.test(ret);
          if (!retOk) {
            issues.push("Annotate the return type as `-> str | None` (or `-> Optional[str]`).");
          }
          if (issues.length) return { ok: false, summary: "Check your union and optional types:", issues };
          return {
            ok: true,
            summary: "Rule check passed! Union and optional contracts are properly expressed.",
            issues: ["Checked via local rule inspection (not live Python execution)."]
          };
        }
      }
    },

    {
      id: 6,
      title: "The False Safety Signal",
      shortTopic: "Runtime behavior vs. static checking",
      narrative:
        "A technician adds `watts: int` to `compute_surge()` and assumes Python will now reject text like `'200'`. At 03:00, the service runs `'200' * 2` and outputs `'200200'` instead of crashing — a classic false sense of safety!",
      evidenceLabel: "Blueprint Fragment #06 — Annotations Do Not Stop Bad Data",
      evidence:
`def compute_surge(watts: int) -> int:
    return watts * 2

compute_surge("200")
# Python DOES NOT raise TypeError! It returns "200200"!`,
      explanationHtml: `
        <p><strong>Crucial Python fact:</strong> Type hints are <strong>not enforced at runtime</strong>. Python stores them in metadata (<code>__annotations__</code>) and runs the function body anyway.</p>
        <div class="concept-grid">
          <div class="concept-box">
            <h4>Static Type Checkers</h4>
            <p>Tools like <code>mypy</code> or <code>pyright</code> inspect your code <em>before</em> running it and flag <code>compute_surge("200")</code> as an error.</p>
          </div>
          <div class="concept-box">
            <h4>Runtime Validation</h4>
            <p>For untrusted external inputs (user forms, APIs, files), add explicit checks such as <code>if not isinstance(watts, int): raise TypeError(...)</code>.</p>
          </div>
        </div>
        <div class="callout">
          <strong>Common mistake:</strong> Writing <code>if isinstance(x, int)</code> forgets that in Python <code>bool</code> is a subclass of <code>int</code> (<code>isinstance(True, int)</code> is <code>True</code>). Guarding against <code>bool</code> prevents subtle bugs!
        </div>
      `,
      compare: {
        title: "Annotation Only vs. Runtime Guard",
        tabs: [
          {
            label: "Annotation Only",
            code:
`def compute_surge(watts: int) -> int:
    return watts * 2  # "200" -> "200200"`,
            caption: "Catches bugs in mypy/pyright, NOT when bad data arrives at runtime."
          },
          {
            label: "With Runtime Check",
            code:
`def compute_surge(watts: int) -> int:
    if isinstance(watts, bool) or not isinstance(watts, int):
        raise TypeError("watts must be an int")
    return watts * 2`,
            caption: "Both static tools AND runtime execution now protect against invalid input."
          }
        ]
      },
      codeTitle: "runtime_vs_static.py",
      codeExample:
`def compute_surge(watts: int) -> int:
    if isinstance(watts, bool) or not isinstance(watts, int):
        raise TypeError("Expected an integer for watts")
    return watts * 2

print(compute_surge.__annotations__)
# {'watts': <class 'int'>, 'return': <class 'int'>}`,
      exercise: {
        title: "Restore #6 — Add a Runtime Validation Guard",
        prompt:
          "Keep the type annotations on <code>compute_surge(watts: int) -&gt; int</code> and add an explicit runtime <code>isinstance</code> check that raises <code>TypeError</code> when <code>watts</code> is not an <code>int</code> (bonus: also reject <code>bool</code>).",
        requirements: [
          "Keep <code>def compute_surge(watts: int) -&gt; int:</code>.",
          "Check <code>isinstance(watts, int)</code> (or <code>not isinstance(watts, int)</code>).",
          "Raise <code>TypeError</code> when the runtime check fails.",
          "Return <code>watts * 2</code> for valid integers."
        ],
        starter:
`def compute_surge(watts: int) -> int:
    # Add a runtime guard using isinstance() and raise TypeError
    return watts * 2`,
        hints: [
          "Annotations alone do not raise errors at runtime — use `if not isinstance(watts, int):`.",
          "Raise `TypeError(\"watts must be an int\")` inside the `if` block."
        ],
        solution:
`def compute_surge(watts: int) -> int:
    if isinstance(watts, bool) or not isinstance(watts, int):
        raise TypeError("watts must be an int")
    return watts * 2`,
        validate(raw) {
          const code = stripPythonComments(raw);
          const issues = [];
          if (!hasBalancedDelimiters(code)) issues.push("Check that parentheses and quotes are balanced.");
          if (!/def\s+compute_surge\s*\(\s*watts\s*:\s*int\s*\)\s*->\s*int\s*:/.test(code)) {
            issues.push("Preserve the signature `def compute_surge(watts: int) -> int:`.");
          }
          if (!/\bisinstance\s*\(\s*watts\s*,\s*int\s*\)/.test(code)) {
            issues.push("Use `isinstance(watts, int)` to check the value at runtime.");
          }
          if (!/\braise\s+TypeError\b/.test(code)) {
            issues.push("Raise `TypeError` when `watts` fails the check.");
          }
          if (!/\breturn\s+watts\s*\*\s*2\b/.test(code)) {
            issues.push("Return `watts * 2` for valid integers.");
          }
          if (issues.length) return { ok: false, summary: "Check your runtime guard:", issues };
          const bonus = /\bisinstance\s*\(\s*watts\s*,\s*bool\s*\)/.test(code)
            ? "Nice catch rejecting `bool` (since `bool` subclasses `int` in Python)!"
            : "Tip: in Python, `isinstance(True, int)` is True — consider also rejecting `bool`.";
          return {
            ok: true,
            summary: "Rule check passed! Both static annotations and runtime validation are in place.",
            issues: [bonus]
          };
        }
      }
    },

    {
      id: 7,
      title: "Restore the Blueprint",
      shortTopic: "Capstone: repair 3 damaged functions",
      narrative:
        "You have reached the final chamber of Elena's blueprint. Three core functions sit damaged side by side: one has wrong return types, one lacks collection annotations, and one misses a union/optional contract. Repair all three to restore the Civic Grid specification.",
      evidenceLabel: "Final Blueprint Spec — Three Damaged Contracts",
      evidence:
`1) parse_port(raw)            -> accepts int | str, returns int
2) index_alerts(codes)        -> accepts list[str], returns dict[str, int]
3) find_owner(grid, node_id)  -> accepts dict[str, str] and str, returns str | None`,
      explanationHtml: `
        <p>Apply every skill from Chapters 1–6 in one clean module:</p>
        <ol>
          <li><strong>Union inputs</strong> (<code>int | str</code>) for <code>parse_port</code>.</li>
          <li><strong>Typed collections</strong> (<code>list[str]</code> and <code>dict[str, int]</code>) for <code>index_alerts</code>.</li>
          <li><strong>Optional return</strong> (<code>str | None</code>) for <code>find_owner</code>.</li>
        </ol>
      `,
      compare: {
        title: "Checklist Summary",
        tabs: [
          {
            label: "Function 1",
            code: `def parse_port(raw: int | str) -> int: ...`,
            caption: "Accepts either an integer or string port representation and returns an int."
          },
          {
            label: "Function 2",
            code: `def index_alerts(codes: list[str]) -> dict[str, int]: ...`,
            caption: "Counts occurrences of each alert code from a list of strings."
          },
          {
            label: "Function 3",
            code: `def find_owner(grid: dict[str, str], node_id: str) -> str | None: ...`,
            caption: "Returns the owner name if node_id is present, otherwise None."
          }
        ]
      },
      codeTitle: "blueprint_checklist.py",
      codeExample:
`# Target pattern: every parameter and return value explicitly typed
def parse_port(raw: int | str) -> int:
    return int(raw)`,
      exercise: {
        title: "Final Challenge — Repair All Three Signatures",
        prompt:
          "Fix the type annotations for <code>parse_port</code>, <code>index_alerts</code>, and <code>find_owner</code> below so every contract matches the blueprint specification.",
        requirements: [
          "<code>parse_port(raw: int | str) -&gt; int</code> (fixes incorrect <code>-&gt; None</code>).",
          "<code>index_alerts(codes: list[str]) -&gt; dict[str, int]</code>.",
          "<code>find_owner(grid: dict[str, str], node_id: str) -&gt; str | None</code> (or <code>Optional[str]</code>)."
        ],
        starter:
`def parse_port(raw) -> None:
    return int(raw)

def index_alerts(codes: list) -> dict:
    counts: dict[str, int] = {}
    for code in codes:
        counts[code] = counts.get(code, 0) + 1
    return counts

def find_owner(grid, node_id) -> str:
    return grid.get(node_id)`,
        hints: [
          "Notice the two subtle bugs in the starter: `parse_port` wrongly says `-> None`, and `find_owner` wrongly promises `-> str` even though `.get()` can return `None`.",
          "Use `int | str`, `list[str]`, `dict[str, int]`, `dict[str, str]`, and `str | None`."
        ],
        solution:
`def parse_port(raw: int | str) -> int:
    return int(raw)

def index_alerts(codes: list[str]) -> dict[str, int]:
    counts: dict[str, int] = {}
    for code in codes:
        counts[code] = counts.get(code, 0) + 1
    return counts

def find_owner(grid: dict[str, str], node_id: str) -> str | None:
    return grid.get(node_id)`,
        validate(raw) {
          const code = stripPythonComments(raw);
          const issues = [];
          if (!hasBalancedDelimiters(code)) issues.push("Check that parentheses, brackets, and quotes are balanced.");

          const fn1 = /def\s+parse_port\s*\(\s*raw\s*:\s*(?:int\s*\|\s*str|str\s*\|\s*int|Union\s*\[\s*(?:int\s*,\s*str|str\s*,\s*int)\s*\])\s*\)\s*->\s*int\s*:/;
          if (!fn1.test(code)) {
            issues.push("Fix `parse_port`: use `raw: int | str` and return `-> int` (not `-> None`).");
          }
          const fn2 = /def\s+index_alerts\s*\(\s*codes\s*:\s*list\s*\[\s*str\s*\]\s*\)\s*->\s*dict\s*\[\s*str\s*,\s*int\s*\]\s*:/;
          if (!fn2.test(code)) {
            issues.push("Fix `index_alerts`: use `codes: list[str]` and return `-> dict[str, int]`.");
          }
          const fn3 = /def\s+find_owner\s*\(\s*grid\s*:\s*dict\s*\[\s*str\s*,\s*str\s*\]\s*,\s*node_id\s*:\s*str\s*\)\s*->\s*(?:str\s*\|\s*None|None\s*\|\s*str|Optional\s*\[\s*str\s*\])\s*:/;
          if (!fn3.test(code)) {
            issues.push("Fix `find_owner`: use `grid: dict[str, str]`, `node_id: str`, and return `-> str | None`.");
          }
          if (issues.length) return { ok: false, summary: "Blueprint restoration incomplete:", issues };
          return {
            ok: true,
            summary: "Blueprint Restored! All three Civic Grid contracts pass local rule inspection.",
            issues: [
              "Note: Checked with deterministic local rules, not live Python or mypy."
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
      /* ignore storage errors */
    }
  }

  let state = loadState();
  let activeChapterId = null;
  let activeTab = 0;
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
            <span class="status-pill ${done ? "done" : ""}">${done ? "Restored" : "Open"}</span>
          </div>
          <h3>${escapeHtml(ch.title)}</h3>
          <p class="chapter-card-topic">${escapeHtml(ch.shortTopic)}</p>
          <span class="chapter-card-cta">${done ? "Revisit chapter" : "Inspect chapter"} &rarr;</span>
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
    activeTab = 0;
    hintLevel = 0;
    const done = state.completed.includes(ch.id);
    const draft = Object.prototype.hasOwnProperty.call(state.drafts, ch.id)
      ? state.drafts[ch.id]
      : ch.exercise.starter;

    const compareHtml = ch.compare
      ? `
        <section class="panel lab-panel">
          <div class="panel-label"><span>${escapeHtml(ch.compare.title)}</span></div>
          <div class="tab-row" role="tablist">
            ${ch.compare.tabs
              .map(
                (t, idx) => `
              <button type="button" role="tab" aria-selected="${idx === 0}" class="tab-btn ${idx === 0 ? "active" : ""}" data-compare-tab="${idx}">
                ${escapeHtml(t.label)}
              </button>`
              )
              .join("")}
          </div>
          <div class="code-block">
            <pre class="code-pre"><code id="compare-code">${highlightPython(ch.compare.tabs[0].code)}</code></pre>
          </div>
          <p id="compare-caption" class="lab-caption">${escapeHtml(ch.compare.tabs[0].caption)}</p>
        </section>
      `
      : "";

    const prevBtn =
      ch.id > 1
        ? `<button type="button" class="btn btn-secondary" id="btn-prev-chapter">&larr; Chapter ${ch.id - 1}</button>`
        : `<button type="button" class="btn btn-ghost" id="btn-prev-overview">&larr; Blueprint Overview</button>`;
    const nextBtn =
      ch.id < CHAPTERS.length
        ? `<button type="button" class="btn btn-primary" id="btn-next-chapter">Chapter ${ch.id + 1} &rarr;</button>`
        : `<button type="button" class="btn btn-secondary" id="btn-finish-overview">Return to Overview</button>`;

    const allDoneBanner =
      ch.id === CHAPTERS.length && state.completed.length === CHAPTERS.length
        ? `
          <section class="completion-summary">
            <h3>Blueprint Restored — All 7 Chapters Complete</h3>
            <p>You restored every layer of Elena&rsquo;s Civic Grid specification: variable annotations, parameter inputs, return contracts, nested collections, union/optional types, and runtime vs. static safety checks.</p>
          </section>
        `
        : "";

    chapterContent.innerHTML = `
      <header class="chapter-header">
        <div class="chapter-meta-row">
          <span class="chapter-kicker">Chapter ${ch.id} of ${CHAPTERS.length}</span>
          <span class="status-pill ${done ? "done" : ""}" id="chapter-status-pill">${done ? "Restored" : "In Progress"}</span>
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
        <pre class="evidence-pre"><code>${highlightPython(ch.evidence)}</code></pre>
      </section>

      <section class="panel">
        <div class="panel-label"><span>Concept Breakdown</span></div>
        ${ch.explanationHtml}
      </section>

      ${compareHtml}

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

      <section class="panel exercise-panel">
        <div class="panel-label">
          <span>${escapeHtml(ch.exercise.title)}</span>
          <span class="validation-badge">Local Rule Check (Not Live Python)</span>
        </div>
        <p>${ch.exercise.prompt}</p>
        <ul class="requirements-list">
          ${ch.exercise.requirements.map((r) => `<li>${r}</li>`).join("")}
        </ul>
        <div class="editor-shell">
          <div class="editor-toolbar">
            <span>blueprint_ch${ch.id}.py</span>
            <button type="button" class="btn btn-ghost btn-sm" id="btn-reset-starter">Reset Starter</button>
          </div>
          <textarea id="exercise-input" class="code-input" spellcheck="false" aria-label="Python type annotation code editor">${escapeHtml(draft)}</textarea>
        </div>
        <div class="exercise-actions">
          <button type="button" class="btn btn-primary" id="btn-check-answer">Check Blueprint</button>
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

    // Comparison tabs
    if (ch.compare) {
      chapterContent.querySelectorAll("[data-compare-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeTab = Number(btn.getAttribute("data-compare-tab"));
          chapterContent.querySelectorAll("[data-compare-tab]").forEach((b, i) => {
            b.classList.toggle("active", i === activeTab);
            b.setAttribute("aria-selected", String(i === activeTab));
          });
          document.getElementById("compare-code").innerHTML = highlightPython(ch.compare.tabs[activeTab].code);
          document.getElementById("compare-caption").textContent = ch.compare.tabs[activeTab].caption;
        });
      });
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
        input.setRangeText("    ", input.selectionStart, input.selectionEnd, "end");
        state.drafts[ch.id] = input.value;
        saveState();
      } else if (event.key === "Enter") {
        event.preventDefault();
        const start = input.selectionStart;
        const lineStart = input.value.lastIndexOf("\n", start - 1) + 1;
        const line = input.value.slice(lineStart, start);
        const indent = line.match(/^\s*/)?.[0] || "";
        const extra = line.trimEnd().endsWith(":") ? "    " : "";
        input.setRangeText(`\n${indent}${extra}`, start, input.selectionEnd, "end");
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

    // Check answer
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
          pill.textContent = "Restored";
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

  /* ── View Switching ──────────────────────────────────────────────────── */

  function openChapter(id) {
    const ch = CHAPTERS.find((c) => c.id === id);
    if (!ch) return;
    activeChapterId = ch.id;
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
    if (activeChapterId !== null) openChapter(activeChapterId);
    else showLanding();
  });

  renderLandingChapters();
  updateProgressUI();
})();
