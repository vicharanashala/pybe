// Season wheel: each concept challenge you solve brings one ritu to life. No scores.
const SEASONS = [ // name, accent from the theme, hand-drawn icon
  ["Shishira", "#1D356D", "M32 8v48M11 20l42 24M53 20L11 44M26 12l6 6 6-6M26 52l6-6 6 6"],
  ["Vasanta", "#37356E", "M32 56V30M32 30q-18-2-14-20 16 2 14 20q18-2 14-20-16 2-14 20M32 46q-12 1-16-9"],
  ["Grishma", "#52366F", "M32 20q13 0 12 12t-12 12q-13 0-12-12t12-12M32 5v8M32 51v8M5 32h8M51 32h8M13 13l6 6M45 45l6 6M51 13l-6 6M19 45l-6 6"],
  ["Varsha", "#6C386F", "M17 33q-12-2-7-13 4-6 11-3 5-13 19-8 7 3 6 10 12 0 10 10-3 6-11 4zM20 41l-4 10M33 41l-4 12M46 41l-4 10"],
  ["Sharad", "#86396E", "M14 50q-2-34 38-38 2 38-30 36M10 56l30-32M26 40l-1-11M32 34l11 1"],
  ["Hemanta", "#C23E73", "M16 30h32l-4 24H20zM48 35q12 0 4 11h-6M24 22q-5-6 1-13M35 22q-5-6 1-13"]];

// A reason for each wrong card, per chapter, so a miss still teaches something.
const CLUES = [
  [null, "Python frees a program's memory when it ends. Nothing stays behind unless the program wrote it out.", "Asha's laptop is a different machine and program. It can only read what was sent to it."],
  ["CSV gives every row the same flat columns, so lists inside one season have nowhere to sit.", null, "One of these two can hold lists inside lists. Think about braces and brackets."],
  ["JSON object keys are always text, so the number cannot survive as a number.", null, "Nothing is deleted. Look for what changes its type."],
  ["21 needs numbers, and CSV hands you text until you convert it.", "Python is happy to use + on two strings, which is why this bug stays quiet.", null],
  [null, "json never keeps half a document. It accepts all of it or refuses it.", "There is no quiet None here. Your except block has to choose a default."],
  ["JSON struggles with nothing here, but a volunteer editing flat rows would.", null, "A short file is no use if the next person cannot read it or it loses the structure."]];

const chapter = () => Number(location.hash.slice(1)) || 0;
const seen = (i) => { try { return localStorage.getItem("rituclub2:lit" + i) === "1"; } catch { return false; } };
const light = (i) => { try { localStorage.setItem("rituclub2:lit" + i, "1"); } catch {} };
const el = (tag, props, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

document.head.append(el("style", { textContent: `
.wheel{display:grid;grid-template-columns:repeat(auto-fit,minmax(92px,1fr));gap:6px;margin:10px 0}
.petal{text-align:center;border:2px dashed #86396E;border-radius:14px;padding:6px;color:#52366F;font-size:14px}
.petal svg{margin:0;width:48px;height:48px;stroke:currentColor}
.petal.lit{border-style:solid;background:var(--c);color:#fff}.petal.now{outline:3px solid #C23E73}
body[data-ch] .card{border-top-color:var(--accent)}body[data-ch] .card h2{color:var(--accent)}` }));

function paint() {
  const s = SEASONS[chapter() - 1];
  document.body.toggleAttribute("data-ch", !!s);
  if (s) document.body.style.setProperty("--accent", s[1]);
}
addEventListener("hashchange", paint);
paint();

function wheel(now, lit) {
  const box = el("div", { className: "wheel" });
  box.innerHTML = SEASONS.map(([name, color, path], i) =>
    `<div class="petal${lit(i) ? " lit" : ""}${i === now ? " now" : ""}" style="--c:${color}"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="${path}"/></svg><div>${name}${lit(i) ? " ✓" : ""}</div></div>`).join("");
  return box;
}

export function quiz([question, options, answer]) {
  const i = chapter() - 1, name = SEASONS[i][0];
  const root = el("div", {}), why = el("p", { className: "why", role: "status" });
  let ring = wheel(i, seen);
  const cards = options.map((text, k) => {
    const b = el("button", { type: "button", className: "flip" }, "Card " + (k + 1) + ": " + text);
    b.onclick = () => {
      b.disabled = true;
      if (k !== answer) {
        b.textContent = "✗ " + text;
        why.textContent = CLUES[i][k] + " Try another card.";
        return;
      }
      cards.forEach((c) => (c.disabled = true));
      b.classList.add("right");
      b.textContent = "✓ " + text;
      light(i);
      const next = wheel(i, seen);
      ring.replaceWith(next);
      ring = next;
      const all = SEASONS.every((_, j) => seen(j));
      why.textContent = all ? "The whole year is lit. You have walked through all six ritus." : name + " is lit. Now build the code below.";
    };
    return b;
  });
  root.append(el("p", {}, "Season challenge: pick the right card to light up " + name + " on the ritu wheel."), ring, el("p", {}, el("strong", {}, question)), ...cards, why);
  return root;
}
