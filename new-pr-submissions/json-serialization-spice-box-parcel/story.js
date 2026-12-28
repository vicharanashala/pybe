// The Spice Box Parcel — Story-first JSON Serialization (json.dumps / json.loads)
// Offline, local-only, zero external requests, zero points/XP/stars/badges/ranks.

(function () {
  const STORAGE_KEY = "pybe-spice-box-parcel-v1";
  const TOTAL_STEPS = 6;

  const STEP_META = [
    { id: 1, short: "Kitchen Shelf" },
    { id: 2, short: "Courier" },
    { id: 3, short: "Pack Box" },
    { id: 4, short: "Unpack" },
    { id: 5, short: "Python Rule" },
    { id: 6, short: "Sandbox" },
  ];

  const DEFAULT_SHELF = {
    turmeric: "2 spoons",
    panch_phoron: "1 spoon",
    roasted_cumin: "1 spoon",
    dalma_tray: {
      mustard_seeds: "1 spoon",
      curry_leaves: "8 leaves",
      red_chili: "2 pods",
    },
  };

  const QUESTIONS = {
    q1: {
      id: "q1",
      label: "Question 1 of 3",
      prompt:
        "Why can’t live spice jars (Python dicts in memory) travel inside a flat text file or across a network as-is?",
      options: [
        {
          key: "A",
          text: "Because text files can only store numbers, never words or spice names.",
          correct: false,
          feedback:
            "Text files store words easily — the catch is that they cannot hold live nested objects directly in memory.",
        },
        {
          key: "B",
          text: "Because files and networks carry flat text characters, not live nested objects sitting in memory.",
          correct: true,
          feedback:
            "Exactly! Just like the courier refuses loose jars on an open wooden tray, files and networks need a flat text format first.",
        },
        {
          key: "C",
          text: "Because a shelf with three jars is too large for Python to hold.",
          correct: false,
          feedback:
            "Size isn’t the problem here — Python holds huge shelves comfortably. The issue is the shape needed for travel.",
        },
      ],
    },
    q2: {
      id: "q2",
      label: "Question 2 of 3",
      prompt:
        "When the taped parcel lands on your Hyderabad hostel desk, can you immediately scoop turmeric out of the taped box?",
      options: [
        {
          key: "A",
          text: "Yes — reading the flat shipping label automatically pulls out the turmeric jar.",
          correct: false,
          feedback:
            "Not yet! A flat checklist printed on cardboard is just text — you can’t scoop a spoon from ink.",
        },
        {
          key: "B",
          text: "No — you have to throw the parcel away and buy brand-new jars in Hyderabad.",
          correct: false,
          feedback:
            "Good news: every spoon and the nested dalma_tray stayed intact inside. You just need to unpack it.",
        },
        {
          key: "C",
          text: "No — it is still sealed flat text; you have to unpack it back into a live shelf first.",
          correct: true,
          feedback:
            "Right! Packing prepares the shelf to travel; unpacking restores the live jars and nested dalma_tray for cooking.",
        },
      ],
    },
    q3: {
      id: "q3",
      label: "Question 3 of 3",
      prompt:
        "After box = json.dumps(shelf), can you run box[\"turmeric\"] directly?",
      options: [
        {
          key: "A",
          text: "Yes — box still behaves just like the original dictionary.",
          correct: false,
          feedback:
            "Try the proof toggle on the left: box is a str now, so Python raises TypeError when you index it with \"turmeric\".",
        },
        {
          key: "B",
          text: "No — box is now a flat string, so you must unpack it with json.loads(box) first.",
          correct: true,
          feedback:
            "Spot on! json.loads(box) turns the flat JSON string back into a live dictionary where [\"turmeric\"] returns \"2 spoons\".",
        },
        {
          key: "C",
          text: "No — json.dumps permanently deletes nested dictionaries like dalma_tray.",
          correct: false,
          feedback:
            "dalma_tray is safely preserved inside the JSON string — unpacking restores every nested key and value.",
        },
      ],
    },
  };

  function cloneShelf(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    const fallback = {
      step: 1,
      answers: {},
      triedOpen: false,
      packed: false,
      unpacked: false,
      proofMode: "direct",
    };
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      const step = Number.isInteger(parsed.step)
        ? Math.max(1, Math.min(TOTAL_STEPS, parsed.step))
        : 1;
      return {
        ...fallback,
        step,
        answers:
          parsed.answers && typeof parsed.answers === "object"
            ? parsed.answers
            : {},
        triedOpen: parsed.triedOpen === true,
        packed: parsed.packed === true,
        unpacked: parsed.unpacked === true,
        proofMode: parsed.proofMode === "loaded" ? "loaded" : "direct",
      };
    } catch {
      return fallback;
    }
  }

  const state = loadState();
  let sandboxShelf = cloneShelf(DEFAULT_SHELF);
  let sandboxStage = "edit"; // edit | packed | shipped | unpacked
  let sandboxPackedText = JSON.stringify(sandboxShelf);
  let sandboxUnpacked = null;
  let newSpiceName = "";
  let newSpiceQty = "";
  let lastRenderedStep = null;
  let toastTimer = null;

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          step: state.step,
          answers: state.answers,
          triedOpen: state.triedOpen,
          packed: state.packed,
          unpacked: state.unpacked,
          proofMode: state.proofMode,
        }),
      );
    } catch {
      // Optional local persistence only; ignore storage denial.
    }
  }

  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, (ch) => {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      }[ch];
    });
  }

  function showToast(message) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
  }

  function art() {
    return window.SPICE_ILLUSTRATIONS;
  }

  function isQuizSolved(qId) {
    const chosenKey = state.answers[qId];
    const question = QUESTIONS[qId];
    if (!chosenKey || !question) return false;
    return question.options.some((opt) => opt.key === chosenKey && opt.correct);
  }

  function renderNav() {
    const nav = document.getElementById("step-nav");
    if (!nav) return;
    nav.innerHTML = STEP_META.map((item) => {
      const isCurrent = item.id === state.step;
      const done =
        (item.id === 2 && isQuizSolved("q1")) ||
        (item.id === 3 && isQuizSolved("q2")) ||
        (item.id === 5 && isQuizSolved("q3")) ||
        item.id < state.step;
      return `<button
        type="button"
        class="step-chip${done ? " done" : ""}"
        data-goto="${item.id}"
        ${isCurrent ? 'aria-current="step"' : ""}
        aria-label="Step ${item.id}: ${esc(item.short)}"
      >
        <span class="step-num">${item.id}</span>
        <span class="step-label">${esc(item.short)}</span>
      </button>`;
    }).join("");

    nav.querySelectorAll("[data-goto]").forEach((btn) => {
      btn.addEventListener("click", () => goToStep(Number(btn.dataset.goto)));
    });
  }

  function renderQuiz(qId) {
    const q = QUESTIONS[qId];
    const chosenKey = state.answers[qId];
    const chosenOpt = q.options.find((opt) => opt.key === chosenKey);
    const solved = Boolean(chosenOpt && chosenOpt.correct);

    return `<section class="quiz-card" aria-label="${esc(q.label)}">
      <div class="quiz-kicker">
        <span>${esc(q.label)} · Check your intuition</span>
        <span class="quiz-badge${solved ? " solved" : ""}">${solved ? "✓ Got it" : "Retry anytime"}</span>
      </div>
      <p class="quiz-question">${esc(q.prompt)}</p>
      <div class="quiz-options">
        ${q.options
          .map((opt) => {
            const isSelected = chosenKey === opt.key;
            const cls = isSelected
              ? opt.correct
                ? " correct"
                : " wrong"
              : "";
            return `<button
              type="button"
              class="quiz-option${cls}"
              data-quiz="${esc(qId)}"
              data-opt="${esc(opt.key)}"
              aria-pressed="${isSelected}"
            >
              <span class="opt-key">${esc(opt.key)}</span>
              <span>${esc(opt.text)}</span>
            </button>`;
          })
          .join("")}
      </div>
      ${
        chosenOpt
          ? `<div class="quiz-feedback ${chosenOpt.correct ? "correct" : "wrong"}" role="status">
              <strong>${chosenOpt.correct ? "That’s it:" : "Not quite — try another:"}</strong>
              ${esc(chosenOpt.feedback)}
            </div>`
          : ""
      }
    </section>`;
  }

  function shelfCardsHtml(shelfObj) {
    const entries = Object.entries(shelfObj);
    const topItems = entries.filter(([k]) => k !== "dalma_tray");
    const tray = shelfObj.dalma_tray || {};
    return `<div class="shelf-list">
      ${topItems
        .map(
          ([k, v]) => `<div class="shelf-item">
            <strong>${esc(k)}</strong>
            <span>${esc(v)}</span>
          </div>`,
        )
        .join("")}
      <div class="shelf-item nested">
        <strong>dalma_tray</strong>
        <div class="nested-pills">
          ${Object.entries(tray)
            .map(
              ([k, v]) =>
                `<span class="nested-pill"><code>${esc(k)}</code>: ${esc(v)}</span>`,
            )
            .join("")}
        </div>
      </div>
    </div>`;
  }

  function pythonLiteral(obj) {
    const lines = ["shelf = {"];
    for (const [key, val] of Object.entries(obj)) {
      if (key === "dalma_tray" && val && typeof val === "object") {
        lines.push('    "dalma_tray": {');
        for (const [ik, iv] of Object.entries(val)) {
          lines.push(`        ${JSON.stringify(ik)}: ${JSON.stringify(iv)},`);
        }
        lines.push("    },");
      } else {
        lines.push(`    ${JSON.stringify(key)}: ${JSON.stringify(val)},`);
      }
    }
    lines.push("}");
    return lines.join("\n");
  }

  function buildPythonSnippet(shelfObj) {
    return [
      "import json",
      "",
      pythonLiteral(shelfObj),
      "",
      "box = json.dumps(shelf)",
      'print("Packed:", box)',
      "unpacked = json.loads(box)",
      'print("Unpacked turmeric:", unpacked["turmeric"])',
      'print("Same shelf?", unpacked == shelf)',
    ].join("\n");
  }

  function pagerHtml() {
    const prevDisabled = state.step <= 1 ? "disabled" : "";
    const nextLabel =
      state.step < TOTAL_STEPS
        ? `Next: ${STEP_META[state.step].short} →`
        : "Replay from start ↺";
    return `<nav class="pager" aria-label="Screen navigation">
      <button type="button" class="button secondary" id="btn-prev" ${prevDisabled}>← Previous</button>
      <div class="pager-info">
        Screen <strong>${state.step}</strong> of ${TOTAL_STEPS} · Use <kbd>←</kbd> <kbd>→</kbd> keys
      </div>
      <button type="button" class="button primary" id="btn-next">${esc(nextLabel)}</button>
    </nav>`;
  }

  function screen1Html() {
    return `<section class="screen">
      <div class="spread spread-hero">
        <div class="spread-col">
          <div class="eyebrow"><span class="sun-dot" aria-hidden="true"></span> JSON SERIALIZATION · STORY FIRST</div>
          <h1 class="hero-title">Jejema’s spice shelf <em>can’t walk</em> to Hyderabad.</h1>
          <p class="lead">
            You just moved into a hostel in Hyderabad, 1,050 km from home in Bhubaneswar.
            Jejema (Grandma) wants to send her exact kitchen shelf — three spice jars plus her nested
            <code>dalma_tray</code> — without spilling a single mustard seed.
          </p>
          <div class="btn-row">
            <button type="button" class="button primary" data-action="start-story">Visit the courier →</button>
            <button type="button" class="button secondary" data-goto="6">Jump to sandbox</button>
          </div>
          <p class="muted-note">6 short screens (~2–3 min) · 3 quick checks · No scores, stars, or sign-in · Works offline.</p>
        </div>

        <div class="feature-card tilted">
          <div class="feature-top">
            <span>THE KITCHEN SHELF</span>
            <span>BBSR → HYD</span>
          </div>
          <div class="svg-frame">${art().kitchenShelfSvg()}</div>
          <div class="feature-meta">
            <div class="meta-stat">
              <span class="meta-badge" aria-hidden="true">3</span>
              <div>
                <strong>Top-level spice jars</strong>
                <small>turmeric · panch_phoron · roasted_cumin</small>
              </div>
            </div>
            <div class="meta-stat">
              <span class="meta-badge" aria-hidden="true">{}</span>
              <div>
                <strong>1 nested dalma_tray</strong>
                <small>mustard_seeds · curry_leaves · red_chili</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="hero-journey-strip" aria-label="Journey overview">
        <div class="mini-card">
          <span class="mini-num">01</span>
          <div>
            <strong>Why open shelves fail</strong>
            <p>Live objects in memory cannot slip through a flat file or network wire.</p>
          </div>
        </div>
        <div class="mini-card">
          <span class="mini-num">02</span>
          <div>
            <strong>Pack, ship &amp; unpack</strong>
            <p>Fold the nested shelf into one flat text string, then restore it intact.</p>
          </div>
        </div>
        <div class="mini-card">
          <span class="mini-num">03</span>
          <div>
            <strong>Reveal the Python rule</strong>
            <p>Meet <code>json.dumps</code> &amp; <code>json.loads</code> only after the story clicks.</p>
          </div>
        </div>
      </div>
    </section>`;
  }

  function screen2Html() {
    return `<section class="screen">
      <div class="spread">
        <div class="spread-col">
          <div class="feature-card">
            <div class="feature-top">
              <span>BHUBANESWAR COURIER DESK</span>
              <span>LIVE vs FLAT</span>
            </div>
            <div class="svg-frame${state.triedOpen ? " bump" : ""}" id="courier-svg-frame">${art().courierSvg(state.triedOpen)}</div>
            <div class="btn-row" style="margin-top: 12px;">
              <button type="button" class="button ${state.triedOpen ? "secondary" : "primary"}" id="btn-try-open">
                ${state.triedOpen ? "Try handing over again" : "Try handing over the open shelf"}
              </button>
            </div>
            ${
              state.triedOpen
                ? `<div class="status-strip err" role="status" style="margin-top: 10px;">
                    <strong>Courier shakes his head:</strong> “I can’t stack loose jars in a truck — spices will scatter everywhere! Pack everything into one sealed, labeled parcel first.”
                  </div>`
                : `<div class="compare-pair" style="margin-top: 12px;">
                    <div class="compare-tile">
                      <strong>Live shelf in memory</strong>
                      <p>Separate jars plus a nested tray sitting together in one Python room.</p>
                    </div>
                    <div class="compare-tile">
                      <strong>File or network pipe</strong>
                      <p>Accepts only a single flat stream of text characters.</p>
                    </div>
                  </div>`
            }
          </div>
        </div>

        <div class="spread-col">
          <div>
            <div class="eyebrow"><span class="sun-dot" aria-hidden="true"></span> STEP 2 · THE PROBLEM</div>
            <h2 class="screen-title">The courier says no.</h2>
            <p class="lead">
              A dictionary in Python is a live shelf in RAM: nested trays, pointers, and compartments.
              A text file or network message doesn’t have wooden shelves — it can only carry a flat string of characters.
            </p>
          </div>
          ${renderQuiz("q1")}
        </div>
      </div>
    </section>`;
  }

  function screen3Html() {
    const flatJson = JSON.stringify(DEFAULT_SHELF);
    return `<section class="screen">
      <div class="spread">
        <div class="spread-col">
          <div class="feature-card">
            <div class="feature-top">
              <span>PACKING TABLE · BHUBANESWAR</span>
              <span>${state.packed ? "SEALED" : "OPEN"}</span>
            </div>
            <div class="svg-frame">${state.packed ? art().sealedParcelSvg() : art().kitchenShelfSvg()}</div>
            <div class="btn-row" style="margin-top: 12px;">
              <button type="button" class="button ${state.packed ? "secondary" : "primary"}" id="btn-pack-toggle">
                ${state.packed ? "Peek back at open shelf" : "Pack into a flat checklist"}
              </button>
            </div>
            ${
              state.packed
                ? `<div style="margin-top: 12px;">
                    <div class="code-header">
                      <span>Flat text shipping label</span>
                      <span>double quotes</span>
                    </div>
                    <pre class="code-box compact">${esc(flatJson)}</pre>
                    <p class="muted-note" style="margin-top: 8px;">Notice how even the nested <code>dalma_tray</code> folded cleanly inside one flat line of text.</p>
                  </div>`
                : `<p class="muted-note" style="margin-top: 10px;">Click <strong>Pack into a flat checklist</strong> to fold all 3 jars and the nested <code>dalma_tray</code> into one taped parcel.</p>`
            }
          </div>
        </div>

        <div class="spread-col">
          <div>
            <div class="eyebrow"><span class="sun-dot" aria-hidden="true"></span> STEP 3 · SERIALIZING</div>
            <h2 class="screen-title">One sealed box, one flat label.</h2>
            <p class="lead">
              Packing turns nested live data into a portable flat string — safe to save in a file or send across
              1,050 km. On the road, it’s just sealed text with double-quoted labels.
            </p>
          </div>
          <div class="svg-frame">${art().routeCardSvg(state.packed)}</div>
          ${renderQuiz("q2")}
        </div>
      </div>
    </section>`;
  }

  function screen4Html() {
    return `<section class="screen">
      <div class="spread">
        <div class="spread-col">
          <div class="feature-card">
            <div class="feature-top">
              <span>${state.unpacked ? "HYDERABAD HOSTEL DESK" : "PARCEL JUST ARRIVED"}</span>
              <span>${state.unpacked ? "RESTORED" : "TAPED"}</span>
            </div>
            <div class="svg-frame">${state.unpacked ? art().hostelDeskSvg() : art().sealedParcelSvg()}</div>
            <div class="btn-row" style="margin-top: 12px;">
              <button type="button" class="button ${state.unpacked ? "secondary" : "primary"}" id="btn-unpack-toggle">
                ${state.unpacked ? "Re-tape the parcel" : "Unpack the parcel"}
              </button>
            </div>
            ${
              state.unpacked
                ? `<div class="status-strip ok" role="status" style="margin-top: 10px;">
                    <strong>Exact match!</strong> Every jar and the nested <code>dalma_tray</code> unfolded right back onto your hostel desk.
                  </div>`
                : `<div class="status-strip" role="status" style="margin-top: 10px;">
                    The parcel made the trip from Bhubaneswar. Open it to turn flat text back into live spice jars.
                  </div>`
            }
          </div>
        </div>

        <div class="spread-col">
          <div>
            <div class="eyebrow"><span class="sun-dot" aria-hidden="true"></span> STEP 4 · DESERIALIZING</div>
            <h2 class="screen-title">Same shelf, 1,050 km later.</h2>
            <p class="lead">
              Unpacking reverses the pack step: you read the flat text label and rebuild the exact nested jars
              in memory — ready to scoop turmeric straight out for evening dalma.
            </p>
          </div>

          <div class="card">
            <div class="code-header">
              <span>${state.unpacked ? "Rebuilt shelf in Hyderabad" : "Inside the sealed parcel"}</span>
              <span>${state.unpacked ? "live dict" : "waiting to unpack"}</span>
            </div>
            ${
              state.unpacked
                ? shelfCardsHtml(DEFAULT_SHELF)
                : `<pre class="code-box compact">${esc(JSON.stringify(DEFAULT_SHELF))}</pre>`
            }
          </div>

          <div class="compare-pair">
            <div class="compare-tile">
              <strong>Flat text for travel</strong>
              <p>Safe inside files, APIs, and courier trucks — but you can’t index keys yet.</p>
            </div>
            <div class="compare-tile highlight">
              <strong>Live shelf for cooking</strong>
              <p>Unpacked in memory so you can grab <code>turmeric</code> or peek inside <code>dalma_tray</code>.</p>
            </div>
          </div>
        </div>
      </div>
    </section>`;
  }

  function screen5Html() {
    const isLoaded = state.proofMode === "loaded";
    return `<section class="screen">
      <div class="spread">
        <div class="spread-col">
          <div>
            <div class="eyebrow"><span class="sun-dot" aria-hidden="true"></span> STEP 5 · FIRST SYNTAX REVEAL</div>
            <h2 class="screen-title">The rule behind <code>json.dumps</code> &amp; <code>json.loads</code>.</h2>
            <p class="lead">
              Now put Python names on what you just watched. Both helpers end in <strong><code>s</code></strong> for
              <strong>s</strong>tring — packing to a string and unpacking from a string.
            </p>
          </div>

          <div class="mirror-grid">
            <div class="mirror-card highlight">
              <span class="mirror-label">Story: Pack the parcel</span>
              <pre>box = json.dump<span class="s-highlight">s</span>(shelf)</pre>
              <p>Turns the live nested dictionary into one flat JSON <strong>s</strong>tring.</p>
            </div>
            <div class="mirror-card">
              <span class="mirror-label">Story: Unpack on desk</span>
              <pre>desk = json.load<span class="s-highlight">s</span>(box)</pre>
              <p>Turns that flat JSON <strong>s</strong>tring back into a live dictionary.</p>
            </div>
          </div>

          <div class="quote-note">
            <strong>Why double quotes <code>"..."</code>?</strong> JSON always wraps keys and text in double quotes
            (<code>"turmeric"</code>, never <code>'turmeric'</code>) so JavaScript, Python, and other languages all read the same label.
          </div>

          <div class="proof-panel">
            <div class="btn-row">
              <button type="button" class="button sm ${!isLoaded ? "primary" : "secondary"}" id="btn-proof-direct">
                Try box["turmeric"]
              </button>
              <button type="button" class="button sm ${isLoaded ? "primary" : "secondary"}" id="btn-proof-loaded">
                Try json.loads(box)["turmeric"]
              </button>
            </div>
            ${
              isLoaded
                ? `<div class="proof-out ok" role="status">
                    &gt;&gt;&gt; json.loads(box)["turmeric"]<br>
                    '2 spoons'  # unpacked to live dict first
                  </div>`
                : `<div class="proof-out err" role="status">
                    &gt;&gt;&gt; box["turmeric"]<br>
                    TypeError: string indices must be integers, not 'str'
                  </div>`
            }
          </div>
        </div>

        <div class="spread-col" style="justify-content: center;">
          ${renderQuiz("q3")}
          <div class="mnemonic-strip">
            <div class="mnemonic-pill">
              <strong>dump<span style="color:var(--orange)">s</span>()</strong> → dump to <strong>s</strong>tring
            </div>
            <div class="mnemonic-pill">
              <strong>load<span style="color:var(--orange)">s</span>()</strong> → load from <strong>s</strong>tring
            </div>
          </div>
          <div class="card">
            <div class="code-header">
              <span>Quick contrast</span>
              <span>str vs dict</span>
            </div>
            <div class="compare-pair">
              <div class="compare-tile">
                <strong>type(box)</strong>
                <p><code>&lt;class 'str'&gt;</code> — flat text you save or send.</p>
              </div>
              <div class="compare-tile highlight">
                <strong>type(json.loads(box))</strong>
                <p><code>&lt;class 'dict'&gt;</code> — live nested shelf you index.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>`;
  }

  function screen6Html() {
    const topEntries = Object.entries(sandboxShelf).filter(
      ([k]) => k !== "dalma_tray",
    );
    const trayEntries = Object.entries(sandboxShelf.dalma_tray || {});
    const isPacked = ["packed", "shipped", "unpacked"].includes(sandboxStage);
    const isShipped = ["shipped", "unpacked"].includes(sandboxStage);
    const isUnpacked = sandboxStage === "unpacked";
    const equalCheck =
      isUnpacked &&
      JSON.stringify(sandboxUnpacked) === JSON.stringify(sandboxShelf);

    return `<section class="screen">
      <div class="spread">
        <div class="spread-col">
          <div>
            <div class="eyebrow"><span class="sun-dot" aria-hidden="true"></span> STEP 6 · INTERACTIVE SANDBOX</div>
            <h2 class="screen-title">Pack, ship &amp; unpack your own shelf.</h2>
            <p class="lead" style="margin-top: 8px; font-size: 14.5px;">
              Tweak a spice quantity or add one more jar, then run the full <code>BBSR → HYD</code> round-trip.
            </p>
          </div>

          <div class="card" style="display: grid; gap: 12px;">
            <div class="sandbox-grid">
              ${topEntries
                .map(
                  ([key, val]) => `<div class="spice-field">
                    <label for="spice-${esc(key)}">${esc(key)}</label>
                    <input id="spice-${esc(key)}" data-spice="${esc(key)}" type="text" value="${esc(val)}">
                  </div>`,
                )
                .join("")}
              ${trayEntries
                .map(
                  ([key, val]) => `<div class="spice-field">
                    <label for="tray-${esc(key)}">dalma_tray.${esc(key)}</label>
                    <input id="tray-${esc(key)}" data-tray="${esc(key)}" type="text" value="${esc(val)}">
                  </div>`,
                )
                .join("")}
            </div>

            <form class="add-spice-row" id="add-spice-form">
              <div class="spice-field">
                <label for="new-spice-name">Add spice key</label>
                <input id="new-spice-name" type="text" placeholder="e.g. cardamom" value="${esc(newSpiceName)}">
              </div>
              <div class="spice-field">
                <label for="new-spice-qty">Quantity</label>
                <input id="new-spice-qty" type="text" placeholder="e.g. 4 pods" value="${esc(newSpiceQty)}">
              </div>
              <button type="submit" class="button secondary sm">Add jar</button>
            </form>

            <div class="btn-row">
              <button type="button" class="button primary" id="btn-run-roundtrip">
                Pack → Ship → Unpack
              </button>
              <button type="button" class="button secondary sm" id="btn-step-pack">1. Pack</button>
              <button type="button" class="button secondary sm" id="btn-step-ship">2. Ship</button>
              <button type="button" class="button secondary sm" id="btn-step-unpack">3. Unpack</button>
              <button type="button" class="button secondary sm" id="btn-reset-shelf">Reset</button>
            </div>

            <div class="stage-pills" aria-label="Round-trip status">
              <div class="stage-pill${isPacked ? (isShipped ? " done" : " active") : ""}">1. Packed (dumps)</div>
              <div class="stage-pill${isShipped ? (isUnpacked ? " done" : " active") : ""}">2. Shipped (BBSR→HYD)</div>
              <div class="stage-pill${isUnpacked ? " done" : ""}">3. Unpacked (loads)</div>
            </div>

            <div class="svg-frame">${art().routeCardSvg(isShipped)}</div>
          </div>
        </div>

        <div class="spread-col">
          <div class="card">
            <div class="code-header">
              <span>Copyable Python snippet</span>
              <button type="button" class="button secondary sm" id="btn-copy-py">Copy Python</button>
            </div>
            <pre class="code-box compact nowrap" id="python-snippet">${esc(buildPythonSnippet(sandboxShelf))}</pre>
            <p class="muted-note" style="margin-top: 8px;">Run locally with any standard Python 3 — zero extra packages needed.</p>
          </div>

          <div class="card sandbox-outputs">
            <div>
              <div class="code-header">
                <span>Live JSON string</span>
                <span>json.dumps(shelf)</span>
              </div>
              <pre class="code-box compact" id="sandbox-json">${esc(sandboxPackedText)}</pre>
            </div>
            ${
              isUnpacked && sandboxUnpacked
                ? `<div>
                    <div class="code-header">
                      <span>Rebuilt shelf in Hyderabad</span>
                      <span>${equalCheck ? "unpacked == shelf ✓" : "check values"}</span>
                    </div>
                    ${shelfCardsHtml(sandboxUnpacked)}
                  </div>`
                : `<p class="muted-note" style="margin-top: 0;">Click <strong>Pack → Ship → Unpack</strong> to rebuild the live Hyderabad shelf here.</p>`
            }
          </div>

          <div class="takeaway-card">
            <h3>3-line story takeaway</h3>
            <ol class="takeaway-list">
              <li>Live Python dicts stay in memory like spice jars on a shelf — they cannot travel flat as-is.</li>
              <li><code>json.dumps(shelf)</code> packs nested data into a flat double-quoted JSON string; <code>json.loads(text)</code> unpacks it back.</li>
              <li>Always unpack before indexing — and follow the trailing <strong><code>s</code></strong> for <strong>s</strong>trings.</li>
            </ol>
            <div class="btn-row" style="margin-top: 12px;">
              <button type="button" class="button primary sm" id="btn-replay">Replay story ↺</button>
              <button type="button" class="button secondary sm" id="btn-reset-progress">Clear saved answers</button>
            </div>
          </div>
        </div>
      </div>
    </section>`;
  }

  function render() {
    renderNav();
    const main = document.getElementById("story-main");
    if (!main) return;
    let body = "";
    if (state.step === 1) body = screen1Html();
    else if (state.step === 2) body = screen2Html();
    else if (state.step === 3) body = screen3Html();
    else if (state.step === 4) body = screen4Html();
    else if (state.step === 5) body = screen5Html();
    else body = screen6Html();

    const stepChanged = lastRenderedStep !== state.step;
    lastRenderedStep = state.step;
    if (stepChanged) {
      body = body.replace('<section class="screen">', '<section class="screen screen-enter">');
    }
    main.innerHTML = body + pagerHtml();
    wireEvents(main);
  }

  function goToStep(nextStep) {
    const clamped = Math.max(1, Math.min(TOTAL_STEPS, nextStep));
    if (clamped === state.step) return;
    state.step = clamped;
    saveState();
    render();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function replayStory() {
    state.step = 1;
    state.triedOpen = false;
    state.packed = false;
    state.unpacked = false;
    saveState();
    render();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function updateLiveSandboxOutputs() {
    sandboxPackedText = JSON.stringify(sandboxShelf);
    const jsonEl = document.getElementById("sandbox-json");
    if (jsonEl) jsonEl.textContent = sandboxPackedText;
    const pyEl = document.getElementById("python-snippet");
    if (pyEl) pyEl.textContent = buildPythonSnippet(sandboxShelf);
  }

  function copyText(text, button) {
    const finish = () => {
      if (button) {
        button.textContent = "Copied ✓";
        button.classList.add("copied");
        setTimeout(() => {
          button.textContent = "Copy Python";
          button.classList.remove("copied");
        }, 1800);
      }
      showToast("Python snippet copied.");
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(finish).catch(() => fallbackCopy(text, finish));
    } else {
      fallbackCopy(text, finish);
    }
  }

  function fallbackCopy(text, onDone) {
    const prevFocus = document.activeElement;
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
      onDone();
    } catch {
      showToast("Select the snippet and press Ctrl+C to copy.");
    } finally {
      document.body.removeChild(area);
      prevFocus?.focus?.();
    }
  }

  function wireEvents(root) {
    root.querySelectorAll("[data-goto]").forEach((btn) => {
      btn.addEventListener("click", () => goToStep(Number(btn.dataset.goto)));
    });
    root.querySelector('[data-action="start-story"]')?.addEventListener("click", () => goToStep(2));

    root.querySelector("#btn-prev")?.addEventListener("click", () => goToStep(state.step - 1));
    root.querySelector("#btn-next")?.addEventListener("click", () => {
      if (state.step < TOTAL_STEPS) goToStep(state.step + 1);
      else replayStory();
    });

    root.querySelectorAll("[data-quiz]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const qId = btn.dataset.quiz;
        const optKey = btn.dataset.opt;
        state.answers[qId] = optKey;
        if (qId === "q3") {
          state.proofMode = optKey === "B" ? "loaded" : "direct";
        }
        saveState();
        render();
      });
    });

    root.querySelector("#btn-try-open")?.addEventListener("click", () => {
      state.triedOpen = true;
      saveState();
      render();
    });

    root.querySelector("#btn-pack-toggle")?.addEventListener("click", () => {
      state.packed = !state.packed;
      saveState();
      render();
    });

    root.querySelector("#btn-unpack-toggle")?.addEventListener("click", () => {
      state.unpacked = !state.unpacked;
      saveState();
      render();
    });

    root.querySelector("#btn-proof-direct")?.addEventListener("click", () => {
      state.proofMode = "direct";
      saveState();
      render();
    });
    root.querySelector("#btn-proof-loaded")?.addEventListener("click", () => {
      state.proofMode = "loaded";
      saveState();
      render();
    });

    // Screen 6 sandbox
    root.querySelectorAll("[data-spice]").forEach((input) => {
      input.addEventListener("input", () => {
        sandboxShelf[input.dataset.spice] = input.value;
        sandboxStage = "edit";
        sandboxUnpacked = null;
        updateLiveSandboxOutputs();
      });
    });
    root.querySelectorAll("[data-tray]").forEach((input) => {
      input.addEventListener("input", () => {
        sandboxShelf.dalma_tray[input.dataset.tray] = input.value;
        sandboxStage = "edit";
        sandboxUnpacked = null;
        updateLiveSandboxOutputs();
      });
    });
    root.querySelector("#new-spice-name")?.addEventListener("input", (e) => {
      newSpiceName = e.target.value;
    });
    root.querySelector("#new-spice-qty")?.addEventListener("input", (e) => {
      newSpiceQty = e.target.value;
    });
    root.querySelector("#add-spice-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const rawKey = newSpiceName.trim().toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "");
      const qty = newSpiceQty.trim() || "1 pinch";
      if (!rawKey) {
        showToast("Enter a spice name like cardamom.");
        return;
      }
      if (rawKey === "dalma_tray") {
        showToast("dalma_tray is the nested tray — pick another jar name.");
        return;
      }
      sandboxShelf[rawKey] = qty;
      newSpiceName = "";
      newSpiceQty = "";
      sandboxPackedText = JSON.stringify(sandboxShelf);
      sandboxStage = "edit";
      sandboxUnpacked = null;
      showToast(`Added ${rawKey}.`);
      render();
    });

    root.querySelector("#btn-step-pack")?.addEventListener("click", () => {
      sandboxPackedText = JSON.stringify(sandboxShelf);
      sandboxStage = "packed";
      sandboxUnpacked = null;
      render();
    });
    root.querySelector("#btn-step-ship")?.addEventListener("click", () => {
      sandboxPackedText = JSON.stringify(sandboxShelf);
      sandboxStage = "shipped";
      sandboxUnpacked = null;
      render();
    });
    root.querySelector("#btn-step-unpack")?.addEventListener("click", () => {
      sandboxPackedText = JSON.stringify(sandboxShelf);
      sandboxUnpacked = JSON.parse(sandboxPackedText);
      sandboxStage = "unpacked";
      render();
    });
    root.querySelector("#btn-run-roundtrip")?.addEventListener("click", () => {
      sandboxPackedText = JSON.stringify(sandboxShelf);
      sandboxUnpacked = JSON.parse(sandboxPackedText);
      sandboxStage = "unpacked";
      showToast("Packed, shipped BBSR → HYD, and unpacked intact.");
      render();
    });
    root.querySelector("#btn-reset-shelf")?.addEventListener("click", () => {
      sandboxShelf = cloneShelf(DEFAULT_SHELF);
      sandboxPackedText = JSON.stringify(sandboxShelf);
      sandboxUnpacked = null;
      sandboxStage = "edit";
      newSpiceName = "";
      newSpiceQty = "";
      render();
    });

    root.querySelector("#btn-copy-py")?.addEventListener("click", (e) => {
      copyText(buildPythonSnippet(sandboxShelf), e.currentTarget);
    });
    root.querySelector("#btn-replay")?.addEventListener("click", replayStory);
    root.querySelector("#btn-reset-progress")?.addEventListener("click", () => {
      state.answers = {};
      state.triedOpen = false;
      state.packed = false;
      state.unpacked = false;
      state.proofMode = "direct";
      saveState();
      showToast("Saved story answers cleared.");
      render();
    });
  }

  document.getElementById("brand-home")?.addEventListener("click", () => goToStep(1));

  document.addEventListener("keydown", (event) => {
    const tag = event.target?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (event.key === "ArrowRight" && state.step < TOTAL_STEPS) {
      event.preventDefault();
      goToStep(state.step + 1);
    } else if (event.key === "ArrowLeft" && state.step > 1) {
      event.preventDefault();
      goToStep(state.step - 1);
    }
  });

  render();
})();
