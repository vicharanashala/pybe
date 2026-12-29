import { CHAPTERS, CHEATS } from "./lessons.js";
import { createRunner } from "./runner.js";
import { quiz } from "./game.js";
const RITUS = await (await fetch("data/ritus.json")).text();
const runner = createRunner(), main = document.getElementById("main");
const NOTE = "Ritu Club and Asha are fictional. Seasonal content is simplified from one talk on ritucharya. Educational, not medical advice.";
const ART = {
  phone: "M20 7q12-2 25 0l-1 50q-12 2-24 0zM28 50h8", file: "M15 7h23l12 13-1 37H16zM37 8l1 13h11M23 33h18M23 43h15",
  laptop: "M13 14h39l-1 29H14zM5 51q27 5 55 0l-7-7H12z", tree: "M32 9v17M14 42V27h37v15M9 43h11v11H9zM45 43h12v11H45zM25 7h14",
  table: "M8 12q24-2 49 1l-1 40H9zM8 26h48M9 40h47M25 13v40", torn: "M15 7h33l1 20-9 4 8 7-10 5 7 14H16zM23 19h17",
  report: "M14 7h36v50H14zM23 45V34M32 45V23M41 45V29" };
function h(tag, props, ...kids) {
  const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e;
}
const btn = (label, onclick, className = "") => h("button", { type: "button", onclick, className }, label);
function art(names) {
  const span = h("div", {});
  span.innerHTML = names.map((n) => `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="${ART[n]}"/></svg>`).join("");
  return span;
}
const store = {
  get(k) { try { return localStorage.getItem("rituclub2:" + k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem("rituclub2:" + k, v); } catch {} } };
const card = (title, ...kids) => h("section", { className: "card" }, h("h2", {}, title), ...kids);
const shuffled = (list) => list.map((x, i) => [(i * 3 + 1) % 7, x]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);

let queue = Promise.resolve();
const run = (code, check, files) => (queue = queue.then(async () => {
  const r = await runner.run({ code, check, files: { "ritus.json": RITUS, ...files } });
  return r.failed ? { output: "", error: "Python did not finish. Try again.", checks: [], files: {} } : r;
}));

function activity(a) {
  const box = h("div", {}), msg = h("p", {});
  if (a.type === "order") {
    let next = 0; const done = h("ol", {});
    box.append(h("p", {}, "Tap the journey in order."), done, ...shuffled(a.items).map((t) => btn(t, (e) => {
      if (t !== a.items[next]) return (msg.textContent = "Something happens before that.");
      next++; done.append(h("li", {}, t)); e.target.remove(); msg.textContent = next === a.items.length ? "Journey complete." : "";
    })));
  }
  if (a.type === "sort") {
    box.append(h("p", {}, "Send each item to its format."), ...a.items.map(([t, right]) => {
      const row = h("p", {}, t + " ");
      row.append(...["JSON", "CSV"].map((f) => btn(f, () => {
        if (f !== right) return (msg.textContent = "Think about the shape of: " + t);
        row.textContent = "✓ " + t + " → " + f; msg.textContent = "";
      })));
      return row;
    }));
  }
  if (a.type === "run") {
    box.append(h("p", {}, "Guess the output, then run it."));
    for (const [code, why] of a.cells) {
      const out = h("pre", {}), note = h("p", { className: "why" });
      box.append(h("pre", {}, code), btn("Run", async () => {
        out.textContent = "Running (the first run loads Python)…";
        const r = await run(code, null, {});
        out.textContent = r.output + (r.error || "");
        note.textContent = Object.keys(r.files).length ? "Why: " + why : "";
      }), out, note);
    }
  }
  if (a.type === "spot") {
    for (const [text, why] of a.files) {
      const note = h("p", {});
      box.append(h("pre", {}, text), ...a.files.map((f) => f[1]).sort().map((o) => btn(o, () => {
        if (o !== why) return (note.textContent = "Look again.");
        note.replaceChildren("✓ " + why + ". What would you do? ", ...["Stop", "Skip", "Use a default"].map((d) => btn(d, () => (note.textContent = "✓ " + why + ". You chose: " + d))));
      })), note);
    }
  }
  if (a.type === "choose") {
    const fields = a.cases.map((c) => {
      const select = h("select", { ariaLabel: c }, ...["Choose", "JSON", "CSV"].map((o) => h("option", {}, o)));
      const reason = h("textarea", { placeholder: "Your reason" });
      box.append(h("h3", {}, c), select, reason);
      return [select, reason];
    });
    box.append(btn("Compare", () => {
      msg.textContent = fields.some(([s, t]) => !s.selectedIndex || !t.value.trim())
        ? "Pick a format and give a reason for each."
        : "One view: flat timetables and sensor streams suit CSV; grouped settings suit JSON. A nested timetable could justify JSON.";
    }));
  }
  box.append(msg);
  return box;
}

function builder(c, i, result, markDone) {
  const { lines, answer, extra } = c.build, bank = shuffled([...answer, ...extra]);
  let placed = Array(answer.length).fill(null);
  try { const s = JSON.parse(store.get("build" + i)); if (s?.length === answer.length) placed = s; } catch {}
  const root = h("div", {}), hint = h("p", {});
  const put = (slot, piece) => { if (slot >= 0) { placed[slot] = piece; draw(); } };
  const code = () => { let n = 0; return lines.map((l) => l.replace(/___/g, () => placed[n++] ?? "___")).join("\n"); };
  function draw() {
    store.set("build" + i, JSON.stringify(placed));
    let n = 0;
    const view = h("div", { className: "code" });
    for (const line of lines) {
      line.split("___").forEach((part, k) => {
        if (k) {
          const slot = n++;
          view.append(h("button", { type: "button", className: "slot", ariaLabel: "Slot " + (slot + 1),
            onclick: () => put(slot, null), ondragover: (e) => e.preventDefault(),
            ondrop: (e) => { e.preventDefault(); const p = bank[e.dataTransfer.getData("text")]; if (p) put(slot, p); } }, placed[slot] || "drop here"));
        }
        view.append(part);
      });
      view.append("\n");
    }
    const pieces = h("div", { className: "bank" }, ...bank.filter((p) => !placed.includes(p)).map((p) =>
      h("button", { type: "button", draggable: true, onclick: () => put(placed.indexOf(null), p),
        ondragstart: (e) => e.dataTransfer.setData("text", String(bank.indexOf(p))) }, p)));
    root.replaceChildren(h("p", {}, "Drag or tap pieces into the slots. Tap a slot to empty it."), view, pieces);
  }
  draw();
  const go = async () => {
    if (placed.includes(null)) return (hint.textContent = "Fill every slot first.");
    hint.textContent = "Running (the first run loads Python)…";
    const r = await run(code(), c.check, c.files || {});
    hint.textContent = "";
    const ok = !r.error && r.checks.every((x) => x.ok);
    result.replaceChildren(h("pre", {}, r.output + (r.error || "")),
      ...r.checks.map((x) => h("p", {}, (x.ok ? "✓ " : "✗ ") + x.label + (x.ok ? "" : ". " + x.hint))),
      ...Object.entries(r.files).map(([n, t]) => h("details", {}, h("summary", {}, n), h("pre", {}, t))),
      h("p", {}, ok ? "Chapter done." : "Not yet. Change the pieces and run again."));
    if (ok) markDone();
  };
  return h("div", {}, root, btn("Run my code", go), btn("Reset", () => { placed.fill(null); draw(); }),
    btn("Show answer", () => { placed = [...answer]; draw(); }), hint);
}

function show() {
  const n = Math.min(+location.hash.slice(1) || 0, CHAPTERS.length), c = CHAPTERS[n - 1];
  if (location.hash === "#cheat") {
    main.replaceChildren(card("Cheat sheet", h("table", {}, ...CHEATS.map(([k, v]) => h("tr", {}, h("th", {}, k), h("td", {}, v))))), h("a", { className: "btn", href: "#0" }, "Home"), h("p", {}, NOTE));
  } else if (!c) {
    main.replaceChildren(
      card("Is our ritucharya habit actually working?", art(["phone", "file", "laptop"]), h("p", {}, "Students eat from the same mess all year, but ritucharya says food and habits should change with the season. Asha's college health club has 200 members logging how they try. Help her turn their files into an answer they can trust."), h("a", { className: "btn", href: "#1" }, "Start"), h("a", { className: "btn", href: "#cheat" }, "Cheat sheet")),
      h("h2", {}, "What you will learn"),
      h("div", { className: "grid" }, ...["Move data between programs with files", "Choose JSON or CSV with a reason", "Handle changed types and broken files"].map((t) => h("div", { className: "card" }, t))),
      h("h2", {}, "Chapters"),
      h("div", { className: "grid" }, ...CHAPTERS.map((ch, i) => {
        const a = h("a", { className: "card", href: "#" + (i + 1) }, art([ch.pics[0]]), h("h3", {}, `${i + 1}. ${ch.title}`), h("p", {}, ch.quiz[0]), store.get("done" + i) ? "✓ Done" : "");
        return a;
      })),
      h("p", {}, NOTE));
  } else {
    const result = h("div", {}, h("p", {}, "Run your code to see the output and files."));
    main.replaceChildren(h("h1", {}, `${n}. ${c.title}`),
      card("The problem", ...c.problem.map((t) => h("p", {}, t))),
      card("The concept", art(c.pics), h("ul", {}, ...c.concept.map((t) => h("li", {}, ...t.split("**").map((part, k) => (k % 2 ? h("mark", {}, part) : part)))))),
      card("Try it", quiz(c.quiz), activity(c.activity)),
      card("Build it", builder(c, n - 1, result, () => store.set("done" + (n - 1), "1"))),
      card("Result", result),
      h("a", { className: "btn", href: "#" + (n - 1) }, n > 1 ? "Back" : "Home"),
      h("a", { className: "btn", href: n < CHAPTERS.length ? "#" + (n + 1) : "#cheat" }, n < CHAPTERS.length ? "Next chapter" : "Cheat sheet"),
      n === CHAPTERS.length ? h("p", {}, NOTE) : "");
  }
  scrollTo(0, 0);
}
addEventListener("hashchange", show);
show();
