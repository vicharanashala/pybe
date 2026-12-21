// =========================================================
// PyBe: The Birthday Pizza Party (Enhanced Animated Edition)
// =========================================================

const FRIENDS = [
  { id: 0, name: "Riya", pizza: "Cheese", emoji: "🧀", coming: true },
  { id: 1, name: "Kabir", pizza: "Corn", emoji: "🌽", coming: true },
  {
    id: 2,
    name: "Aman",
    pizza: "Cheese",
    emoji: "🤒",
    coming: false,
    note: "Sick!",
  },
  { id: 3, name: "Sneha", pizza: "Cheese", emoji: "🧀", coming: true },
  { id: 4, name: "Dev", pizza: "Paneer", emoji: "🌶️", coming: true },
];

const COMING_FRIENDS = FRIENDS.filter((f) => f.coming);

function getPartyGuests() {
  return [
    { name: state.userName, confirmed: true },
    { name: "Dev", confirmed: false },
    { name: "Riya", confirmed: true },
    { name: "Arun", confirmed: true },
  ];
}

function buildList2Body() {
  const guests = getPartyGuests();
  const activeIdx = state.listGuestIdx;
  const activeGuest = activeIdx >= 0 ? guests[activeIdx] : null;
  return `
    <div class="anim-card list2-code-card">
      <h4>🐍 Python Data: List of Dictionaries</h4>
      <div class="code-snippet guest-code list2-code">guests = [
${guests.map((g, i) => {
  const comma = i < guests.length - 1 ? "," : "";
  const hl = activeIdx === i ? "guest-code-line active" : "guest-code-line";
  return `  <span class="${hl}">{"name": "${g.name}", "confirmed": ${g.confirmed ? "True" : "False"}}${comma}</span>`;
}).join("\n")}
]</div>
    </div>
    <div class="list2-guests-wrap">
      <div class="guest-cards-heading">Coming to the Party</div>
      <div class="slices-4grid">
        ${guests.map((g, i) => {
          const selected = activeIdx === i;
          return `
            <div class="slice-tile list2-guest-tile ${selected ? "selected" : ""}" onclick="inspectPartyGuest(${i})">
              <div class="tile-name">${g.name}</div>
              <div class="tile-sub ${g.confirmed ? "status-true" : "status-false"}">${g.confirmed ? "✓ True" : "✗ False"}</div>
            </div>`;
        }).join("")}
      </div>
    </div>
    <div class="status-note ${activeGuest ? "good" : ""}">
      ${
        activeGuest
          ? `Dictionary #${activeIdx + 1}: name = "${activeGuest.name}", confirmed = ${activeGuest.confirmed ? "True" : "False"}`
          : "👆 Tap any guest card to inspect its dictionary."
      }
    </div>
  `;
}

const LIST4_STEP_SNIPPETS = {
  1: `confirmed_guests = []`,
  2: `confirmed_guests = []

for guest in guests:
    if guest["confirmed"]:`,
  3: `confirmed_guests = []

for guest in guests:
    if guest["confirmed"]:
        confirmed_guests.append(guest)

