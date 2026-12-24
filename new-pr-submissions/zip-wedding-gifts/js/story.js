// The story, screen by screen. Screens 1 to 4 have no code at all.
// Python arrives on screen 5, once the learner has done the job by hand.

const GUESTS = ["Bittu", "Zoya", "Lucky", "Pinky", "Golu"];
const GIFTS = ["ladoo box", "silver coin", "bangles", "diary", "shawl"];

const CODE = {
  zip: `guests = ["Bittu", "Zoya", "Lucky", "Pinky", "Golu"]
gifts = ["ladoo box", "silver coin", "bangles", "diary", "shawl"]

for guest, gift in zip(guests, gifts):
    print(guest, "gets", gift)`,

  enumerate: `guests = ["Bittu", "Zoya", "Lucky", "Pinky", "Golu"]

for number, guest in enumerate(guests):
    print(number, guest)`,

  strict: `guests = ["Bittu", "Zoya", "Lucky", "Pinky", "Golu"]
gifts = ["ladoo box", "silver coin", "bangles", "diary"]

for guest, gift in zip(guests, gifts):
    print(guest, "gets", gift)`,

  final: `families = ["Sharma", "Khan", "Pereira"]
rooms = ["Room 12", "Room 14", "Room 15"]

for family, room in ____:
    print(family, "stays in", room)`,
};

const ROOMS_LINE = 'rooms = ["Room 12", "Room 14", "Room 15"]';
const SHORT_ROOMS_LINE = 'rooms = ["Room 12", "Room 14"]';
const STORAGE_KEY = "pybe-learning-v1:zip-wedding-gifts";

// ---------- small helpers ----------

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

function say(box, text, kind = "") {
  box.textContent = text;
  box.className = `note ${kind}`;
}

function layout(title, words, work) {
  return `<section class="words"><h1>${title}</h1>${words}</section>
          <section class="work">${work}</section>`;
}

function guestCard(name, extra = "") {
  return `${person(name)}<span class="name">${name}</span>${extra}`;
}

// A question with buttons. Wrong answers explain themselves and can be retried.
function choices(root, options, onRight) {
  const note = $(".note", root);
  $$(".choice", root).forEach((button, i) => {
    button.onclick = () => {
      $$(".choice", root).forEach((b) => b.classList.remove("right", "wrong"));
      button.classList.add(options[i].right ? "right" : "wrong");
      say(note, options[i].why, options[i].right ? "good" : "bad");
      if (options[i].right) onRight();
    };
  });
}

function choiceButtons(options) {
  return `<div class="choices">${options
    .map((o) => `<button type="button" class="choice">${o.label}</button>`)
    .join("")}</div><p class="note" role="status"></p>`;
}

// A code box with a Run button. afterRun(result, code) returns [message, kind].
function editor(code, label) {
  const rows = code.split("\n").length;
  return `<div class="editor">
    <label for="code">${label}</label>
    <textarea id="code" rows="${rows}" spellcheck="false" autocapitalize="off" autocomplete="off">${code}</textarea>
    <div class="run-row"><button type="button" id="run">Run</button><button type="button" id="reset" class="quiet">Reset code</button></div>
    <pre id="output" tabindex="0" aria-label="What Python printed">Run the code to see what Python prints.</pre>
    <p class="note" role="status"></p>
  </div>`;
}

function wireEditor(root, original, afterRun) {
  const box = $("#code", root), run = $("#run", root), output = $("#output", root), note = $(".note", root);
  box.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || event.ctrlKey || event.isComposing) return;
    // Keep the indentation of the current line, and go one deeper after a colon.
    const line = box.value.slice(0, box.selectionStart).split("\n").pop();
    const indent = line.match(/^\s*/)[0] + (/:\s*$/.test(line) ? "    " : "");
    event.preventDefault();
    box.setRangeText("\n" + indent, box.selectionStart, box.selectionEnd, "end");
  });
  $("#reset", root).onclick = () => { box.value = original; box.focus(); };
  run.onclick = async () => {
    run.disabled = true;
    run.textContent = "Running";
    output.textContent = "Starting Python. The first run can take a few seconds.";
    say(note, "");
    const code = box.value;
    const result = await runPython(code);
    const lastErrorLine = result.error.trim().split("\n").pop();
    output.textContent = (result.output + lastErrorLine).trimEnd() || "Python ran, but nothing was printed.";
    const [message, kind] = await afterRun({ ...result, lastErrorLine }, code);
    say(note, message, kind);
    run.disabled = false;
    run.textContent = "Run";
  };
}

function plainError(result) {
  return `Python stopped with: ${result.lastErrorLine} Check the line you changed, or use Reset code.`;
}

// ---------- the eight screens ----------

const SCREENS = [
  {
    name: "Nani's job",
    show(root) {
      const options = [
        { label: "Silver coin", why: "That is the second gift, so it goes to the second guest, Zoya. Count along to Pinky." },
        { label: "Diary", right: true, why: "Yes. Pinky is fourth in line and the diary is fourth on the table." },
        { label: "Shawl", why: "That is the fifth gift, so it goes to the fifth guest, Golu. Count along to Pinky." },
      ];
      root.innerHTML = layout(
        "Nani has one job at the wedding",
        `<p>Her granddaughter is getting married, and every guest goes home with a gift. Biji has lined the gifts up on a table.</p>
         <div class="speech">${person("Biji")}<p>First guest in line gets the first gift on the table. Second guest, second gift. Keep going like that.</p></div>
         <p class="ask">Which gift will Pinky get?</p>${choiceButtons(options)}`,
        `<div class="hall"><h2>Guests in line</h2><ol class="row">${GUESTS.map((g) => `<li>${guestCard(g)}</li>`).join("")}</ol>
         <h2>Gifts on the table</h2><ol class="row table">${GIFTS.map((g) => `<li>${gift(g)}<span class="name">${g}</span></li>`).join("")}</ol></div>`,
      );
      choices(root, options, () => complete(0));
    },
  },
  {
    name: "Hand out the gifts",
    show(root) {
      // The table is shuffled, so each gift carries its place number.
      const table = [2, 0, 4, 1, 3];
      root.innerHTML = layout(
        "Hand out the gifts",
        `<p>Someone bumped the table and the gifts got mixed up. Thankfully, Biji wrote each gift's place on it.</p>
         <p class="note" role="status"></p>
         <div class="speech big">${person("Nani")}<p class="ask">Drag each gift to the right guest. You can also tap a gift, then tap a guest.</p></div>`,
        `<div class="hall"><h2>Guests in line</h2><ol class="row">${GUESTS.map(
          (g, i) => `<li><button type="button" class="guest" data-i="${i}">${guestCard(g, '<span class="slot">no gift yet</span>')}</button></li>`,
        ).join("")}</ol><h2>Gifts on the table</h2><div class="row table">${table
          .map((i) => `<button type="button" class="gift" draggable="true" data-i="${i}" aria-pressed="false">${gift(GIFTS[i])}<span class="name">${i + 1}. ${GIFTS[i]}</span></button>`)
          .join("")}</div></div>`,
      );
      const note = $(".note", root);
      let held = null;
      let given = 0;
      const hold = (button) => {
        $$(".gift", root).forEach((b) => b.setAttribute("aria-pressed", b === button));
        held = button;
      };
      const give = (guestButton) => {
        if (!held) return say(note, "Pick up a gift from the table first.");
        const g = +guestButton.dataset.i, h = +held.dataset.i;
        if (g !== h) return say(note, `${GUESTS[g]} is number ${g + 1} in line, and the ${GIFTS[h]} is gift number ${h + 1}. The numbers need to match.`, "bad");
        $(".slot", guestButton).outerHTML = `<span class="slot full">${gift(GIFTS[h])}</span>`;
        guestButton.disabled = true;
        held.remove();
        held = null;
        given += 1;
        if (given === GUESTS.length) {
          say(note, "Everyone has a gift. You matched two lists by position: first with first, second with second.", "good");
          complete(1);
        } else say(note, `${GUESTS[g]} loves the ${GIFTS[h]}.`, "good");
      };
      $$(".gift", root).forEach((b) => {
        b.onclick = () => hold(b);
        b.ondragstart = (e) => { hold(b); e.dataTransfer.setData("text/plain", b.dataset.i); };
      });
      $$(".guest", root).forEach((b) => {
        b.onclick = () => give(b);
        b.ondragover = (e) => e.preventDefault();
        b.ondrop = (e) => { e.preventDefault(); give(b); };
      });
    },
  },
  {
    name: "Golu goes home sad",
    show(root) {
      const options = [
        { label: "Golu was not on the guest list", why: "He was. Look at the line: Golu is the fifth guest." },
        { label: "The gifts ran out, and nobody checked", right: true, why: "Yes. Five guests, four gifts. Nani stopped when the gifts stopped, and no one said a word about Golu." },
        { label: "Nani gave someone two gifts", why: "Each guest she reached got exactly one. Count the gifts on the table instead." },
      ];
      const evening = GIFTS.slice(0, 4);
      root.innerHTML = layout(
        "In the evening, something goes wrong",
        `<p>The same five guests come back for dinner, and Nani hands out a second round of gifts the same way.</p>
         <p><button type="button" id="give">Give the next gift</button></p>
         <p id="told" role="status"></p>
         <div id="why" hidden><p class="ask">Why did Golu go home with nothing?</p>${choiceButtons(options)}</div>`,
        `<div class="hall evening"><h2>Guests in line</h2><ol class="row">${GUESTS.map((g) => `<li>${guestCard(g, '<span class="slot">no gift yet</span>')}</li>`).join("")}</ol>
         <h2>Gifts on the table</h2><ol class="row table">${evening.map((g) => `<li>${gift(g)}<span class="name">${g}</span></li>`).join("")}</ol></div>`,
      );
      const [line, table] = $$("ol", root);
      let turn = 0;
      $("#give", root).onclick = (event) => {
        $(".slot", line.children[turn]).outerHTML = `<span class="slot full">${gift(evening[turn])}</span>`;
        table.children[turn].classList.add("gone");
        $("#told", root).textContent = `${GUESTS[turn]} gets the ${evening[turn]}.`;
        turn += 1;
        if (turn < evening.length) return;
        event.target.disabled = true;
        $(".person", line.children[4]).outerHTML = person("Golu", "sad");
        line.children[4].classList.add("missed");
        $(".slot", line.children[4]).textContent = "nothing";
        $("#told", root).textContent = "The table is empty, so Nani packs up. She thinks she is done.";
        $("#why", root).hidden = false;
      };
      choices($("#why", root), options, () => complete(2));
    },
  },
  {
    name: "Two lists, one walk",
    show(root) {
      warmUpPython();
      root.innerHTML = layout(
        "Two lists, one walk",
        `<p>Nani had been walking along two lists at the same time, one step on each. That works well, but the walk ends as soon as <strong>either</strong> list ends.</p>
         <p class="note" role="status"></p>
         <div class="speech big">${person("Nani")}<p class="ask">Make three guests and five gifts. How many pairs do you get?</p></div>`,
        `<div class="hall"><div class="steppers">
           ${["guests", "gifts"].map((k) => `<div class="stepper"><span id="${k}-label">${k === "guests" ? "Guests" : "Gifts"}</span>
             <button type="button" data-k="${k}" data-d="-1" aria-label="One fewer in ${k}">−</button><output id="${k}-n" aria-labelledby="${k}-label"></output>
             <button type="button" data-k="${k}" data-d="1" aria-label="One more in ${k}">+</button></div>`).join("")}
         </div><div id="pairs"></div><p id="count" role="status"></p></div>`,
      );
      const n = { guests: 5, gifts: 4 };
      const draw = () => {
        const pairs = Math.min(n.guests, n.gifts);
        $("#guests-n", root).textContent = n.guests;
        $("#gifts-n", root).textContent = n.gifts;
        $("#pairs", root).innerHTML = GUESTS.map((g, i) => {
          const hasGuest = i < n.guests, hasGift = i < n.gifts;
          return `<div class="pair ${hasGuest && hasGift ? "joined" : ""}">
            <span class="end">${hasGuest ? person(g) : ""}</span><span class="link"></span><span class="end">${hasGift ? gift(GIFTS[i]) : ""}</span></div>`;
        }).join("");
        const left = n.guests - n.gifts;
        $("#count", root).textContent = `${pairs} ${pairs === 1 ? "pair" : "pairs"}. ` +
          (left > 0 ? `${left} ${left === 1 ? "guest" : "guests"} left out.` : left < 0 ? `${-left} ${left === -1 ? "gift" : "gifts"} left over.` : "Nobody left out.");
        if (n.guests === 3 && n.gifts === 5) {
          say($(".note", root), "Three pairs. The shorter list decides, whichever one it is.", "good");
          complete(3);
        }
      };
      $$(".stepper button", root).forEach((b) => {
        b.onclick = () => {
          n[b.dataset.k] = Math.max(0, Math.min(5, n[b.dataset.k] + +b.dataset.d));
          draw();
        };
      });
      draw();
    },
  },
  {
    name: "Say it in Python",
    show(root) {
      root.innerHTML = layout(
        "Python calls this walk zip",
        `<p>A zip fastener joins two sides, one tooth at a time. Python's <code>zip()</code> does that with two lists.</p>
         <dl class="meaning">
           <dt><code>zip(guests, gifts)</code></dt><dd>Walk along both lists together.</dd>
           <dt><code>for guest, gift in</code></dt><dd>At each step, take one guest and one gift.</dd>
         </dl>
         <p class="ask">Run it. Then change the <code>print</code> line so it says the gift first, like this: <code>ladoo box for Bittu</code></p>
         <details><summary>How would you do it without zip?</summary>
           <p>You would count positions yourself and look up both lists:</p>
<pre>for i in range(len(guests)):
    print(guests[i], "gets", gifts[i])</pre>
           <p>It gives the same result here, with more to get wrong.</p></details>`,
        editor(CODE.zip, "Nani's morning list"),
      );
      wireEditor(root, CODE.zip, (result) => {
        if (result.error) return [plainError(result), "bad"];
        const lines = result.output.trim().split("\n").map((l) => l.trim());
        if (GUESTS.every((g, i) => lines[i] === `${GIFTS[i]} for ${g}`)) {
          complete(4);
          return ["That's it. The loop did not change at all, only what you print at each step.", "good"];
        }
        if (lines[0] === "Bittu gets ladoo box") return ["Five guests, five gifts, all matched. Now change the print line so the gift comes first.", ""];
        return ["Not quite yet. The first line should be: ladoo box for Bittu", "bad"];
      });
    },
  },
  {
    name: "Number the line",
    show(root) {
      const options = [
        { label: "0", right: true, why: "Right. Python counts positions from 0. Run the code and see." },
        { label: "1", why: "That is how people count, but Python starts positions at 0, just like guests[0] is the first guest." },
      ];
      root.innerHTML = layout(
        "Number the guests",
        `<p>To stop any mix-up, Biji wants every guest to hold a numbered token.</p>
         <p><code>enumerate(guests)</code> walks along one list and counts as it goes.</p>
         <div id="guess"><p class="ask">What number will Bittu, the first guest, get?</p>${choiceButtons(options)}</div>
         <p id="fix" class="ask" hidden>Nobody wants token number 0. Change <code>enumerate(guests)</code> to <code>enumerate(guests, start=1)</code> and run it again.</p>`,
        editor(CODE.enumerate, "Token numbers"),
      );
      choices($("#guess", root), options, () => { $("#fix", root).hidden = false; });
      wireEditor($(".editor", root), CODE.enumerate, (result) => {
        if (result.error) return [plainError(result), "bad"];
        $("#fix", root).hidden = false;
        const lines = result.output.trim().split("\n").map((l) => l.trim());
        if (GUESTS.every((g, i) => lines[i] === `${i + 1} ${g}`)) {
          complete(5);
          return ["Bittu is 1 and Golu is 5. Tokens ready.", "good"];
        }
        if (lines[0] === "0 Bittu") return ["Bittu got 0. Add start=1 so the count begins at 1.", ""];
        return ["The first line should be: 1 Bittu", "bad"];
      });
    },
  },
  {
    name: "Never miss a guest",
    show(root) {
      root.innerHTML = layout(
        "Make Python speak up for Golu",
        `<p>This is the evening again: five guests, four gifts. Run it as it is. Python prints four lines and gives no warning, exactly like Nani.</p>
         <p class="ask">Now add <code>strict=True</code>, so the loop starts like this, and run it again:</p>
         <pre>for guest, gift in zip(guests, gifts, strict=True):</pre>
         <p>With <code>strict=True</code>, Python must see both lists end together. If they don't, it raises an error.</p>`,
        editor(CODE.strict, "Nani's evening list"),
      );
      wireEditor(root, CODE.strict, (result) => {
        if (/ValueError: zip\(\)/.test(result.lastErrorLine)) {
          complete(6);
          return ["This error is good news. It says argument 2, the gifts, is shorter. The first four gifts were still handed out, because Python only finds out when one list ends.", "good"];
        }
        if (result.error) return [plainError(result), "bad"];
        if (result.output.includes("Golu")) return ["You found a gift for Golu, which is kind. To see the warning, use Reset code and add strict=True instead.", ""];
        return ["Four lines, no warning, and Golu is missing. Add strict=True inside zip( ).", ""];
      });
    },
  },
  {
    name: "Your turn",
    show(root) {
      root.innerHTML = layout(
        "Your turn: give every family a room",
        `<p>Three families are staying the night. The loop is almost ready. Replace <code>____</code> so that Python prints:</p>
<pre>Sharma stays in Room 12
Khan stays in Room 14
Pereira stays in Room 15</pre>
         <p class="ask">If there are ever too few rooms, your code must raise an error, so that no family is forgotten.</p>
         <details><summary>Show a hint</summary><p>Which tool walks through two lists together? Give it both lists, then add what made Python speak up for Golu.</p></details>
         <div id="recap" class="recap" ${done.has(7) ? "" : "hidden"}><h2>What you can do now</h2><ul>
           <li><code>zip(a, b)</code> walks two lists together and stops at the shorter one.</li>
           <li><code>zip(a, b, strict=True)</code> raises an error if the lengths differ.</li>
           <li><code>enumerate(a, start=1)</code> counts while you loop.</li></ul>
           <p>And Golu? Biji gave him her own box of ladoos.</p></div>`,
        editor(CODE.final, "Room list"),
      );
      $(".run-row", root).insertAdjacentHTML("beforeend", '<button type="button" id="show-answer" class="quiet">Show answer</button>');
      $("#show-answer", root).onclick = () => {
        $("#code", root).value = CODE.final.replace("____", "zip(families, rooms, strict=True)");
        say($(".note", root), "Here is the answer. zip( ) pairs each family with a room, and strict=True raises an error if a room is missing. Press Run to try it.");
      };
      const check = async (result, code) => {
        if (code.replace(/#.*/g, "").includes("____")) return ["The blank is still there. Replace ____ with the code that pairs families with rooms.", ""];
        if (result.error) return [plainError(result), "bad"];
        const wanted = "Sharma stays in Room 12\nKhan stays in Room 14\nPereira stays in Room 15";
        const printed = result.output.trim().split("\n").map((l) => l.trim()).join("\n");
        if (!printed) return ["Nothing was printed yet. Your loop needs a print line, or use Reset code.", ""];
        if (printed !== wanted) return ["The lines don't match yet. The first one should be: Sharma stays in Room 12", "bad"];
        if (!/\bzip\s*\(/.test(code.replace(/#.*/g, ""))) return ["The output is right. Now do it with zip( ), so you don't have to count positions.", ""];
        if (!code.includes(ROOMS_LINE)) return ["The output is right. Put the rooms line back as it was, so we can test your code with a room missing.", ""];
        // Second run: the same code with one room taken away. It must not stay silent.
        const test = await runPython(code.replace(ROOMS_LINE, SHORT_ROOMS_LINE));
        if (!/ValueError/.test(test.error)) return ["The rooms are right. But we took one room away and ran your code again, and it left out the Pereira family without a warning. What did you add for Golu?", "bad"];
        complete(7);
        $("#recap", root).hidden = false;
        return ["It works. We also took one room away and ran it again, and your code raised an error instead of forgetting the Pereira family.", "good"];
      };
      wireEditor(root, CODE.final, check);
    },
  },
];

// ---------- moving through the story ----------

function readDone() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}").completed;
    return new Set(Array.isArray(saved) ? saved.map(Number).filter((i) => i >= 0 && i < SCREENS.length) : []);
  } catch {
    return new Set();
  }
}

function saveDone() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ completed: [...done].map(String) }));
  } catch { /* Private browsing: the story still works, it just isn't remembered. */ }
}

let done = readDone();
let current = 0;

function complete(i) {
  done.add(i);
  saveDone();
  drawGarland();
}

function drawGarland() {
  $("#garland").innerHTML = SCREENS.map((s, i) => `<button type="button" class="${done.has(i) ? "bloomed" : ""}"
      ${i === current ? 'aria-current="step"' : ""} aria-label="Step ${i + 1}: ${s.name}${done.has(i) ? ", finished" : ""}" title="${s.name}">${flower()}</button>`).join("");
  $$("#garland button").forEach((b, i) => { b.onclick = () => go(i); });
}

function go(i) {
  current = i;
  // A fresh element each time, so a slow Python run can't write to a later screen.
  const root = document.createElement("div");
  root.className = "screen";
  $("#screen").replaceChildren(root);
  SCREENS[i].show(root);
  drawGarland();
  $("#back").disabled = i === 0;
  $("#next").hidden = i === SCREENS.length - 1;
  $("#screen").focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

$("#back").onclick = () => go(current - 1);
// Moving on counts as finishing the step, even if its task was skipped.
$("#next").onclick = () => { complete(current); go(current + 1); };
$("#restart").onclick = () => { done = new Set(); saveDone(); go(0); };
go(0);