print(confirmed_guests)`,
};

const LIST5_DEFAULT_CODE = `confirmed_guests = [
    guest for guest in guests if guest["confirmed"]
]`;

const LIST6_DEFAULT_CODE = `confirmed_guests = [guest for guest in guests if guest["confirmed"]]
print(confirmed_guests)`;

function formatPyVal(v) {
  if (v === true) return "True";
  if (v === false) return "False";
  if (v === null || v === undefined) return "None";
  if (typeof v === "string") return `"${v}"`;
  if (Array.isArray(v)) {
    if (v.length > 0 && typeof v[0] === "object" && v[0] !== null) {
      return `[\n${v.map((item) => `  ${formatPyVal(item)}`).join(",\n")}\n]`;
    }
    return `[${v.map(formatPyVal).join(", ")}]`;
  }
  if (typeof v === "object") {
    const entries = Object.entries(v).map(
      ([k, val]) => `"${k}": ${formatPyVal(val)}`,
    );
    return `{${entries.join(", ")}}`;
  }
  return String(v);
}

function evalGuestExpr(expr, itemName, itemObj) {
  const e = expr.trim();
  if (e === itemName) return itemObj;
  const strMethod = e.match(
    new RegExp(`^${itemName}\\[["'](\\w+)["']\\]\\.(upper|lower|title)\\(\\)$`),
  );
  if (strMethod) {
    const val = String(itemObj[strMethod[1]] ?? "");
    if (strMethod[2] === "upper") return val.toUpperCase();
    if (strMethod[2] === "lower") return val.toLowerCase();
    return val.replace(/\b\w/g, (c) => c.toUpperCase());
  }
  const prop = e.match(new RegExp(`^${itemName}\\[["'](\\w+)["']\\]$`));
  if (prop && prop[1] in itemObj) return itemObj[prop[1]];
  if (/^["'].*["']$/.test(e)) return e.slice(1, -1);
  throw new Error(`Unsupported expression: ${e}`);
}

function evalGuestCond(cond, itemName, itemObj) {
  const c = cond.trim();
  if (!c) return true;
  if (c.startsWith("not ")) {
    return !evalGuestCond(c.slice(4), itemName, itemObj);
  }
  const eqMatch = c.match(/^(.+?)\s*(==|!=)\s*(True|False|["'][^"']*["'])$/);
  if (eqMatch) {
    const lhs = evalGuestExpr(eqMatch[1], itemName, itemObj);
    const rhsRaw = eqMatch[3];
    const rhs =
      rhsRaw === "True"
        ? true
        : rhsRaw === "False"
          ? false
          : rhsRaw.slice(1, -1);
    return eqMatch[2] === "==" ? lhs === rhs : lhs !== rhs;
  }
  return Boolean(evalGuestExpr(c, itemName, itemObj));
}

function runPartyPython(source) {
  const lines = source
    .split(/\r?\n/)
    .map((l) => l.replace(/#.*$/, "").trimEnd())
    .filter((l) => l.trim().length > 0);
  if (!lines.length) return { ok: false, text: "SyntaxError: empty code" };

  const env = { guests: getPartyGuests() };
  const prints = [];

  try {
    // Join multi-line bracketed comprehension if present
    const joined = lines.join("\n");
    const compMatch = joined.match(
      /^(\w+)\s*=\s*\[\s*([\s\S]+?)\s+for\s+(\w+)\s+in\s+(\w+)(?:\s+if\s+([\s\S]+))?\s*\]$/m,
    );

    if (compMatch) {
      const [, targetVar, expr, itemVar, iterVar, cond] = compMatch;
      const srcList = env[iterVar];
      if (!Array.isArray(srcList)) {
        throw new Error(`NameError: name '${iterVar}' is not defined`);
      }
      const result = [];
      for (const item of srcList) {
        if (!cond || evalGuestCond(cond, itemVar, item)) {
          result.push(evalGuestExpr(expr, itemVar, item));
        }
      }
      env[targetVar] = result;
      const printLine = lines.find((l) => /^print\((.+)\)$/.test(l.trim()));
      if (printLine) {
        const arg = printLine.trim().match(/^print\((.+)\)$/)[1].trim();
        if (!(arg in env)) throw new Error(`NameError: name '${arg}' is not defined`);
        prints.push(formatPyVal(env[arg]));
      } else {
        prints.push(formatPyVal(result));
      }
      return { ok: true, text: prints.join("\n") };
    }

    // Traditional loop execution
    let i = 0;
    while (i < lines.length) {
      const line = lines[i].trim();
      const emptyInit = line.match(/^(\w+)\s*=\s*\[\s*\]$/);
      if (emptyInit) {
        env[emptyInit[1]] = [];
        i++;
        continue;
      }
      const forMatch = line.match(/^for\s+(\w+)\s+in\s+(\w+)\s*:$/);
      if (forMatch) {
        const [, itemVar, iterVar] = forMatch;
        const srcList = env[iterVar];
        if (!Array.isArray(srcList)) {
          throw new Error(`NameError: name '${iterVar}' is not defined`);
        }
        const bodyLines = [];
        i++;
        while (i < lines.length && /^\s+/.test(lines[i])) {
          bodyLines.push(lines[i].trim());
          i++;
        }
        if (bodyLines.length === 0) {
          throw new Error("IndentationError: expected an indented block");
        }
        let cond = null;
        let appendLine = bodyLines[0];
        if (bodyLines[0].startsWith("if ") && bodyLines[0].endsWith(":")) {
          cond = bodyLines[0].slice(3, -1).trim();
          if (bodyLines.length < 2) {
            throw new Error("IndentationError: expected an indented block");
          }
          appendLine = bodyLines[1];
        }
        const appMatch = appendLine.match(/^(\w+)\.append\((.+)\)$/);
        if (!appMatch) {
          throw new Error(`SyntaxError: invalid loop body '${appendLine}'`);
        }
        const [, targetVar, expr] = appMatch;
        if (!Array.isArray(env[targetVar])) {
          throw new Error(`NameError: name '${targetVar}' is not defined`);
        }
        for (const item of srcList) {
          if (!cond || evalGuestCond(cond, itemVar, item)) {
            env[targetVar].push(evalGuestExpr(expr, itemVar, item));
          }
        }
        continue;
      }
      const printMatch = line.match(/^print\((.+)\)$/);
      if (printMatch) {
        const arg = printMatch[1].trim();
        if (!(arg in env)) {
          throw new Error(`NameError: name '${arg}' is not defined`);
        }
        prints.push(formatPyVal(env[arg]));
        i++;
        continue;
      }
      throw new Error(`SyntaxError: cannot parse '${line}'`);
    }

    return {
      ok: true,
      text: prints.length ? prints.join("\n") : "(Finished with no output)",
    };
  } catch (err) {
    return { ok: false, text: err.message || "Error running code" };
  }
}

function buildCodeEditor(stageNum, rows = 5) {
  const code = state.listCodeDrafts[stageNum] ?? "";
  const out = state.listRunOutputs[stageNum];
  return `
    <div class="code-editor-box">
      <div class="code-editor-bar">
        <span class="editor-filename">main.py</span>
        <button class="run-btn" type="button" onclick="runListCode(${stageNum})">▶ Run</button>
      </div>
      <textarea class="py-editor" rows="${rows}" spellcheck="false" oninput="updateListCode(${stageNum}, this.value)">${code}</textarea>
      <div class="terminal-out ${out ? (out.ok ? "ok" : "err") : ""}">${out ? out.text : `<span class="terminal-placeholder">Click ▶ Run to see output...</span>`}</div>
    </div>
  `;
}

function buildList4Body() {
  const step = state.list4RevealStep;
  const btnLabel =
    step < 3 ? `Reveal Step ${step + 1} of 3 →` : "✓ All 3 Steps Revealed";
  return `
    <div class="step-pills-row">
      <span class="step-chip ${step >= 1 ? "active" : ""}">1. Empty list</span>
      <span class="step-chip ${step >= 2 ? "active" : ""}">2. Loop &amp; check</span>
      <span class="step-chip ${step >= 3 ? "active" : ""}">3. Append &amp; print</span>
      <button class="step-reveal-btn" type="button" ${step >= 3 ? "disabled" : ""} onclick="revealList4Next()">${btnLabel}</button>
    </div>
    ${buildCodeEditor(4, 7)}
  `;
}

function buildList5Body() {
  const revealed = state.list5SimplifiedRevealed;
  return `
    <div class="prereq-card">
      <div class="prereq-label">Prerequisite Reminder (Traditional Loop)</div>
      <pre class="prereq-code list5-prereq-code">confirmed_guests = []
for guest in guests:
    if guest["confirmed"]:
        confirmed_guests.append(guest)</pre>
    </div>
    <div class="anim-card glow list5-comp-card">
      <h4>⚡ List Comprehension</h4>
      ${
        revealed
          ? buildCodeEditor(5, 3)
          : `<button class="anim-btn" type="button" onclick="revealList5Code()">✨ Reveal Simpler Way</button>`
      }
    </div>
  `;
}

function buildList6Body() {
  return `
    <div class="anim-card glow">
      <h4>✨ General Syntax</h4>
      <div class="piece-row">
        <span class="piece-pill p-dark">[</span>
        <span class="piece-pill p-orange">expression</span>
        <span class="piece-pill p-blue">for item</span>
        <span class="piece-pill p-amber">in iterable</span>
        <span class="piece-pill p-green">if condition</span>
        <span class="piece-pill p-dark">]</span>
      </div>
    </div>
    ${buildCodeEditor(6, 3)}
  `;
}

function buildList7Body() {
  const n = state.userName;
  const mode = state.list7ExprMode; // "guest" | "name"
  const exprText = mode === "guest" ? "guest" : 'guest["name"]';
  const preview =
    mode === "guest"
      ? `[{"name": "${n}", "confirmed": True}, {"name": "Riya", "confirmed": True}, {"name": "Arun", "confirmed": True}]`
      : `["${n}", "Riya", "Arun"]`;

  return `
    <div class="anim-card glow">
      <h4>🍕 Click Expression to Explore</h4>
      <div class="piece-row">
        <span class="piece-pill p-dark">[</span>
        <button class="piece-pill p-orange interactive-pill" type="button" onclick="toggleList7Expr()">${exprText}</button>
        <span class="piece-pill p-dark muted-pill">for guest in guests if guest["confirmed"]</span>
        <span class="piece-pill p-dark">]</span>
      </div>
      <div class="expr-toggle-row">
        <button class="mini-tab ${mode === "guest" ? "active" : ""}" type="button" onclick="setList7Expr('guest')">guest (whole dict)</button>
        <button class="mini-tab ${mode === "name" ? "active" : ""}" type="button" onclick="setList7Expr('name')">guest["name"] (just name)</button>
      </div>
    </div>
    <div class="anim-card">
      <h4>📤 Value Added to New List</h4>
      <div class="code-snippet">${preview}</div>
    </div>
  `;
}

function buildList8Body() {
  const guests = getPartyGuests();
  const part = state.list8Focus; // "for" | "guest" | "guests"
  const visitIdx = state.list8VisitIdx;
  const activeGuest = visitIdx >= 0 ? guests[visitIdx] : null;
  const notes = {
    for: "<strong>for</strong>: Starts the iteration through the list.",
    guest: "<strong>guest</strong>: Holds the current element on each step.",
    guests: "<strong>guests</strong>: The existing iterable (4 guest dictionaries).",
  };

  return `
    <div class="anim-card glow">
      <h4>🔁 Click Each Part to Inspect</h4>
      <div class="piece-row">
        <span class="piece-pill p-dark">[</span>
        <span class="piece-pill p-dark muted-pill">guest</span>
        <button class="piece-pill p-blue interactive-pill ${part === "for" ? "ring" : ""}" type="button" onclick="setList8Focus('for')">for</button>
        <button class="piece-pill p-orange interactive-pill ${part === "guest" ? "ring" : ""}" type="button" onclick="setList8Focus('guest')">guest</button>
        <button class="piece-pill p-amber interactive-pill ${part === "guests" ? "ring" : ""}" type="button" onclick="setList8Focus('guests')">in guests</button>
        <span class="piece-pill p-dark muted-pill">if guest["confirmed"]</span>
        <span class="piece-pill p-dark">]</span>
      </div>
      <div class="status-note" style="margin-top:6px;">${notes[part]}</div>
    </div>
    <div class="slices-4grid">
      ${guests.map((g, idx) => {
        const visiting = visitIdx === idx;
        return `
          <div class="slice-tile ${visiting ? "is-visiting" : ""}" onclick="selectList8Guest(${idx})">
            <span class="tile-emoji">${visiting ? "👉" : "💌"}</span>
            <div class="tile-name">${g.name}</div>
            <div class="tile-sub">${visiting ? "Current guest" : "Tap to visit"}</div>
          </div>`;
      }).join("")}
    </div>
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
      <button class="anim-btn" type="button" onclick="playList8Visit()">
        ${state.list8Playing ? "⏳ Visiting Guests (0.25×)..." : "▶ Animate Guest Visit (0.25×)"}
      </button>
      <span class="status-note ${activeGuest ? "good" : ""}" style="margin:0;">
        ${activeGuest ? `guest = {"name": "${activeGuest.name}", "confirmed": ${activeGuest.confirmed ? "True" : "False"}}` : "Tap any guest card or click Animate"}
      </span>
    </div>
  `;
}

function buildList9Body() {
  const guests = getPartyGuests();
  const active = state.list9FilterActive;
  return `
    <div class="anim-card glow">
      <h4>🛡️ Click Condition to Filter</h4>
      <div class="piece-row">
        <span class="piece-pill p-dark">[</span>
        <span class="piece-pill p-dark muted-pill">guest for guest in guests</span>
        <button class="piece-pill p-green interactive-pill ${active ? "ring" : ""}" type="button" onclick="toggleList9Filter()">if guest["confirmed"]</button>
        <span class="piece-pill p-dark">]</span>
      </div>
    </div>
    <div class="slices-4grid">
      ${guests.map((g) => {
        const cls = active
          ? g.confirmed
            ? "slice-tile selected just-selected"
            : "slice-tile is-skipped"
          : "slice-tile";
        const badge = active
          ? g.confirmed
            ? "✓ PASS → add"
            : "✗ SKIP"
          : g.confirmed
            ? "True"
            : "False";
        return `
          <div class="${cls}" style="cursor:default;">
            <span class="tile-emoji">${g.confirmed ? "✅" : "❌"}</span>
            <div class="tile-name">${g.name}</div>
            <div class="tile-sub">${badge}</div>
          </div>`;
      }).join("")}
    </div>
    <div class="status-note ${active ? "good" : ""}">
      ${active ? `✓ Expression "guest" is evaluated ONLY for ${state.userName}, Riya, and Arun!` : 'Click if guest["confirmed"] above to test the filter.'}
    </div>
  `;
}

function buildList11Body() {
  const res = state.list11Result;
  const maxTime = res ? Math.max(res.normalMs, res.compMs, 0.01) : 1;
  const normalPct = res ? Math.max(10, Math.round((res.normalMs / maxTime) * 100)) : 0;
  const compPct = res ? Math.max(10, Math.round((res.compMs / maxTime) * 100)) : 0;

  return `
    <div class="list-two-col">
      <div class="code-editor-box">
        <div class="code-editor-bar orange-header">
          <span class="editor-filename">1. normal_loop.py</span>
        </div>
        <pre class="py-readonly">import time

start = time()
result = []
for guest in guests:
    if guest["confirmed"]:
        result.append(guest)
stop = time()

print("Execution time:", stop - start)</pre>
        <div class="terminal-out ${res ? "ok" : ""}">
          ${res ? `Execution time: ${res.normalSec}` : `<span class="terminal-placeholder">Click ▶ Run Comparison...</span>`}
        </div>
      </div>
      <div class="code-editor-box">
        <div class="code-editor-bar orange-header">
          <span class="editor-filename">2. list_comp.py</span>
        </div>
        <pre class="py-readonly">import time

start = time()
result = [guest for guest in guests if guest["confirmed"]]
stop = time()

print("Execution time:", stop - start)</pre>
        <div class="terminal-out ${res ? "ok" : ""}">
          ${res ? `Execution time: ${res.compSec}` : `<span class="terminal-placeholder">Click ▶ Run Comparison...</span>`}
        </div>
      </div>
    </div>
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
      <button class="anim-btn" type="button" onclick="runPerfComparison()">▶ Run Comparison</button>
      <span class="status-note ${res ? "good" : ""}" style="margin:0;">
        ${res ? "✓ Comparison complete!" : "Run both scripts on the same guest list"}
      </span>
    </div>
    <div class="perf-panel">
      ${
        res
          ? `
        <div class="perf-row">
          <span class="perf-label">1. normal_loop.py</span>
          <div class="perf-track"><div class="perf-bar normal" style="width:${normalPct}%"></div></div>
          <span class="perf-time">${res.normalMs.toFixed(3)} ms</span>
        </div>
        <div class="perf-row">
          <span class="perf-label">2. list_comp.py</span>
          <div class="perf-track"><div class="perf-bar comp" style="width:${compPct}%"></div></div>
          <span class="perf-time">${res.compMs.toFixed(3)} ms</span>
        </div>
      `
          : `<div class="tile-sub">Click "▶ Run Comparison" to compare execution times.</div>`
      }
    </div>
  `;
}

function buildList10Body() {
  const focus = state.list10Focus; // "all" | "expr" | "loop" | "cond"
  const focusNotes = {
    all: "Click any colored part below to see how it works with the rest.",
    expr: "<strong>guest</strong> (Expression): Evaluated only for guests that pass the condition.",
    loop: "<strong>for guest in guests</strong> (Loop): Visits each guest dictionary one by one.",
    cond: '<strong>if guest["confirmed"]</strong> (Condition): Keeps only confirmed guests (True).',
  };
  return `
    <div class="anim-card glow">
      <h4>✨ Interactive Code Breakdown</h4>
      <div class="code-snippet assemble-code">confirmed_guests = [
    <button class="code-hl hl-expr ${focus === "expr" ? "ring" : ""}" type="button" onclick="setList10Focus('expr')">guest</button> <button class="code-hl hl-loop ${focus === "loop" ? "ring" : ""}" type="button" onclick="setList10Focus('loop')">for guest in guests</button>
    <button class="code-hl hl-cond ${focus === "cond" ? "ring" : ""}" type="button" onclick="setList10Focus('cond')">if guest["confirmed"]</button>
]

print(confirmed_guests)</div>
      <div class="status-note" style="margin-top:6px;">${focusNotes[focus]}</div>
    </div>
    <div class="tray-box">
      <div class="tray-label">
        <span>📤 Output: ${state.userName}, Riya, and Arun</span>
        <span class="poof-badge">3 Confirmed</span>
      </div>
      <div class="token-row">
        <span class="token">${state.userName}</span>
        <span class="token">Riya</span>
        <span class="token">Arun</span>
      </div>
    </div>
  `;
}

function buildList3Body() {
  const guests = getPartyGuests();
  const revealed = state.listChallengeRevealed;
  const confirmed = guests.filter((g) => g.confirmed);
  return `
    <div class="slices-4grid">
      ${guests.map((g) => {
        const cls = revealed
          ? g.confirmed
            ? "slice-tile selected just-selected"
            : "slice-tile is-skipped"
          : "slice-tile";
        return `
          <div class="${cls}" style="cursor:default;">
            <span class="tile-emoji">${revealed ? (g.confirmed ? "✅" : "❌") : "💌"}</span>
            <div class="tile-name">${g.name}</div>
            <div class="tile-sub">${g.confirmed ? "confirmed: True" : "confirmed: False"}</div>
          </div>`;
      }).join("")}
    </div>
    <button class="anim-btn ${revealed ? "done" : ""}" type="button" onclick="revealConfirmedGuests()">
      ${revealed ? "✓ 3 Confirmed Guests Found!" : "🔍 Who Confirmed?"}
    </button>
    <div class="tray-box">
      <div class="tray-label">
        <span>🎉 Confirmed Guests List</span>
        ${revealed ? `<span class="poof-badge">3 of 4 Confirmed</span>` : ""}
      </div>
      <div class="token-row">
        ${
          revealed
            ? confirmed
                .map(
                  (g) =>
                    `<span class="token token-new">"${g.name}"</span>`,
                )
                .join("")
            : `<span class="tile-sub">Click "Who Confirmed?" above to filter the guest list...</span>`
        }
      </div>
    </div>
  `;
}

const LIST_SCREENS = [
  {
    stageKey: "list-1",
    label: "Birthday Party",
    eyebrow: "LIST COMPREHENSION · 1 OF 12",
    getTitle: (n) => `${n}'s Birthday Party`,
    summary: "Let's prepare for the party!",
    getSideVisual: (n) => `
      <div class="name-input-wrap">
        <label for="list1-learner-name">Your Name</label>
        <input id="list1-learner-name" class="name-input" type="text" value="${n}" oninput="updateName(this.value)" placeholder="Sia" />
      </div>
    `,
    getVisual: (n) => `
      <div class="host-scene">
        <svg class="host-svg" viewBox="0 0 600 360" xmlns="http://www.w3.org/2000/svg">
          <rect x="12" y="12" width="576" height="336" rx="16" fill="#FFF9F2"/>
          <!-- Swaying Party Bunting -->
          <g class="anim-sway">
            <path d="M36 28 Q300 68 564 28" fill="none" stroke="#8E3D1E" stroke-width="2.5"/>
            <polygon points="90,37 118,41 104,69" fill="#FF8C42"/>
            <polygon points="175,47 203,49 189,77" fill="#FFD166"/>
            <polygon points="260,52 288,52 274,80" fill="#2F7D4D"/>
            <polygon points="340,52 368,52 354,80" fill="#FF8C42"/>
            <polygon points="425,47 453,45 439,73" fill="#FFD166"/>
            <polygon points="505,38 533,34 519,62" fill="#2F7D4D"/>
          </g>
          <!-- Confetti Dots -->
          <circle class="confetti-dot" cx="85" cy="115" r="6" fill="#FF8C42"/>
          <circle class="confetti-dot delay" cx="515" cy="110" r="6" fill="#2F7D4D"/>
          <rect class="confetti-dot delay" x="145" y="95" width="11" height="5" rx="2.5" fill="#FFD166"/>
          <rect class="confetti-dot" x="445" y="135" width="11" height="5" rx="2.5" fill="#FF8C42"/>
          <!-- Floating Balloons -->
          <g class="doodle-balloon" style="cursor:default;">
            <line x1="115" y1="185" x2="115" y2="258" stroke="#7C685A" stroke-width="2"/>
            <ellipse cx="115" cy="152" rx="24" ry="30" fill="#FF8C42" stroke="#1E1E1E" stroke-width="2"/>
          </g>
          <g class="doodle-balloon" style="cursor:default;animation-delay:0.6s;">
            <line x1="485" y1="185" x2="485" y2="258" stroke="#7C685A" stroke-width="2"/>
            <ellipse cx="485" cy="152" rx="24" ry="30" fill="#FFD166" stroke="#1E1E1E" stroke-width="2"/>
          </g>
          <!-- Birthday Cake -->
          <rect x="225" y="205" width="150" height="54" rx="10" fill="#FF8C42" stroke="#1E1E1E" stroke-width="2.5"/>
          <path d="M225 220 Q250 232 275 220 Q300 232 325 220 Q350 232 375 220" fill="none" stroke="#FFFDF9" stroke-width="5" stroke-linecap="round"/>
          <rect x="255" y="176" width="10" height="29" rx="2" fill="#FFD166" stroke="#1E1E1E" stroke-width="1.8"/>
          <ellipse class="candle-flame" cx="260" cy="167" rx="5" ry="9" fill="#FF5722"/>
          <rect x="295" y="170" width="10" height="35" rx="2" fill="#2F7D4D" stroke="#1E1E1E" stroke-width="1.8"/>
          <ellipse class="candle-flame" style="animation-delay:0.25s" cx="300" cy="161" rx="5" ry="9" fill="#FF5722"/>
          <rect x="335" y="176" width="10" height="29" rx="2" fill="#FFFFFF" stroke="#1E1E1E" stroke-width="1.8"/>
          <ellipse class="candle-flame" style="animation-delay:0.5s" cx="340" cy="167" rx="5" ry="9" fill="#FF5722"/>
          <!-- Party Banner -->
          <g id="list1-party-banner">
            <rect x="155" y="276" width="290" height="48" rx="12" fill="#1E1E1E"/>
            <text id="list1-banner-text" x="300" y="306" text-anchor="middle" font-family="Georgia, serif" font-size="17" font-weight="bold" fill="#FF8C42">
              🎂 ${n.toUpperCase()}'S BIRTHDAY PARTY!
            </text>
          </g>
        </svg>
      </div>
    `,
  },
  {
    stageKey: "list-2",
    label: "The Guest List",
    eyebrow: "LIST COMPREHENSION · 2 OF 12",
    getTitle: () => "The Guest List",
    summaryClass: "list2-summary",
    summary:
      "This is a <strong>list of dictionaries</strong>. Each dictionary stores a guest name and confirmation status.",
    getSideVisual: () => `
      <div class="list2-character-wrap" aria-hidden="true">
        <svg class="list2-character-svg" viewBox="0 0 220 155" xmlns="http://www.w3.org/2000/svg">
          <!-- Floating Mini Balloons -->
          <g class="doodle-balloon" style="cursor:default;">
            <line x1="30" y1="68" x2="30" y2="112" stroke="#7C685A" stroke-width="1.8"/>
            <ellipse cx="30" cy="48" rx="14" ry="18" fill="#FF8C42" stroke="#1E1E1E" stroke-width="2"/>
            <ellipse cx="25" cy="41" rx="3.5" ry="5.5" fill="#FFD5B8" opacity="0.75"/>
          </g>
          <g class="doodle-balloon" style="cursor:default;animation-delay:0.7s;">
            <line x1="190" y1="72" x2="190" y2="116" stroke="#7C685A" stroke-width="1.8"/>
            <ellipse cx="190" cy="52" rx="14" ry="18" fill="#FFD166" stroke="#1E1E1E" stroke-width="2"/>
            <ellipse cx="185" cy="45" rx="3.5" ry="5.5" fill="#FFF8DC" opacity="0.8"/>
          </g>

          <!-- Twinkling Sparkles -->
          <text class="anim-twinkle" x="56" y="28" text-anchor="middle" font-size="14">✨</text>
          <text class="anim-twinkle-delay" x="164" y="26" text-anchor="middle" font-size="14">✨</text>

          <!-- Envelope Back Flap -->
          <polygon points="56,74 110,36 164,74" fill="#FFE3C8" stroke="#1E1E1E" stroke-width="2" stroke-linejoin="round"/>
          <rect x="56" y="74" width="108" height="64" rx="8" fill="#FFF6EE" stroke="#1E1E1E" stroke-width="2"/>

          <!-- Bobbing Smiling RSVP Invite Card -->
          <g class="anim-host-breathe">
            <rect x="68" y="34" width="84" height="66" rx="10" fill="#FFFFFF" stroke="#1E1E1E" stroke-width="2"/>
            <rect x="76" y="42" width="68" height="14" rx="4" fill="#EAF6EE"/>
            <text x="110" y="52.5" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="9.5" font-weight="bold" fill="#24633C">RSVP · { }</text>
            <circle class="anim-eye-blink" cx="98" cy="70" r="2.8" fill="#1E1E1E"/>
            <circle class="anim-eye-blink" cx="122" cy="70" r="2.8" fill="#1E1E1E"/>
            <path d="M101 79 Q110 86 119 79" fill="none" stroke="#1E1E1E" stroke-width="2.2" stroke-linecap="round"/>
          </g>

          <!-- Envelope Front Pocket & Seal -->
          <polygon points="56,74 110,112 164,74 164,138 56,138" fill="#FF8C42" stroke="#1E1E1E" stroke-width="2" stroke-linejoin="round"/>
          <circle cx="110" cy="112" r="10" fill="#FFD166" stroke="#1E1E1E" stroke-width="1.8"/>
          <text x="110" y="116" text-anchor="middle" font-size="11">🍕</text>
        </svg>
      </div>
    `,
    getVisual: () => `
      <div class="scene-box">
        <div class="svg-banner-card compact">
          <svg viewBox="0 0 600 84" xmlns="http://www.w3.org/2000/svg">
            <rect width="600" height="84" fill="#FFFFFF"/>
            <text x="56" y="52" text-anchor="middle" font-size="28">📋</text>
            <text x="308" y="34" text-anchor="middle" font-family="Georgia, serif" font-size="17" font-weight="bold" fill="#1E1E1E">Party Guest List</text>
            <text x="308" y="59" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="13.5" font-weight="700" fill="#E06D2B">Each dictionary holds one guest name and status.</text>
            <text class="anim-twinkle" x="548" y="50" text-anchor="middle" font-size="22">💌</text>
          </svg>
        </div>
        <div id="list2-body" style="display:flex;flex-direction:column;gap:8px;flex:1;justify-content:space-between;">
          ${buildList2Body()}
        </div>
      </div>
    `,
  },
  {
    stageKey: "list-3",
    label: "The Challenge",
    eyebrow: "LIST COMPREHENSION · 3 OF 12",
    getTitle: () => "The Challenge",
    summary: (n) =>
      `<strong>Who has confirmed their attendance?</strong><br><br>${n} needs a new list containing <strong>only confirmed guests</strong>.`,
    getVisual: (n) => `
      <div class="scene-box">
        <div class="svg-banner-card compact">
          <svg viewBox="0 0 600 88" xmlns="http://www.w3.org/2000/svg">
            <rect width="600" height="88" fill="#FFFFFF"/>
            <circle cx="64" cy="44" r="22" fill="#FFD8B8" stroke="#1E1E1E" stroke-width="2"/>
            <text x="64" y="51" text-anchor="middle" font-size="18">🤔</text>
            <rect x="108" y="18" width="464" height="52" rx="14" fill="#FFF6EE" stroke="#FF8C42" stroke-width="2"/>
            <text x="340" y="49" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="14.5" font-weight="bold" fill="#4A2511">
              "${n} asks: Who has confirmed their attendance?"
            </text>
          </svg>
        </div>
        <div id="list3-body" style="display:flex;flex-direction:column;gap:8px;flex:1;justify-content:space-between;">
          ${buildList3Body()}
        </div>
      </div>
    `,
  },
  {
    stageKey: "list-4",
    label: "The Traditional Way",
    eyebrow: "LIST COMPREHENSION · 4 OF 12",
    getTitle: () => "The Traditional Way",
    summary:
      "Reveal the loop in 3 steps:<br>1. Create an empty list.<br>2. Iterate through guests and check confirmation.<br>3. Append confirmed guests.",
    getVisual: () => `
      <div id="list4-body" class="anim-stage list-step-shell">
        ${buildList4Body()}
      </div>
    `,
  },
  {
    stageKey: "list-5",
    label: "Can We Simplify This?",
    eyebrow: "LIST COMPREHENSION · 5 OF 12",
    getTitle: () => "Can We Simplify This?",
    summary: "Can we create the same list in a simpler way?",
    getVisual: () => `
      <div id="list5-body" class="anim-stage list-step-shell">
        ${buildList5Body()}
      </div>
    `,
  },
  {
    stageKey: "list-6",
    label: "Meet List Comprehension",
    eyebrow: "LIST COMPREHENSION · 6 OF 12",
    getTitle: () => "Meet List Comprehension",
    summary: `
      <div class="syntax-legend">
        <div><span class="piece-pill p-orange">expression</span> what to keep</div>
        <div><span class="piece-pill p-blue">for item</span> loop variable</div>
        <div><span class="piece-pill p-amber">in iterable</span> source list</div>
        <div><span class="piece-pill p-green">if condition</span> optional filter</div>
      </div>
    `,
    getVisual: () => `
      <div id="list6-body" class="anim-stage list-step-shell">
        ${buildList6Body()}
      </div>
    `,
  },
  {
    stageKey: "list-7",
    label: "Part 1 – Expression",
    eyebrow: "LIST COMPREHENSION · 7 OF 12",
    getTitle: () => "Part 1 – Expression",
    summary:
      "<code>guest</code> determines what value is added to the new list for each element that passes.",
    getVisual: () => `
      <div id="list7-body" class="anim-stage list-step-shell">
        ${buildList7Body()}
      </div>
    `,
  },
  {
    stageKey: "list-8",
    label: "Part 2 – For Item In Iterable",
    eyebrow: "LIST COMPREHENSION · 8 OF 12",
    getTitle: () => "Part 2 – For Item In Iterable",
    summary:
      "<code>for</code> iterates · <code>guest</code> is the current element · <code>guests</code> is the existing iterable.",
    getVisual: () => `
      <div id="list8-body" class="anim-stage list-step-shell">
        ${buildList8Body()}
      </div>
    `,
  },
  {
    stageKey: "list-9",
    label: "Part 3 – If Condition",
    eyebrow: "LIST COMPREHENSION · 9 OF 12",
    getTitle: () => "Part 3 – If Condition",
    summary:
      "The condition filters elements. The expression is evaluated only for elements that pass the condition.",
    getVisual: () => `
      <div id="list9-body" class="anim-stage list-step-shell">
        ${buildList9Body()}
      </div>
    `,
  },
  {
    stageKey: "list-10",
    label: "Put Everything Together",
    eyebrow: "LIST COMPREHENSION · 10 OF 12",
    getTitle: () => "Put Everything Together",
    summary: (n) =>
      `For each <code>guest</code> in <code>guests</code> that passes <code>if guest["confirmed"]</code>, the expression <code>guest</code> is added—producing <strong>${n}, Riya, and Arun</strong>.`,
    getVisual: () => `
      <div id="list10-body" class="anim-stage list-step-shell">
        ${buildList10Body()}
      </div>
    `,
  },
  {
    stageKey: "list-11",
    label: "Does It Improve Performance?",
    eyebrow: "LIST COMPREHENSION · 11 OF 12",
    getTitle: () => "Does It Improve Performance?",
    summary:
      "<em>Note:</em> Execution times are illustrative. Actual values will vary depending on your computer.",
    getVisual: () => `
      <div id="list11-body" class="anim-stage list-step-shell">
        ${buildList11Body()}
      </div>
    `,
  },
  {
    stageKey: "list-12",
    label: "When Should We Use It?",
    eyebrow: "LIST COMPREHENSION · 12 OF 12",
    getTitle: () => "When Should We Use It?",
    summary:
      "List comprehensions shine when code stays short and clear—know when to switch back to a normal loop.",
    getVisual: () => `
      <div class="anim-stage list-step-shell">
        <div class="list-two-col">
          <div class="anim-card glow">
            <h4>✅ Use list comprehension</h4>
            <ul class="guideline-list">
              <li>Simple transformations.</li>
              <li>Filtering elements.</li>
              <li>Creating lists concisely.</li>
            </ul>
          </div>
          <div class="anim-card">
            <h4>🔁 Prefer a normal loop</h4>
            <ul class="guideline-list">
              <li>Complex conditions.</li>
              <li>Multiple operations.</li>
              <li>When readability becomes difficult.</li>
            </ul>
          </div>
        </div>
        <div class="final-takeaway">
          "Write shorter code, but never sacrifice readability."
        </div>
      </div>
    `,
  },
];

const LESSONS = {
  list: {
    id: "list",
    title: "List Comprehension",
    shortTitle: "List",
    steps: LIST_SCREENS.map((s) => ({ label: s.label, stageKey: s.stageKey })),
  },
};

const LESSON_ORDER = ["list"];

const state = {
  view: "landing", // "landing" | "welcome" | "host" | "lesson" | "recap"
  activeLesson: null, // "list" | null
  lessonSteps: { list: 0 },
  listVisited: {},
  listGuestIdx: -1,
  listChallengeRevealed: false,
  list4RevealStep: 1,
  list5SimplifiedRevealed: false,
  listCodeDrafts: {
    4: LIST4_STEP_SNIPPETS[1],
    5: LIST5_DEFAULT_CODE,
    6: LIST6_DEFAULT_CODE,
  },
  listRunOutputs: { 4: null, 5: null, 6: null },
  list7ExprMode: "guest",
  list8Focus: "for",
  list8VisitIdx: -1,
  list8Playing: false,
  list9FilterActive: true,
  list10Focus: "all",
  list11Result: null,
  activeStoryId: null,
  matchedPairs: [],
  justMatchedId: null,
  wrongToolId: null,
  matchFeedback:
    "Match each party moment on the left to its Python tool on the right!",
  completedLessons: { list: false },
  renderedViewKey: "",
  navDirection: 0, // 1 = forward, -1 = backward, 0 = pop
  userName: "Sia",
};

const storyCardEl = document.querySelector(".story-card");
const progressFillEl = document.getElementById("progress-fill");
const topStageLabelEl = document.getElementById("top-stage-label");
const topLessonsBtn = document.getElementById("top-lessons-btn");
const backBtn = document.getElementById("back-btn");
const indicatorEl = document.getElementById("stage-indicator");

function getCurrentStageKey() {
  if (state.view === "landing") return 0;
  if (state.view === "welcome") return "welcome";
  if (state.view === "host") return 1;
  if (state.view === "recap") return "recap";
  if (state.view === "lesson" && state.activeLesson) {
    const stepIdx = state.lessonSteps[state.activeLesson] || 0;
    return LESSONS[state.activeLesson].steps[stepIdx].stageKey;
  }
  return 0;
}

function getCurrentViewKey() {
  if (state.view === "lesson") {
    const stepIdx = state.lessonSteps[state.activeLesson] || 0;
    return `lesson:${state.activeLesson}:${stepIdx}`;
  }
  return state.view;
}

function isStepKeyDone(stageKey) {
  if (typeof stageKey === "string" && stageKey.startsWith("list-")) {
    return !!state.listVisited[stageKey];
  }
  return stageKey <= 1;
}

let list8TimerId = null;

function stopList8Timer() {
  if (list8TimerId) {
    clearInterval(list8TimerId);
    list8TimerId = null;
  }
  state.list8Playing = false;
}

function clearTransientAnims() {
  stopList8Timer();
  state.justMatchedId = null;
  state.wrongToolId = null;
}

function resetProgressState() {
  state.activeLesson = null;
  state.lessonSteps = { list: 0 };
  state.listVisited = {};
  state.listGuestIdx = -1;
  state.listChallengeRevealed = false;
  state.list4RevealStep = 1;
  state.list5SimplifiedRevealed = false;
  state.listCodeDrafts = {
    4: LIST4_STEP_SNIPPETS[1],
    5: LIST5_DEFAULT_CODE,
    6: LIST6_DEFAULT_CODE,
  };
  state.listRunOutputs = { 4: null, 5: null, 6: null };
  state.list7ExprMode = "guest";
  state.list8Focus = "for";
  state.list8VisitIdx = -1;
  state.list8Playing = false;
  state.list9FilterActive = true;
  state.list10Focus = "all";
  state.list11Result = null;
  state.activeStoryId = null;
  state.matchedPairs = [];
  state.matchFeedback =
    "Match each party moment on the left to its Python tool on the right!";
  state.completedLessons = { list: false };
  clearTransientAnims();
}

function isStageUnlocked() {
  if (state.view === "recap") return state.matchedPairs.length === 3;
  return true;
}

function getFooterActionsWrap() {
  let wrap = document.getElementById("footer-actions");
  if (wrap) return wrap;

  wrap = document.createElement("div");
  wrap.id = "footer-actions";
  wrap.className = "footer-actions";
  const oldNext = document.getElementById("next-btn");
  if (oldNext) {
    oldNext.replaceWith(wrap);
  } else {
    document.querySelector(".bottombar-inner").appendChild(wrap);
  }
  return wrap;
}

function renderProgress() {
  const isLanding = state.view === "landing";
  const isWelcome = state.view === "welcome";
  document.body.classList.toggle("is-landing", isLanding);
  document.body.classList.toggle("is-welcome", isWelcome);
  if (topLessonsBtn) {
    topLessonsBtn.hidden = true;
  }
  if (isLanding || isWelcome) return;

  const actionsWrap = getFooterActionsWrap();
  const disabled = !isStageUnlocked() ? "disabled" : "";

  if (state.view === "host") {
    progressFillEl.style.width = "100%";
    topStageLabelEl.textContent = "Host Check-In";
    backBtn.disabled = false;
    backBtn.textContent = "← Welcome";
    indicatorEl.textContent = "Host Check-In · Enter your name";
    actionsWrap.innerHTML = `
      <button class="next-btn" type="button" onclick="goNext()">Let's Go →</button>
    `;
    return;
  }

  if (state.view === "recap") {
    const done = state.matchedPairs.length;
    const percent = Math.max(15, Math.round((done / 3) * 100));
    progressFillEl.style.width = `${percent}%`;
    topStageLabelEl.textContent = `Party Quiz · ${done}/3 Candles`;
    backBtn.disabled = false;
    backBtn.textContent = "← Welcome";
    indicatorEl.textContent = "Party Quiz · Match All 3 Pairs";
    actionsWrap.innerHTML = `
      <button class="exit-btn" type="button" ${disabled} onclick="exitToHome()">Exit</button>
      <button class="next-btn" type="button" ${disabled} onclick="goToWelcome(-1)">Back to Welcome →</button>
    `;
    return;
  }

  if (state.view === "lesson" && state.activeLesson) {
    const lesson = LESSONS[state.activeLesson];
    const stepIdx = state.lessonSteps[state.activeLesson] || 0;
    const totalSteps = lesson.steps.length;
    const percent = ((stepIdx + 1) / totalSteps) * 100;
    const isFinalStep = stepIdx === totalSteps - 1;

    progressFillEl.style.width = `${percent}%`;
    topStageLabelEl.textContent = `${lesson.shortTitle} · Step ${stepIdx + 1} of ${totalSteps}`;
    backBtn.disabled = false;
    backBtn.textContent = stepIdx === 0 ? "← Welcome" : "← Back";
    const stepLabel = LIST_SCREENS[stepIdx].getTitle(state.userName);
    indicatorEl.textContent = `${lesson.title} · Step ${stepIdx + 1} of ${totalSteps} · ${stepLabel}`;

    if (isFinalStep) {
      actionsWrap.innerHTML = `
        <button class="next-btn" type="button" onclick="openPartyQuiz()">Party Quiz 🎂 →</button>
      `;
    } else {
      actionsWrap.innerHTML = `
        <button class="next-btn" type="button" onclick="goNext()">Next →</button>
      `;
    }
  }
}

// ---------- SVG Confetti Burst Helper (Stage 0) ----------
function spawnSvgBurst(svgEl, cx, cy, count = 10) {
  if (!svgEl) return;
  const ns = "http://www.w3.org/2000/svg";
  const colors = ["#FF8C42", "#FFD166", "#2F7D4D", "#E06D2B", "#FF5722"];
  const group = document.createElementNS(ns, "g");

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() * 0.4 - 0.2);
    const dist = 26 + Math.random() * 34;
    const tx = Math.cos(angle) * dist;
    const ty = Math.sin(angle) * dist - 10;
    const shape =
      i % 2 === 0
        ? document.createElementNS(ns, "circle")
        : document.createElementNS(ns, "rect");

    if (i % 2 === 0) {
      shape.setAttribute("cx", cx);
      shape.setAttribute("cy", cy);
      shape.setAttribute("r", String(3.2 + Math.random() * 2.5));
    } else {
      shape.setAttribute("x", cx - 3);
      shape.setAttribute("y", cy - 2);
      shape.setAttribute("width", "7");
      shape.setAttribute("height", "4");
      shape.setAttribute("rx", "1.5");
    }
    shape.setAttribute("fill", colors[i % colors.length]);
    shape.setAttribute("class", "doodle-confetti-piece");
    shape.style.setProperty("--tx", `${tx.toFixed(1)}px`);
    shape.style.setProperty("--ty", `${ty.toFixed(1)}px`);
    group.appendChild(shape);
  }

  svgEl.appendChild(group);
  setTimeout(() => group.remove(), 900);
}

window.popDoodleBalloon = function (el, cx, cy) {
  if (el.classList.contains("is-popped")) return;
  const svgEl = el.closest("svg");
  el.classList.add("is-popped");
  spawnSvgBurst(svgEl, cx, cy, 12);
  setTimeout(() => {
    if (el.isConnected) el.classList.remove("is-popped");
  }, 1500);
};

window.triggerDoodleGift = function (el, cx, cy) {
  const svgEl = el.closest("svg");
  el.classList.remove("is-triggered");
  void el.getBoundingClientRect();
  el.classList.add("is-triggered");
  spawnSvgBurst(svgEl, cx, cy, 11);
  setTimeout(() => {
    if (el.isConnected) el.classList.remove("is-triggered");
  }, 600);
};

window.spinDoodlePizza = function (el, cx, cy) {
  const svgEl = el.closest("svg");
  el.classList.remove("is-spinning");
  void el.getBoundingClientRect();
  el.classList.add("is-spinning");
  spawnSvgBurst(svgEl, cx, cy, 12);
  setTimeout(() => {
    if (el.isConnected) el.classList.remove("is-spinning");
  }, 680);
};

// ---------- Global Handlers ----------
window.enterParty = function () {
  clearTransientAnims();
  state.navDirection = 0;
  state.view = "welcome";
  render();
};
window.goToWelcome = function (dir = -1) {
  clearTransientAnims();
  state.navDirection = dir;
  state.view = "welcome";
  render();
};
window.startListLesson = function () {
  clearTransientAnims();
  state.navDirection = 1;
  state.activeLesson = "list";
  state.view = "lesson";
  render();
};
window.openHostCheckIn = function () {
  clearTransientAnims();
  state.navDirection = 1;
  state.view = "host";
  render();
};
window.openPartyQuiz = function () {
  clearTransientAnims();
  state.navDirection = 1;
  state.view = "recap";
  render();
};
window.exitToHome = function () {
  resetProgressState();
  state.navDirection = 0;
  state.view = "landing";
  render();
};
window.replayParty = function () {
  resetProgressState();
  state.navDirection = -1;
  state.activeLesson = "list";
  state.view = "lesson";
  render();
};
window.openLesson = function (lessonId) {
  if (!LESSONS[lessonId]) return;
  clearTransientAnims();
  state.navDirection = 1;
  state.activeLesson = lessonId;
  state.view = "lesson";
  render();
};
window.goNext = function () {
  clearTransientAnims();
  state.navDirection = 1;
  if (state.view === "host") {
    state.view = "welcome";
    render();
    return;
  }
  if (state.view === "lesson" && state.activeLesson) {
    const lesson = LESSONS[state.activeLesson];
    const stepIdx = state.lessonSteps[state.activeLesson] || 0;
    const currentKey = lesson.steps[stepIdx].stageKey;
    state.listVisited[currentKey] = true;
    if (stepIdx < lesson.steps.length - 1) {
      state.lessonSteps[state.activeLesson] = stepIdx + 1;
      render();
    } else {
      state.completedLessons[state.activeLesson] = true;
      render();
    }
  }
};

window.updateName = function (val) {
  state.userName = val.trim() || "Sia";
  const badge = document.getElementById("live-host-name");
  if (badge) badge.textContent = `HOST: ${state.userName.toUpperCase()}`;
  const badgeGroup = document.getElementById("live-host-badge");
  if (badgeGroup) {
    badgeGroup.classList.remove("badge-flash");
    void badgeGroup.getBoundingClientRect();
    badgeGroup.classList.add("badge-flash");
  }
  const list1Title = document.getElementById("list1-stage-title");
  if (list1Title) list1Title.textContent = `${state.userName}'s Birthday Party`;
  const list1BannerText = document.getElementById("list1-banner-text");
  if (list1BannerText) {
    list1BannerText.textContent = `🎂 ${state.userName.toUpperCase()}'S BIRTHDAY PARTY!`;
  }
  const list1Banner = document.getElementById("list1-party-banner");
  if (list1Banner) {
    list1Banner.classList.remove("badge-flash");
    void list1Banner.getBoundingClientRect();
    list1Banner.classList.add("badge-flash");
  }
  if (state.view === "lesson" && state.activeLesson === "list" && state.lessonSteps.list === 0) {
    indicatorEl.textContent = `List Comprehension · Step 1 of ${LIST_SCREENS.length} · ${state.userName}'s Birthday Party`;
  }
};

window.inspectPartyGuest = function (idx) {
  state.listGuestIdx = idx;
  render();
};
window.revealConfirmedGuests = function () {
  if (state.listChallengeRevealed) return;
  state.listChallengeRevealed = true;
  render();
};
window.revealList4Next = function () {
  if (state.list4RevealStep >= 3) return;
  state.list4RevealStep++;
  state.listCodeDrafts[4] = LIST4_STEP_SNIPPETS[state.list4RevealStep];
  state.listRunOutputs[4] = null;
  render();
};
window.revealList5Code = function () {
  state.list5SimplifiedRevealed = true;
  render();
};
window.updateListCode = function (stageNum, val) {
  state.listCodeDrafts[stageNum] = val;
};
window.runListCode = function (stageNum) {
  const code = state.listCodeDrafts[stageNum] ?? "";
  state.listRunOutputs[stageNum] = runPartyPython(code);
  render();
};
window.toggleList7Expr = function () {
  state.list7ExprMode = state.list7ExprMode === "guest" ? "name" : "guest";
  render();
};
window.setList7Expr = function (mode) {
  state.list7ExprMode = mode;
  render();
};
window.setList8Focus = function (part) {
  state.list8Focus = part;
  render();
};
window.selectList8Guest = function (idx) {
  stopList8Timer();
  state.list8VisitIdx = idx;
  render();
};
window.playList8Visit = function () {
  if (state.list8Playing) return;
  state.list8Playing = true;
  state.list8VisitIdx = 0;
  render();
  list8TimerId = setInterval(() => {
    const guests = getPartyGuests();
    if (state.list8VisitIdx < guests.length - 1) {
      state.list8VisitIdx++;
      render();
    } else {
      stopList8Timer();
      render();
    }
  }, 2600);
};
window.toggleList9Filter = function () {
  state.list9FilterActive = !state.list9FilterActive;
  render();
};
window.setList10Focus = function (part) {
  state.list10Focus = state.list10Focus === part ? "all" : part;
  render();
};
window.runPerfComparison = function () {
  const guests = getPartyGuests();
  const now = () =>
    typeof performance !== "undefined" && performance.now
      ? performance.now()
      : Date.now();
  const iterations = 50000;

  let resA = [];
  const startA = now();
  for (let i = 0; i < iterations; i++) {
    const result = [];
    for (let j = 0; j < guests.length; j++) {
      const guest = guests[j];
      if (guest.confirmed) result.push(guest);
    }
    resA = result;
  }
  const stopA = now();

  let resB = [];
  const startB = now();
  for (let i = 0; i < iterations; i++) {
    resB = guests.filter((guest) => guest.confirmed);
  }
  const stopB = now();

  const normalMs = Math.max(0.001, stopA - startA);
  const compMs = Math.max(0.001, stopB - startB);

  state.list11Result = {
    normalMs,
    compMs,
    normalSec: (normalMs / 1000).toFixed(6),
    compSec: (compMs / 1000).toFixed(6),
    equivalent: JSON.stringify(resA) === JSON.stringify(resB),
    count: resA.length,
  };
  render();
};

window.pickStoryCard = function (typeId) {
  if (state.matchedPairs.includes(typeId)) return;
  clearTransientAnims();
  state.activeStoryId = typeId;
  state.matchFeedback = "Now click the matching Python part on the right!";
  render();
};

window.pickToolCard = function (toolId) {
  if (!state.activeStoryId) {
    state.matchFeedback = "First click a party goal on the left!";
    render();
    return;
  }
  if (state.matchedPairs.includes(toolId)) return;
  if (state.activeStoryId === toolId) {
    state.matchedPairs.push(toolId);
    state.justMatchedId = toolId;
    state.wrongToolId = null;
    state.activeStoryId = null;
    state.matchFeedback =
      state.matchedPairs.length === 3
        ? "🎉 All 3 candles lit! Exit and Back to Welcome are unlocked!"
        : `Nice match! Candle ${state.matchedPairs.length} of 3 lit!`;
  } else {
    state.justMatchedId = null;
    state.wrongToolId = toolId;
    state.matchFeedback = "Not quite that one—think about what each part does!";
    setTimeout(() => {
      state.wrongToolId = null;
    }, 380);
  }
  render();
};

function buildRecapBannerSvg() {
  const doneCount = state.matchedPairs.length;
  const allDone = doneCount === 3;
  const justLitCandle = state.justMatchedId ? doneCount : -1;

  const renderCandleFlame = (candleNum, cx) => {
    if (doneCount < candleNum) {
      return `<line x1="${cx}" y1="36" x2="${cx}" y2="42" stroke="#1E1E1E" stroke-width="2"/>`;
    }
    const justLitCls = justLitCandle === candleNum ? "just-lit" : "";
    return `
      <circle class="candle-halo" cx="${cx}" cy="33" r="11" fill="#FFD166" opacity="0.45"/>
      <ellipse class="candle-flame ${justLitCls}" cx="${cx}" cy="34" rx="5" ry="8" fill="#FF5722"/>
      <ellipse cx="${cx}" cy="35" rx="2.5" ry="4.5" fill="#FFD166"/>
    `;
  };

  return `
    <svg viewBox="0 0 600 118" xmlns="http://www.w3.org/2000/svg">
      <rect width="600" height="118" fill="${allDone ? "#EAF6EE" : "#FFFFFF"}"/>
      <rect x="46" y="64" width="110" height="38" rx="8" fill="#FF8C42" stroke="#1E1E1E" stroke-width="2"/>
      <path d="M46 74 Q64 84 82 74 Q101 84 119 74 Q138 84 156 74" fill="none" stroke="#FFFDF9" stroke-width="5" stroke-linecap="round"/>
      <rect x="68" y="42" width="8" height="22" rx="2" fill="#FFD166" stroke="#1E1E1E" stroke-width="1.5"/>
      ${renderCandleFlame(1, 72)}
      <rect x="97" y="42" width="8" height="22" rx="2" fill="#2F7D4D" stroke="#1E1E1E" stroke-width="1.5"/>
      ${renderCandleFlame(2, 101)}
      <rect x="126" y="42" width="8" height="22" rx="2" fill="#FFFFFF" stroke="#1E1E1E" stroke-width="1.5"/>
      ${renderCandleFlame(3, 130)}

      <text x="365" y="48" text-anchor="middle" font-family="Georgia, serif" font-size="18" font-weight="bold" fill="#1E1E1E">
        ${allDone ? "🎂 All 3 Candles Lit! Party Quiz Complete!" : "🕯️ Match Pairs to Light All 3 Candles (" + doneCount + "/3)"}
      </text>
      <text x="365" y="76" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="13" fill="#6B6B6B">
        ${allDone ? "Exit and Back to Welcome are unlocked below!" : "Tap a Party Goal on the left, then its Python Part on the right."}
      </text>
      ${
        allDone
          ? `
        <text class="victory-confetti" x="556" y="34" font-size="22">🎆</text>
        <text class="victory-confetti" style="animation-delay:0.4s" x="536" y="96" font-size="20">✨</text>
        <circle class="victory-confetti" style="animation-delay:0.2s" cx="190" cy="24" r="5" fill="#FF8C42"/>
        <rect class="victory-confetti" style="animation-delay:0.6s" x="216" y="92" width="10" height="5" rx="2" fill="#2F7D4D"/>
        <circle class="victory-confetti" style="animation-delay:0.9s" cx="510" cy="24" r="4.5" fill="#FFD166"/>
      `
          : ""
      }
    </svg>
  `;
}

function buildRecapBody() {
  const allDone = state.matchedPairs.length === 3;
  return `
    <div class="match-grid">
      <div class="match-col">
        <div class="match-card ${state.activeStoryId === "names" ? "active" : ""} ${state.matchedPairs.includes("names") ? "matched" : ""}" onclick="pickStoryCard('names')">
          <strong>Make a guest name list.</strong>
        </div>
        <div class="match-card ${state.activeStoryId === "confirmed" ? "active" : ""} ${state.matchedPairs.includes("confirmed") ? "matched" : ""}" onclick="pickStoryCard('confirmed')">
          <strong>Keep only guests who confirmed.</strong>
        </div>
        <div class="match-card ${state.activeStoryId === "confirmedNames" ? "active" : ""} ${state.matchedPairs.includes("confirmedNames") ? "matched" : ""}" onclick="pickStoryCard('confirmedNames')">
          <strong>Collect names of guests who confirmed.</strong>
        </div>
      </div>
      <div class="match-col">
        <div class="match-card ${state.matchedPairs.includes("confirmedNames") ? "matched" : ""} ${state.wrongToolId === "confirmedNames" ? "shake" : ""}" onclick="pickToolCard('confirmedNames')">
          <code>[guest["name"] for guest in guests if guest["confirmed"]]</code>
        </div>
        <div class="match-card ${state.matchedPairs.includes("confirmed") ? "matched" : ""} ${state.wrongToolId === "confirmed" ? "shake" : ""}" onclick="pickToolCard('confirmed')">
          <code>[guest for guest in guests if guest["confirmed"]]</code>
        </div>
        <div class="match-card ${state.matchedPairs.includes("names") ? "matched" : ""} ${state.wrongToolId === "names" ? "shake" : ""}" onclick="pickToolCard('names')">
          <code>[guest["name"] for guest in guests]</code>
        </div>
      </div>
    </div>
    <div class="status-note ${allDone ? "good" : ""}">${state.matchFeedback}</div>
  `;
}


function playStageEntrance() {
  storyCardEl.classList.remove(
    "stage-enter-forward",
    "stage-enter-back",
    "stage-enter-pop",
  );
  void storyCardEl.offsetWidth;
  if (state.view === "landing" || state.view === "welcome") {
    storyCardEl.classList.add("stage-enter-pop");
  } else if (state.navDirection > 0) {
    storyCardEl.classList.add("stage-enter-forward");
  } else if (state.navDirection < 0) {
    storyCardEl.classList.add("stage-enter-back");
  }
}

// ---------- Main Render ----------
function render() {
  const n = state.userName;
  const stageKey = getCurrentStageKey();
  const viewKey = getCurrentViewKey();
  renderProgress();

  // Fast incremental update if already on the same view & step (prevents SVG flicker!)
  if (state.renderedViewKey === viewKey) {
    if (stageKey === "list-2") {
      const body = document.getElementById("list2-body");
      if (body) body.innerHTML = buildList2Body();
      return;
    }
    if (stageKey === "list-3") {
      const body = document.getElementById("list3-body");
      if (body) body.innerHTML = buildList3Body();
      return;
    }
    if (stageKey === "list-4") {
      const body = document.getElementById("list4-body");
      if (body) body.innerHTML = buildList4Body();
      return;
    }
    if (stageKey === "list-5") {
      const body = document.getElementById("list5-body");
      if (body) body.innerHTML = buildList5Body();
      return;
    }
    if (stageKey === "list-6") {
      const body = document.getElementById("list6-body");
      if (body) body.innerHTML = buildList6Body();
      return;
    }
    if (stageKey === "list-7") {
      const body = document.getElementById("list7-body");
      if (body) body.innerHTML = buildList7Body();
      return;
    }
    if (stageKey === "list-8") {
      const body = document.getElementById("list8-body");
      if (body) body.innerHTML = buildList8Body();
      return;
    }
    if (stageKey === "list-9") {
      const body = document.getElementById("list9-body");
      if (body) body.innerHTML = buildList9Body();
      return;
    }
    if (stageKey === "list-10") {
      const body = document.getElementById("list10-body");
      if (body) body.innerHTML = buildList10Body();
      return;
    }
    if (stageKey === "list-11") {
      const body = document.getElementById("list11-body");
      if (body) body.innerHTML = buildList11Body();
      return;
    }
    if (stageKey === "recap") {
      const banner = document.getElementById("recap-banner");
      if (banner) banner.innerHTML = buildRecapBannerSvg();
      const body = document.getElementById("recap-body");
      if (body) body.innerHTML = buildRecapBody();
      const statusRight = document.getElementById("recap-right-status");
      if (statusRight) {
        const doneCount = state.matchedPairs.length;
        const allDone = doneCount === 3;
        statusRight.className = `status-note ${allDone ? "good" : ""}`;
        statusRight.textContent = allDone
          ? "✓ All 3 candles lit! Exit & Back to Welcome are unlocked!"
          : `Match ${3 - doneCount} more pair(s) to light the remaining candle(s).`;
      }
      return;
    }
  }

  // LANDING: Google-Doodle Interactive Landing Card (Hover + Click Surprises!)
  if (stageKey === 0) {
    storyCardEl.innerHTML = `
      <div class="landing-box">
        <svg class="landing-svg" viewBox="0 0 640 245" xmlns="http://www.w3.org/2000/svg">
          <rect x="10" y="6" width="620" height="232" rx="18" fill="#FFF9F2" stroke="#F3DEC9" stroke-width="2"/>
          <!-- Swaying Party Bunting -->
          <g class="anim-sway">
            <path d="M35 20 Q320 56 605 20" fill="none" stroke="#8E3D1E" stroke-width="2.5"/>
            <polygon points="85,28 113,32 99,60" fill="#FF8C42"/>
            <polygon points="165,36 193,39 179,67" fill="#FFD166"/>
            <polygon points="245,42 273,43 259,71" fill="#2F7D4D"/>
            <polygon points="367,43 395,42 381,71" fill="#FF8C42"/>
            <polygon points="447,39 475,36 461,67" fill="#FFD166"/>
            <polygon points="527,32 555,28 541,60" fill="#2F7D4D"/>
          </g>

          <!-- Interactive Balloon Left (Click to Pop with Confetti!) -->
          <g class="doodle-balloon" onclick="popDoodleBalloon(this, 92, 112)">
            <line x1="92" y1="145" x2="92" y2="215" stroke="#7C685A" stroke-width="2"/>
            <ellipse cx="92" cy="112" rx="26" ry="33" fill="#FF8C42" stroke="#1E1E1E" stroke-width="2"/>
            <ellipse cx="83" cy="100" rx="6" ry="10" fill="#FFD5B8" opacity="0.7"/>
            <text class="pop-burst" x="92" y="82" text-anchor="middle" font-size="22">💥</text>
          </g>

          <!-- Interactive Gift Box Left-Center -->
          <g class="doodle-gift" onclick="triggerDoodleGift(this, 182, 152)">
            <rect x="155" y="152" width="54" height="48" rx="6" fill="#2F7D4D" stroke="#1E1E1E" stroke-width="2"/>
            <rect x="177" y="152" width="10" height="48" fill="#FFD166"/>
            <rect x="150" y="140" width="64" height="14" rx="4" fill="#3B995E" stroke="#1E1E1E" stroke-width="2"/>
            <text class="gift-sparkle" x="182" y="132" text-anchor="middle" font-size="20">✨</text>
          </g>

          <!-- Revolving Pizza Orbit (Upright Toppings!) -->
          <g class="orbit-ring">
            <circle cx="320" cy="144" r="76" fill="none" stroke="#F3DEC9" stroke-width="2" stroke-dasharray="6,6"/>
            <g class="orbit-item"><text x="320" y="70" text-anchor="middle" font-size="18">🧀</text></g>
            <g class="orbit-item"><text x="396" y="150" text-anchor="middle" font-size="18">✨</text></g>
            <g class="orbit-item"><text x="320" y="226" text-anchor="middle" font-size="18">🌽</text></g>
            <g class="orbit-item"><text x="244" y="150" text-anchor="middle" font-size="18">🌶️</text></g>
          </g>

          <!-- Pizza Steam Wisps -->
          <path class="pizza-steam" d="M302 96 Q296 84 303 74" fill="none" stroke="#FF8C42" stroke-width="2.2" stroke-linecap="round" opacity="0.6"/>
          <path class="pizza-steam delay" d="M338 96 Q344 84 337 74" fill="none" stroke="#FF8C42" stroke-width="2.2" stroke-linecap="round" opacity="0.6"/>

          <!-- Interactive Center Pizza -->
          <g class="doodle-pizza" onclick="spinDoodlePizza(this, 320, 144)">
            <circle cx="320" cy="144" r="46" fill="#F4B942" stroke="#1E1E1E" stroke-width="2.5"/>
            <circle cx="320" cy="144" r="36" fill="#FFE082"/>
            <line x1="320" y1="108" x2="320" y2="180" stroke="#E09F3E" stroke-width="2"/>
            <line x1="284" y1="144" x2="356" y2="144" stroke="#E09F3E" stroke-width="2"/>
            <circle cx="305" cy="128" r="5" fill="#C85A32"/>
            <circle cx="335" cy="130" r="5" fill="#C85A32"/>
            <circle cx="306" cy="160" r="5" fill="#2F7D4D"/>
            <circle cx="336" cy="158" r="5" fill="#C85A32"/>
          </g>

          <!-- Interactive Party Popper Right-Center -->
          <g class="doodle-gift" onclick="triggerDoodleGift(this, 480, 148)">
            <polygon points="445,198 468,148 492,182" fill="#FF8C42" stroke="#1E1E1E" stroke-width="2"/>
            <text class="gift-sparkle" x="488" y="136" text-anchor="middle" font-size="22">🎊</text>
          </g>

          <!-- Interactive Balloon Right -->
          <g class="doodle-balloon" style="animation-delay: 0.7s;" onclick="popDoodleBalloon(this, 548, 112)">
            <line x1="548" y1="145" x2="548" y2="215" stroke="#7C685A" stroke-width="2"/>
            <ellipse cx="548" cy="112" rx="26" ry="33" fill="#FFD166" stroke="#1E1E1E" stroke-width="2"/>
            <ellipse cx="539" cy="100" rx="6" ry="10" fill="#FFF8DC" opacity="0.7"/>
            <text class="pop-burst" x="548" y="82" text-anchor="middle" font-size="22">💥</text>
          </g>

          <!-- Hint label inside scene -->
          <text x="320" y="228" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="11.5" font-weight="600" fill="#A08B7A">
            ✨ Tip: Hover or click the balloons, pizza, or gift box!
          </text>
        </svg>
        <h1 class="landing-title">Birthday Party</h1>
        <p class="landing-sub">
          Get ready to organize an awesome pizza party for your friends—and discover a cool Python shortcut along the way!
        </p>
        <button class="enter-btn" type="button" onclick="enterParty()">Enter →</button>
      </div>
    `;
    state.renderedViewKey = viewKey;
    playStageEntrance();
    return;
  }

  // WELCOME SCREEN (Before Step 1)
  if (stageKey === "welcome") {
    storyCardEl.innerHTML = `
      <div class="welcome-box">
        <div class="welcome-host-pill">HOST: ${n.toUpperCase()}</div>
        <div class="welcome-lesson-card">
          <svg class="welcome-card-svg" viewBox="0 0 120 68" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <rect x="6" y="8" width="108" height="52" rx="12" fill="#FFF6EE" stroke="#F3DEC9" stroke-width="1.5"/>
            <text x="20" y="42" text-anchor="middle" font-family="Consolas, monospace" font-size="22" font-weight="bold" fill="#E06D2B">[</text>
            <text class="lc-icon-bob" x="42" y="38" text-anchor="middle" font-size="18">🧀</text>
            <text class="lc-icon-bob delay-1" x="64" y="38" text-anchor="middle" font-size="18">🌽</text>
            <text class="lc-icon-bob delay-2" x="86" y="38" text-anchor="middle" font-size="18">🧀</text>
            <text x="102" y="42" text-anchor="middle" font-family="Consolas, monospace" font-size="22" font-weight="bold" fill="#E06D2B">]</text>
          </svg>
          <h1 class="welcome-card-title">List Comprehension</h1>
          <p class="welcome-card-sub">
            Prepare ${n}'s birthday guest list and build Python lists in one clean line.
          </p>
          <button class="enter-btn" type="button" onclick="startListLesson()">Start →</button>
        </div>
        <div class="welcome-bottom-actions">
          <button class="welcome-opt-btn" type="button" onclick="openHostCheckIn()">👋 Host Check-in</button>
          <button class="welcome-opt-btn" type="button" onclick="openPartyQuiz()">Party Quiz 🎂</button>
        </div>
      </div>
    `;
    state.renderedViewKey = viewKey;
    playStageEntrance();
    return;
  }

  // Restore 65% / 35% two-column layout
  if (!document.getElementById("visual-panel")) {
    storyCardEl.innerHTML = `
      <div id="visual-panel" class="visual-panel"></div>
      <div id="text-panel" class="text-panel"></div>
    `;
  }
  const vEl = document.getElementById("visual-panel");
  const tEl = document.getElementById("text-panel");

  // HOST CHECK-IN: Beloved Waving Host Character
  if (stageKey === 1) {
    vEl.innerHTML = `
      <div class="host-scene">
        <svg class="host-svg" viewBox="0 0 600 380" xmlns="http://www.w3.org/2000/svg">
          <rect x="12" y="12" width="576" height="356" rx="16" fill="#FFF9F2"/>
          <circle class="confetti-dot" cx="75" cy="70" r="7" fill="#FF8C42"/>
          <circle class="confetti-dot delay" cx="520" cy="65" r="7" fill="#2F7D4D"/>
          <rect class="confetti-dot delay" x="130" y="45" width="12" height="6" rx="3" fill="#E8A54B"/>
          <rect class="confetti-dot" x="460" y="95" width="12" height="6" rx="3" fill="#FF8C42"/>
          <g class="chat-pop-1">
            <rect x="42" y="105" width="135" height="44" rx="22" fill="#FFFFFF" stroke="#F3DEC9" stroke-width="2"/>
            <text x="109" y="132" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="13.5" font-weight="bold" fill="#1E1E1E">On my way! 🚗</text>
          </g>
          <g class="chat-pop-2">
            <rect x="415" y="110" width="145" height="44" rx="22" fill="#FFFFFF" stroke="#F3DEC9" stroke-width="2"/>
            <text x="487" y="137" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="13.5" font-weight="bold" fill="#1E1E1E">So hungry! 😋</text>
          </g>
          <g class="chat-pop-3">
            <rect x="425" y="185" width="138" height="42" rx="21" fill="#FFF3E6" stroke="#FF8C42" stroke-width="2"/>
            <text x="494" y="211" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="13" font-weight="bold" fill="#E06D2B">Save a slice! 🍕</text>
          </g>
          <g class="anim-host-breathe">
            <g class="anim-hat-bounce">
              <polygon points="272,102 328,102 300,40" fill="#FF8C42" stroke="#1E1E1E" stroke-width="2.5"/>
              <circle cx="300" cy="36" r="8" fill="#FFD166" stroke="#1E1E1E" stroke-width="2"/>
            </g>
            <circle cx="300" cy="140" r="40" fill="#FFD8B8" stroke="#1E1E1E" stroke-width="2.5"/>
            <circle class="anim-eye-blink" cx="286" cy="135" r="4" fill="#1E1E1E"/>
            <circle class="anim-eye-blink" cx="314" cy="135" r="4" fill="#1E1E1E"/>
            <path d="M285 150 Q300 164 315 150" fill="none" stroke="#1E1E1E" stroke-width="3" stroke-linecap="round"/>
            <g class="anim-wave-r">
              <path d="M338 205 Q378 165 385 135" fill="none" stroke="#FFD8B8" stroke-width="16" stroke-linecap="round"/>
              <path d="M338 205 Q378 165 385 135" fill="none" stroke="#1E1E1E" stroke-width="2.5" stroke-linecap="round"/>
              <circle cx="387" cy="130" r="10" fill="#FFD8B8" stroke="#1E1E1E" stroke-width="2.5"/>
            </g>
            <path d="M260 205 Q232 228 240 255" fill="none" stroke="#FFD8B8" stroke-width="16" stroke-linecap="round"/>
            <path d="M250 265 Q250 185 300 185 Q350 185 350 265 Z" fill="#FF8C42" stroke="#1E1E1E" stroke-width="2.5"/>
          </g>
          <rect x="130" y="262" width="340" height="82" rx="14" fill="#FFFFFF" stroke="#F3DEC9" stroke-width="2.5"/>
          <g id="live-host-badge">
            <rect x="175" y="278" width="250" height="48" rx="10" fill="#1E1E1E"/>
            <text id="live-host-name" x="300" y="308" text-anchor="middle" font-family="Georgia, serif" font-size="18" font-weight="bold" fill="#FF8C42">
              HOST: ${n.toUpperCase()}
            </text>
          </g>
        </svg>
      </div>
    `;
    tEl.innerHTML = `
      <div>
        <div class="eyebrow">HOST CHECK-IN</div>
        <h2 class="stage-title">Your Party Awaits!</h2>
        <p class="story-copy">
          Your friends are already on their way! Type your name below to put it on your Party Host badge.
        </p>
        <div class="name-input-wrap">
          <label for="learner-name">Host Name</label>
          <input id="learner-name" class="name-input" type="text" value="${n}" oninput="updateName(this.value)" placeholder="Sia" />
        </div>
      </div>
      <div class="status-note">Watch your badge update on the left, then click "Let's Go →"!</div>
    `;
  }

  // PARTY QUIZ (Recap Mini-Game)
  else if (stageKey === "recap") {
    const doneCount = state.matchedPairs.length;
    const allDone = doneCount === 3;
    vEl.innerHTML = `
      <div class="scene-box">
        <div id="recap-banner" class="svg-banner-card">
          ${buildRecapBannerSvg()}
        </div>
        <div id="recap-body" style="display:flex;flex-direction:column;gap:8px;flex:1;justify-content:space-between;">
          ${buildRecapBody()}
        </div>
      </div>
    `;
    tEl.innerHTML = `
      <div>
        <div class="eyebrow">PARTY QUIZ</div>
        <h2 class="stage-title">Test Your Skills, ${n}! 🎉</h2>
        <p class="story-copy">
          Match each party goal on the left to its List Comprehension part on the right!
        </p>
        <p class="story-copy">
          Light all <strong>3 birthday candles</strong> on the left to complete the quiz.
        </p>
      </div>
      <div id="recap-right-status" class="status-note ${allDone ? "good" : ""}">
        ${allDone ? "✓ All 3 candles lit! Exit & Back to Welcome are unlocked!" : `Match ${3 - doneCount} more pair(s) to light the remaining candle(s).`}
      </div>
    `;
  }

  // LIST COMPREHENSION (12-Screen Path)
  else if (typeof stageKey === "string" && stageKey.startsWith("list-")) {
    const screen = LIST_SCREENS.find((s) => s.stageKey === stageKey);
    if (screen) {
      const isLast = stageKey === LIST_SCREENS[LIST_SCREENS.length - 1].stageKey;
      const summaryHtml =
        typeof screen.summary === "function"
          ? screen.summary(n)
          : screen.summary;
      vEl.innerHTML = screen.getVisual(n);
      const titleIdAttr = stageKey === "list-1" ? 'id="list1-stage-title"' : "";
      tEl.innerHTML = `
        <div>
          <div class="eyebrow">${screen.eyebrow}</div>
          <h2 ${titleIdAttr} class="stage-title">${screen.getTitle(n)}</h2>
          <p class="story-copy ${screen.summaryClass || ""}">${summaryHtml}</p>
        </div>
        ${screen.getSideVisual ? screen.getSideVisual(n) : ""}
        <div class="status-note">
          ${isLast ? 'Click "Party Quiz 🎂 →" below to test your skills!' : 'Click "Next →" below to continue.'}
        </div>
      `;
    }
  }

  state.renderedViewKey = viewKey;
  playStageEntrance();
}

backBtn.addEventListener("click", () => {
  clearTransientAnims();
  state.navDirection = -1;
  if (state.view === "host" || state.view === "recap") {
    state.view = "welcome";
    render();
    return;
  }
  if (state.view === "lesson" && state.activeLesson) {
    const stepIdx = state.lessonSteps[state.activeLesson] || 0;
    if (stepIdx > 0) {
      state.lessonSteps[state.activeLesson] = stepIdx - 1;
      render();
    } else {
      state.view = "welcome";
      render();
    }
  }
});

render();