"use strict";
const $ = (id) => document.getElementById(id),
  esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
const names = [
  "Lucky draw",
  "The breach",
  "Power reactor",
  "Character catcher",
  "Password forge",
  "Number chamber",
  "Bit chamber",
  "Data cubes",
  "Key forge",
  "Secret portal",
  "Guardian",
  "Final protocol",
];
let save = { done: [] };
let level = 0,
  muted = true,
  audio;
function rand(n) {
  if (!Number.isInteger(n) || n < 1 || n > 4294967296)
    throw Error("Invalid range");
  const a = new Uint32Array(1),
    limit = 4294967296 - (4294967296 % n);
  do {
    crypto.getRandomValues(a);
  } while (a[0] >= limit);
  return a[0] % n;
}
const bytes = (n) => crypto.getRandomValues(new Uint8Array(n)),
  hex = (a) => Array.from(a, (x) => x.toString(16).padStart(2, "0")).join(""),
  url = (a) =>
    btoa(String.fromCharCode(...a))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
function tone(ok = true) {
  if (muted) return;
  try {
    audio ??= new AudioContext();
    audio.resume();
    const o = audio.createOscillator(),
      g = audio.createGain();
    o.frequency.setValueAtTime(ok ? 480 : 140, audio.currentTime);
    o.frequency.exponentialRampToValueAtTime(
      ok ? 780 : 90,
      audio.currentTime + 0.15,
    );
    g.gain.setValueAtTime(0.055, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.2);
    o.connect(g).connect(audio.destination);
    o.start();
    o.stop(audio.currentTime + 0.21);
  } catch {}
}
function nav() {
  $("map").innerHTML = names
    .map(
      (n, i) =>
        `<button class="${i === level ? "current" : ""}" title="${n}" aria-label="Sector ${i}: ${n}" ${i === level ? 'aria-current="step"' : ""} data-level="${i}">${String(i).padStart(2, "0")}</button>`,
    )
    .join("");
  $("map")
    .querySelectorAll("button")
    .forEach((b) => (b.onclick = () => open(+b.dataset.level)));
}
function scene(cls, title, desc, html) {
  $("game").innerHTML =
    `<section class="world ${cls}"><div class="heading"><div class="eyebrow">SECTOR ${String(level).padStart(2, "0")} / ${esc(names[level])}</div><h1>${title}</h1><p>${desc}</p></div><div class="play" id="play">${html}</div><div class="notice" id="notice" role="status"></div><div class="lesson" id="lesson" hidden></div></section>`;
  nav();
  $("game").scrollTop = 0;
  queueFit();
  if (level < 12) storyCue();
}
function note(s) {
  $("notice").textContent = s;
  queueFit();
}
function bind(id, fn) {
  $(id).onclick = fn;
}
function animate(id, cls) {
  const e = $(id);
  e.classList.remove(cls);
  void e.offsetWidth;
  e.classList.add(cls);
}
function lesson(code, why) {
  queueFit();
  $("lesson").hidden = false;
  $("lesson").innerHTML =
    `<div class="eyebrow">DISCOVERY</div>${code ? `<pre>${esc(code)}</pre>` : ""}<div>${esc(why)}</div>`;
}
function win(code, why) {
  const i = level,
    world = $("game").firstElementChild;
  if (world.dataset.won) return;
  world.dataset.won = "true";
  if (!save.done.includes(i)) save.done.push(i);
  nav();
  tone();
  const play = $("play");
  play.inert = true;
  // Let the final interaction remain visible, then move to a distinct reward scene.
  const next = document.createElement("button");
  next.className = "primary reward-trigger";
  next.id = "discover";
  next.textContent = "Collect discovery →";
  world.append(next);
  next.onclick = () => {
    if (world.isConnected) reward(i, code, why);
  };
  // No forced delay: player can collect immediately after seeing the outcome.
  next.focus({ preventScroll: true });
  next.scrollIntoView({
    block: "nearest",
    behavior: reducedMotion() ? "instant" : "smooth",
  });
}
const tile = (v, lit = false) =>
    `<span class="tile ${lit ? "lit" : ""}">${esc(v)}</span>`,
  balls = () =>
    [1, 2, 3, 4, 5, 6].map((n) => `<span class="ball">${n}</span>`).join("");
const primary = (id, label) =>
  `<button class="primary" id="${id}">${label}</button>`;
function renderSector(i) {
  level = i;
  switch (i) {
    case 0:
      intro(0);
      break;
    case 1:
      breach();
      break;
    case 2:
      reactor();
      break;
    case 3:
      catcher();
      break;
    case 4:
      forge();
      break;
    case 5:
      number();
      break;
    case 6:
      bits();
      break;
    case 7:
      data();
      break;
    case 8:
      keyforge();
      break;
    case 9:
      portal();
      break;
    case 10:
      guardian();
      break;
    case 11:
      final();
      break;
  }
}
function intro(step) {
  if (step === 0) {
    scene(
      "carnival center",
      "Spot the pattern",
      "Tap the number that comes next in this repeating sequence.",
      `<div class="sequence" id="patternseq">${[2, 4, 6, 2, 4, "?"].map((x) => tile(x)).join("")}</div><div class="bar" id="choices">${[1, 2, 3, 4, 5, 6].map((n) => `<button class="ball" data-n="${n}">${n}</button>`).join("")}</div>`,
    );
    $("choices")
      .querySelectorAll("button")
      .forEach(
        (b) =>
          (b.onclick = () => {
            if (+b.dataset.n !== 6) {
              note("Watch the repeating group: 2, 4, 6. Try again.");
              return;
            }
            $("patternseq").lastElementChild.textContent = "6";
            $("patternseq").lastElementChild.classList.add("lit");
            $("choices")
              .querySelectorAll("button")
              .forEach((x) => (x.disabled = true));
            lesson(
              "",
              "You predicted the next number because the same pattern repeats.",
            );
            $("lesson").insertAdjacentHTML(
              "beforeend",
              primary("next", "Try a dice roll →"),
            );
            bind("next", () => intro(1));
            tone();
          }),
      );
    return;
  }
  if (step === 1) {
    scene(
      "carnival center diceworld",
      "Guess, then roll",
      "Choose a face before each roll. Play three rounds to discover randomness.",
      `<div class="roundlabel" id="round">ROUND 1 / 3 · PICK A NUMBER</div><div class="dice" id="die" aria-label="Dice result">?</div><div class="bar dicechoices" id="choices">${[1, 2, 3, 4, 5, 6].map((n) => `<button data-n="${n}" aria-pressed="false">${n}</button>`).join("")}</div>${primary("roll", "Roll dice")}<div class="bar" id="history"></div>`,
    );
    let n = 0,
      guess = null,
      busy = false;
    const faces = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
    $("roll").disabled = true;
    const picks = Array.from($("choices").querySelectorAll("button"));
    picks.forEach(
      (b) =>
        (b.onclick = () => {
          if (busy) return;
          guess = +b.dataset.n;
          picks.forEach((x) => {
            x.classList.toggle("selected", x === b);
            x.setAttribute("aria-pressed", String(x === b));
          });
          $("roll").disabled = false;
          $("round").textContent = `ROUND ${n + 1} / 3 · YOUR GUESS: ${guess}`;
          note("");
        }),
    );
    bind("roll", () => {
      if (guess === null || busy) return;
      busy = true;
      const die = $("die"),
        roll = $("roll"),
        round = $("round"),
        history = $("history"),
        g = guess,
        v = rand(6) + 1;
      roll.disabled = true;
      picks.forEach((x) => (x.disabled = true));
      die.classList.add("rolling");
      round.textContent = "ROLLING…";
      let ticks = 0;
      const timer = setInterval(() => {
        if (!die.isConnected) {
          clearInterval(timer);
          return;
        }
        die.textContent = faces[ticks++ % 6];
        if (ticks < 7) return;
        clearInterval(timer);
        die.classList.remove("rolling");
        die.textContent = faces[v - 1];
        die.setAttribute("aria-label", `Dice rolled ${v}`);
        n++;
        history.insertAdjacentHTML(
          "beforeend",
          `<span class="tile roundresult">R${n}: guess ${g} → rolled ${v}</span>`,
        );
        note(
          g === v
            ? "Lucky guess! The result was still uncertain."
            : "Different result! You knew the possibilities, not the outcome.",
        );
        tone();
        guess = null;
        busy = false;
        picks.forEach((x) => {
          x.classList.remove("selected");
          x.setAttribute("aria-pressed", "false");
          x.disabled = n === 3;
        });
        round.textContent =
          n === 3
            ? "THREE ROUNDS COMPLETE"
            : `ROUND ${n + 1} / 3 · PICK A NEW NUMBER`;
        if (n === 3) {
          lesson(
            "",
            "Randomness means the next outcome is uncertain. A number can repeat; random does not mean always different.",
          );
          $("lesson").insertAdjacentHTML(
            "beforeend",
            primary("next", "Compare the sequences →"),
          );
          bind("next", () => intro(2));
        }
      }, 75);
    });
    return;
  }
  scene(
    "carnival center flowworld",
    "Which code should Radha use?",
    "Watch both number streams. Radha needs a private locker code.",
    `<div class="flowboard"><div class="flowlane"><div><strong>Repeating pattern</strong><p>2 → 4 → 6, again and again</p></div><div class="sequence" id="patternflow"></div></div><div class="flowlane randomlane"><div><strong>Random results</strong><p>Any number from 1 to 6</p></div><div class="sequence" id="randomflow"></div></div></div>${primary("flow", "Run number streams")}<div class="bar" id="decision" hidden><button id="predictable">Use repeating pattern</button><button id="unpredictable">Use hard-to-predict results</button></div>`,
  );
  let running = false;
  bind("flow", () => {
    if (running) return;
    running = true;
    $("flow").disabled = true;
    const a = $("patternflow"),
      b = $("randomflow");
    let i = 0;
    const timer = setInterval(() => {
      if (!a.isConnected) {
        clearInterval(timer);
        return;
      }
      a.insertAdjacentHTML("beforeend", tile([2, 4, 6][i % 3]));
      b.insertAdjacentHTML("beforeend", tile(rand(6) + 1, true));
      if (++i === 9) {
        clearInterval(timer);
        running = false;
        $("decision").hidden = false;
        $("flow").hidden = true;
        note(
          "The top stream follows a known rule. The bottom stream has no known repeating rule. Which should Radha use?",
        );
      }
    }, 130);
  });
  bind("predictable", () =>
    note(
      "Someone who knows the repeating rule could guess the next code. Try the other stream.",
    ),
  );
  bind("unpredictable", () => {
    $("decision").hidden = true;
    note("");
    win(
      "",
      "A private code needs a source that is hard for others to predict. Random-looking results alone do not guarantee security. Next, investigate Radha’s old lock.",
    );
  });
}
function breach() {
  scene(
    "breach",
    "Race the intruder",
    "Both terminals start with the same seed (starting value). Run them to see whether the intruder can reproduce Radha’s code.",
    `<div class="arena"><div class="station"><h3>RADHA / LOCK</h3><label>Seed <input id="seed" type="range" min="1" max="99" value="42"></label><span id="seednum">42</span><div class="readout" id="ours">----</div>${primary("generate", "Generate lock code")}</div><div class="station"><h3>INTRUDER / SIMULATION</h3><p>Copies the same starting value</p><div class="readout" id="theirs">----</div><button id="attack" disabled>Reproduce code</button></div></div>`,
  );
  const seeded = (s) =>
    String(((Math.imul(s, 1664525) + 1013904223) >>> 0) % 10000).padStart(
      4,
      "0",
    );
  let s = 42;
  $("seed").oninput = () => {
    $("seednum").textContent = $("seed").value;
    $("attack").disabled = true;
    $("ours").textContent = "----";
    $("theirs").textContent = "----";
    $("lesson").hidden = true;
  };
  bind("generate", () => {
    s = +$("seed").value;
    $("ours").textContent = seeded(s);
    $("theirs").textContent = "----";
    $("attack").disabled = false;
  });
  bind("attack", () => {
    $("theirs").textContent = seeded(s);
    $("attack").disabled = true;
    note(
      "BREACH: both terminals made the same code. This is a simplified seeded-generator simulation.",
    );
    win(
      "import random\nrandom.seed(42)\ncode = random.randrange(10000)",
      "Python random is useful for games and simulations. A known seed can reproduce its sequence; do not use it for passwords.",
    );
  });
}
function reactor() {
  scene(
    "energy center",
    "Power a safer generator",
    "Activate the security reactor twice. It uses the browser’s built-in secure random source instead of a known seed.",
    `<div class="reactor"><div class="ring"></div><div class="ring"></div><div class="core"></div></div><div class="readout" id="out">OFFLINE</div><div class="bar" id="history"></div>${primary("charge", "Charge reactor")}`,
  );
  let n = 0;
  bind("charge", () => {
    const x = String(rand(10000)).padStart(4, "0");
    $("out").textContent = x;
    animate("out", "pop");
    $("history").insertAdjacentHTML("beforeend", tile(x));
    n++;
    note(
      `Pulse ${n}/2. A repeat is possible; different outputs alone do not prove security.`,
    );
    if (n === 2) {
      $("charge").disabled = true;
      win(
        "import secrets",
        "Python’s secrets module uses a security-focused source of randomness. It is designed for passwords and secret tokens. A four-digit code here is only a demonstration.",
      );
    }
  });
}
function catcher() {
  scene(
    "catcher center",
    "Catch a character",
    "Load the claw with your own characters, then let it pick one. You control the collection, not the result.",
    `<div class="clawbox" id="clawbox"><div class="claw"></div><div class="bar" id="letters"></div></div><div class="field"><label for="chars">Characters</label><input id="chars" value="ABC79@$K" maxlength="24"></div><div class="readout" id="out">?</div><div class="bar" id="history"></div>${primary("catch", "Drop claw")}`,
  );
  let n = 0;
  const update = () => {
    $("letters").innerHTML = Array.from($("chars").value)
      .map((c) => tile(c))
      .join("");
    n = 0;
    $("history").innerHTML = "";
    $("out").textContent = "?";
    $("lesson").hidden = true;
    $("catch").disabled = !$("chars").value;
  };
  $("chars").oninput = update;
  update();
  bind("catch", () => {
    const a = Array.from($("chars").value);
    if (!a.length) return;
    const j = rand(a.length);
    $("letters").innerHTML = a.map((c, k) => tile(c, k === j)).join("");
    $("out").textContent = a[j];
    animate("clawbox", "grab");
    $("history").insertAdjacentHTML("beforeend", tile(a[j], true));
    if (++n === 3) {
      $("catch").disabled = true;
      win(
        "import secrets\nsecrets.choice(" +
          JSON.stringify($("chars").value) +
          ")",
        "choice selects one item from a non-empty collection. The same item can be selected again.",
      );
    } else note(`Catch ${n}/3. The claw chooses only from your collection.`);
  });
}
function forge() {
  scene(
    "forge",
    "Build the password factory",
    "Switch on at least two character bins. The conveyor will pick from exactly those characters to build a 12-character password.",
    `<div class="bins" id="bins"></div><div class="pool" id="pool"></div><div class="belt bar" id="belt"></div><div class="readout" id="out"></div>${primary("forge", "Start conveyor")}<div id="live"></div>`,
  );
  const groups = [
      ["ABC", "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "string.ascii_uppercase"],
      ["abc", "abcdefghijklmnopqrstuvwxyz", "string.ascii_lowercase"],
      ["123", "0123456789", "string.digits"],
      ["!@#", "!@#$%^&*", '"!@#$%^&*"'],
    ],
    selected = new Set();
  let pool = "",
    expr = "";
  function update() {
    const g = groups.filter((_, i) => selected.has(i));
    pool = g.map((x) => x[1]).join("");
    expr = g.map((x) => x[2]).join(" + ") || '""';
    $("pool").textContent = pool
      ? `${pool.length} available: ${pool}`
      : "Select character bins";
    $("live").innerHTML = `<pre>${esc("import string\nchars = " + expr)}</pre>`;
    $("forge").disabled = selected.size < 2;
    $("belt").innerHTML = Array.from({ length: 12 }, () => tile("·")).join("");
    $("out").textContent = "";
    $("lesson").hidden = true;
    note(`${selected.size}/4 bins active. Choose at least two.`);
  }
  $("bins").innerHTML = groups
    .map(
      (g, i) =>
        `<button data-i="${i}" aria-pressed="false">${esc(g[0])}</button>`,
    )
    .join("");
  $("bins")
    .querySelectorAll("button")
    .forEach(
      (b) =>
        (b.onclick = () => {
          const i = +b.dataset.i;
          selected.has(i) ? selected.delete(i) : selected.add(i);
          b.classList.toggle("selected", selected.has(i));
          b.setAttribute("aria-pressed", selected.has(i));
          update();
        }),
    );
  update();
  bind("forge", () => {
    const p = Array.from({ length: 12 }, () => pool[rand(pool.length)]);
    $("belt").innerHTML = p.map((x) => tile(x, true)).join("");
    $("out").textContent = p.join("");
    animate("belt", "running");
    note(
      "12 characters assembled. Every character came from your selected bins.",
    );
    win(
      "import secrets\nimport string\nchars = " +
        expr +
        '\npassword = "".join(secrets.choice(chars) for _ in range(12))',
      "choice picks one character. range(12) repeats it 12 times. join connects the characters. A selected group may not appear in every password.",
    );
  });
}
function number() {
  scene(
    "number center",
    "Tune the number dial",
    "The vault accepts numbers 0 through 19. Move the dial to set an upper limit, then test the generator.",
    `<div class="dial"><div class="readout" id="limit">10</div><input id="range" aria-label="Exclusive upper limit" type="range" min="2" max="30" value="10"></div><div id="rangeout" class="subtle"></div><div class="bar" id="slots"></div>${primary("spin", "Spin generator")}<div class="readout" id="out">?</div>`,
  );
  function update() {
    let n = +$("range").value;
    $("limit").textContent = n;
    $("rangeout").textContent = `Possible results: 0 to ${n - 1}`;
    $("slots").innerHTML = Array.from({ length: n }, (_, i) => tile(i)).join(
      "",
    );
    $("lesson").hidden = true;
    $("out").textContent = "?";
    note(
      n === 20
        ? "Correct range! Spin to test it."
        : `Set the limit so the last possible number is 19.`,
    );
  }
  $("range").oninput = update;
  update();
  bind("spin", () => {
    const n = +$("range").value,
      v = rand(n);
    $("out").textContent = v;
    $("slots").innerHTML = Array.from({ length: n }, (_, i) =>
      tile(i, i === v),
    ).join("");
    animate("out", "pop");
    if (n === 20) {
      note("Correct! The generator can return 0 through 19.");
      win(
        "import secrets\nsecrets.randbelow(20)",
        "randbelow(n) returns a number from 0 to n − 1. Set 20 to include 19.",
      );
    } else
      note(
        `This dial permits 0 through ${n - 1}. Adjust it to include exactly 0 through 19.`,
      );
  });
}
function bits() {
  scene(
    "bits center",
    "Light the binary circuit",
    "Each switch represents a bit: 0 or 1. Toggle the switches to explore how eight bits represent a number.",
    `<div class="bar" id="switches"></div><div class="readout" id="out">0</div><div class="subtle">Try changing a switch, then power the random circuit.</div>${primary("random", "Randomize eight bits")}`,
  );
  let a = Array(8).fill(0),
    touched = false;
  function draw() {
    $("switches").innerHTML = a
      .map(
        (x, i) =>
          `<button class="bit ${x ? "on" : ""}" data-i="${i}" aria-label="Bit ${i + 1}: ${x}">${x}</button>`,
      )
      .join("");
    $("out").textContent = parseInt(a.join(""), 2);
    $("switches")
      .querySelectorAll("button")
      .forEach(
        (b) =>
          (b.onclick = () => {
            a[+b.dataset.i] ^= 1;
            touched = true;
            draw();
            $("random").disabled = false;
          }),
      );
  }
  draw();
  $("random").disabled = true;
  bind("random", () => {
    if (!touched) return;
    const v = rand(256);
    a = v.toString(2).padStart(8, "0").split("").map(Number);
    draw();
    win(
      "import secrets\nsecrets.randbits(8)",
      "randbits(8) creates a random integer represented by up to eight bits: 0 to 255. Leading zeroes are shown here for learning.",
    );
  });
}
function data() {
  scene(
    "data center",
    "Pack the data cubes",
    "A byte contains eight bits. Tap each empty cube to fill it with one random byte.",
    `<div class="bar" id="cubes"></div><div class="readout" id="out">0 / 4 bytes</div><div class="bar" id="binary"></div>`,
  );
  const a = [];
  for (let i = 0; i < 4; i++) {
    const b = document.createElement("button");
    b.className = "cube";
    b.textContent = "Tap";
    b.setAttribute("aria-label", `Fill cube ${i + 1}`);
    $("cubes").append(b);
    b.onclick = () => {
      const v = rand(256);
      a.push(v);
      b.textContent = v;
      b.classList.add("filled");
      b.disabled = true;
      $("out").textContent = `${a.length} / 4 bytes`;
      $("binary").insertAdjacentHTML(
        "beforeend",
        tile(v.toString(2).padStart(8, "0")),
      );
      if (a.length === 4)
        win(
          "import secrets\nsecrets.token_bytes(4)",
          "token_bytes(4) returns four random bytes. Each byte has eight bits, so this packet contains 32 random bits.",
        );
    };
  }
}
function keyforge() {
  scene(
    "hex center",
    "Feed the hex printer",
    "Each byte becomes two readable characters. Feed the four bytes into the printer, one at a time.",
    `<div class="hexfeed" id="feed"></div><div class="hexprinter" id="printer"><div class="printerlamp"></div><strong>HEX PRINTER</strong><div class="printerslot"></div></div><div class="hexpaper" id="paper">·· ·· ·· ··</div>${primary("print", "Feed next byte")}<div class="subtle" id="conversion">Hex uses digits 0–9 and letters a–f.</div>`,
  );
  const a = bytes(4);
  let i = 0;
  $("feed").innerHTML = Array.from(a, (v) => tile(v)).join("");
  bind("print", () => {
    if (i >= 4) return;
    const v = a[i];
    $("feed").children[i].classList.add("lit", "fed");
    i++;
    $("paper").textContent = Array.from(a, (v, j) =>
      j < i ? hex([v]) : "··",
    ).join(" ");
    $("conversion").textContent =
      `Byte ${v} → ${hex([v])} (two hex characters).`;
    animate("printer", "printing");
    if (i === 4) {
      $("print").disabled = true;
      win(
        "import secrets\nsecrets.token_hex(4)",
        "Four random bytes become eight hexadecimal characters. token_hex(4) generates and encodes the bytes for you.",
      );
    }
  });
}
function portal() {
  scene(
    "links center",
    "Open the secret portal",
    "Radha needs a private access link. Generate a token, then attach it to the link to activate the portal.",
    `<div class="portal" id="portal"><span class="readout">⌁</span></div><div class="bar">${primary("generate", "Create access token")}<button id="attach" disabled>Attach token to link</button></div><div class="readout" id="token"></div><div class="subtle" id="link">https://example.invalid/reset?token=…</div>`,
  );
  let t = "";
  bind("generate", () => {
    t = url(bytes(16));
    $("token").textContent = t;
    $("attach").disabled = false;
    note(
      "This token uses letters, digits, hyphens and underscores: characters suitable for a URL.",
    );
  });
  bind("attach", () => {
    $("link").textContent = "https://example.invalid/reset?token=" + t;
    animate("portal", "open");
    $("attach").disabled = true;
    $("generate").disabled = true;
    win(
      "import secrets\nsecrets.token_urlsafe(16)",
      "token_urlsafe creates random text suitable for links. Real reset systems also need expiry, single-use checks and safe storage. This link is fictional.",
    );
  });
}
function guardian() {
  const expected = hex(bytes(3));
  scene(
    "guardian center",
    "Train the guardian",
    "Try both kinds of key. You can test them in either order.",
    `<div class="guardianboard"><div class="robot" id="robot"><div class="face"><i class="eye"></i><i class="eye"></i></div></div><div class="keycard"><div class="eyebrow">STORED DEMO KEY</div><div class="readout" id="expected">${expected}</div></div></div><div class="guardian-tests" aria-label="Two scanner tests"><button id="match" class="test-card" type="button"><small>TEST A</small><strong>Matching key</strong><span id="matchstatus">Try this key →</span></button><button id="miss" class="test-card" type="button"><small>TEST B</small><strong>Different key</strong><span id="missstatus">Try a changed key →</span></button></div><div class="roundlabel" id="task">CHOOSE A TEST OR TYPE YOUR OWN KEY</div><div class="field"><label for="supplied">Your key</label><input id="supplied" placeholder="Enter or choose a key" autocomplete="off" maxlength="24" spellcheck="false">${primary("check", "Scan key")}</div><div id="scanresult" class="scanresult" role="status" hidden></div>`,
  );
  let matched = false,
    rejected = false,
    finished = false;
  const input = $("supplied"),
    scan = $("check");
  scan.disabled = true;
  function choose(v) {
    if (finished) return;
    input.value = v;
    scan.disabled = false;
    $("task").textContent = "KEY LOADED · PRESS SCAN";
    $("scanresult").hidden = true;
    scan.focus();
  }
  bind("match", () => choose(expected));
  bind("miss", () =>
    choose(expected.slice(0, -1) + (expected.endsWith("0") ? "1" : "0")),
  );
  input.oninput = () => {
    scan.disabled = !input.value;
    $("scanresult").hidden = true;
    $("task").textContent = "PRESS SCAN TO TEST YOUR KEY";
  };
  input.onkeydown = (e) => {
    if (e.key === "Enter" && !scan.disabled) scan.click();
  };
  bind("check", () => {
    if (finished || !input.value) return;
    const ok = input.value === expected;
    $("robot").classList.toggle("denied", !ok);
    animate("robot", "scanpulse");
    if (ok) {
      matched = true;
      $("matchstatus").textContent = "✓ Accepted";
      $("match").classList.add("passed");
      $("match").disabled = true;
    } else {
      rejected = true;
      $("missstatus").textContent = "✓ Rejected";
      $("miss").classList.add("passed");
      $("miss").disabled = true;
    }
    const result = $("scanresult");
    result.hidden = false;
    result.className = "scanresult " + (ok ? "accepted" : "rejected");
    result.textContent = ok
      ? "MATCH — access granted"
      : "MISMATCH — access denied";
    tone(ok);
    if (matched && rejected) {
      finished = true;
      $("task").textContent = "BOTH CHECKS COMPLETE";
      scan.disabled = true;
      input.disabled = true;
      result.hidden = true;
      $("robot").classList.remove("denied");
      win(
        "import secrets\nsecrets.compare_digest(expected, supplied)",
        "Returns True for an exact match and False for a different key. compare_digest helps reduce timing leaks; this game simulates only the equality result.",
      );
      return;
    }
    $("task").textContent = matched
      ? "NEXT: TEST A DIFFERENT KEY"
      : "NEXT: TEST THE MATCHING KEY";
  });
}
function final() {
  scene(
    "final",
    "Rebuild the vault",
    "Complete five working security devices. Use what you learned if you need a reminder.",
    `<div class="station"><div class="vault" id="vault"><strong>🔒</strong></div><div class="sockets" id="sockets">${Array.from({ length: 5 }, () => '<i class="socket"></i>').join("")}</div><div id="count">0 / 5 devices</div></div><div class="workbench" id="bench"></div>`,
  );
  let k = 0;
  const tasks = [
    {
      title: "Selector",
      desc: "Choose one character from RADHA. Complete the call.",
      before: "secrets.",
      after: '("RADHA")',
      answer: "choice",
      run: () => "Selected: " + "RADHA"[rand(5)],
      hint: "The claw machine picked one item from a collection.",
    },
    {
      title: "Number lock",
      desc: "Configure the call to produce exactly 0 through 19.",
      before: "secrets.randbelow(",
      after: ")",
      answer: "20",
      run: () => "Number: " + rand(20),
      hint: "The upper limit itself is never returned.",
    },
    {
      title: "Hex key",
      desc: "Produce a 16-character hex key. Supply the byte count.",
      before: "secrets.token_hex(",
      after: ")",
      answer: "8",
      run: () => hex(bytes(8)),
      hint: "One byte becomes two hexadecimal characters.",
    },
    {
      title: "Access portal",
      desc: "Create URL-safe text from 32 random bytes. Complete the call.",
      before: "secrets.",
      after: "(32)",
      answer: "token_urlsafe",
      run: () => url(bytes(32)),
      hint: "Recall the portal function, designed for secret links.",
    },
    {
      title: "Key scanner",
      desc: "Complete the call that compares two secret values.",
      before: "secrets.",
      after: "(expected, supplied)",
      answer: "compare_digest",
      run: () => "True for matching keys; False for different keys.",
      hint: "Recall the guardian function that checks two supplied values.",
    },
  ];
  function task() {
    note("");
    if (k === tasks.length) {
      grandVault();
      return;
    }
    const t = tasks[k];
    $("bench").innerHTML =
      `<div class="eyebrow">DEVICE ${k + 1} / 5</div><h2>${t.title}</h2><p>${t.desc}</p><pre>${esc(t.before)} <span style="color:var(--accent)">___</span> ${esc(t.after)}</pre><div class="field"><label for="answer">Fill the gap</label><input id="answer" autocomplete="off" spellcheck="false">${primary("run", "Run device")}</div><button id="hint">Get a hint</button><div id="deviceout" class="readout"></div>`;
    bind("hint", () => note(t.hint));
    bind("run", () => {
      if ($("answer").value.trim() !== t.answer) {
        note(t.hint);
        tone(false);
        return;
      }
      $("deviceout").textContent = t.run();
      $("run").disabled = true;
      $("answer").disabled = true;
      $("hint").disabled = true;
      document.querySelectorAll(".socket")[k].classList.add("on");
      k++;
      $("count").textContent = `${k} / 5 devices`;
      note(
        "Device online. The output was generated by the completed call’s browser equivalent.",
      );
      tone();
      if (k === 5) {
        grandVault();
        return;
      }
      $("bench").insertAdjacentHTML(
        "beforeend",
        primary("advance", "Connect next device →"),
      );
      bind("advance", task);
    });
    $("answer").onkeydown = (e) => {
      if (e.key === "Enter" && !$("run").disabled) $("run").click();
    };
  }
  task();
}
function grandVault() {
  if (transitioning) return;
  nav();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    finish();
    return;
  }
  transitioning = true;
  const overlay = $("grand-vault");
  overlay.hidden = false;
  overlay.classList.add("opening");
  $("game").inert = true;
  $("map").inert = true;
  document.querySelector("header").inert = true;
  let ended = false,
    timer;
  const complete = () => {
    if (ended) return;
    ended = true;
    clearTimeout(timer);
    overlay.hidden = true;
    overlay.classList.remove("opening");
    $("game").inert = false;
    $("map").inert = false;
    document.querySelector("header").inert = false;
    transitioning = false;
    finish();
    const h = $("game").querySelector("h1");
    h.tabIndex = -1;
    h.focus({ preventScroll: true });
  };
  bind("skip-vault", complete);
  $("skip-vault").focus({ preventScroll: true });
  timer = setTimeout(complete, 2800);
  tone();
}
function finish() {
  scene(
    "victory center",
    "Vault secured!",
    "All five devices online. Radha’s security toolkit is complete.",
    `<div class="vault open"><strong>🔓</strong></div><div class="readout">SECRET KEEPER</div><div class="bar">${primary("download", "Download Python toolkit")}<button id="replay">Replay from carnival</button></div>`,
  );
  bind("replay", () => open(0));
  $("game")
    .querySelector(".heading")
    .insertAdjacentHTML(
      "afterend",
      dialogue(
        "Radha",
        "My locker is protected, and now I know how to create my own secrets.",
      ) +
        dialogue(
          "Krishna",
          "You built the tools yourself. Take your Python toolkit and keep experimenting.",
        ),
    );
  bind("download", () => {
    const code =
      "# Radha’s Secret Protocol — practice examples\n" +
      [1, 2, 3, 4, 5, 6, 7, 8, 9].map(() => "").join("\n\n") +
      '\n\nexpected = "example"\nsupplied = "example"\nprint(secrets.compare_digest(expected, supplied))\n# Educational examples only; not a production authentication system.\n';
    const u = URL.createObjectURL(new Blob([code], { type: "text/plain" })),
      a = document.createElement("a");
    a.href = u;
    a.download = "secret_toolkit.py";
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  });
}
// Layout uses a scrollable gameplay viewport, not zoom scaling.
function queueFit() {}
let transitioning = false,
  initialized = false;
function transitionTo(number, name, render) {
  if (transitioning) return;
  const overlay = $("sector-transition"),
    game = $("game");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const swap = () => {
    render();
    game.scrollTop = 0;
    const h = game.querySelector("h1");
    if (h) {
      h.tabIndex = -1;
      h.focus({ preventScroll: true });
    }
  };
  if (reduced) {
    swap();
    return;
  }
  transitioning = true;
  overlay.hidden = false;
  overlay.className = "";
  $("warp-number").textContent = number;
  $("warp-name").textContent = name;
  game.inert = true;
  $("map").inert = true;
  void overlay.offsetWidth;
  overlay.classList.add("warp-active");
  setTimeout(() => {
    swap();
    overlay.classList.add("warp-release");
  }, 420);
  setTimeout(() => {
    overlay.hidden = true;
    overlay.className = "";
    game.inert = false;
    $("map").inert = false;
    transitioning = false;
    const h = game.querySelector("h1");
    if (h) h.focus({ preventScroll: true });
  }, 940);
}
function open(i) {
  if (!initialized) {
    initialized = true;
    renderSector(i);
    return;
  }
  if (transitioning) return;
  transitionTo("SECTOR " + String(i).padStart(2, "0"), names[i], () =>
    renderSector(i),
  );
}
const reducedMotion = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;
const chapterInfo = [
  {
    roman: "I",
    title: "The Unexpected Breach",
    range: "00–02",
    line: "First, understand why a predictable lock is risky.",
  },
  {
    roman: "II",
    title: "The Password Architect",
    range: "03–05",
    line: "Now let’s build the password and number lock.",
  },
  {
    roman: "III",
    title: "The Secret Laboratory",
    range: "06–09",
    line: "The locker needs digital keys and a private recovery link.",
  },
  {
    roman: "IV",
    title: "The Final Protocol",
    range: "10–11",
    line: "Let’s test our guardian and put everything together.",
  },
];
const chapterOf = (i) => (i < 3 ? 0 : i < 6 ? 1 : i < 10 ? 2 : 3);
const cues = [
  ["Radha", "Can I really tell what number comes next?"],
  ["Radha", "I thought my lock was safe. Can someone copy its code?"],
  ["Krishna", "Let’s replace that predictable generator."],
  ["Radha", "I need a machine that picks characters for me!"],
  ["Radha", "Time to build my own password."],
  ["Krishna", "Our number lock needs exactly twenty possible results."],
  ["Krishna", "Digital devices work with tiny switches. Try these."],
  ["Radha", "Let’s pack some random data for our locker."],
  ["Radha", "Can we make these bytes easier to read?"],
  ["Krishna", "A private recovery link needs its own secret."],
  ["Radha", "Let’s make sure the guardian accepts only the right key."],
  ["Krishna", "You have the tools. Bring all five devices online."],
];
const abilityNames = [
  "Randomness",
  "Predictability",
  "Secure randomness",
  "Character selector",
  "Password builder",
  "Number generator",
  "Bit generator",
  "Random bytes",
  "Hex key",
  "Recovery token",
  "Secret verifier",
];
const abilityIcons = ["?", "↻", "◆", "A", "✳", "#", "01", "▦", "0x", "↗", "✓"];
const explanations = [
  "The dice taught us that a result can be uncertain even when we know all its possibilities.",
  "Our two machines shared the same starting value, so their results matched.",
  "We have a new source made for security.",
  "The claw picked one item from your collection.",
  "Your conveyor picked from the bins you switched on.",
  "Your dial stops just before its upper limit.",
  "Every switch is either zero or one.",
  "You just packed four groups of eight bits.",
  "Each byte became two readable hex characters.",
  "You made a secret that fits inside a link.",
  "The guardian accepted the matching key and rejected a different one.",
];
function portrait(who, large = false) {
  const r = who === "Radha",
    c = r ? "#b59aff" : "#72e5d3",
    hair = r ? "#242039" : "#242e3b";
  return `<svg class="portrait ${large ? "large" : ""}" viewBox="0 0 150 176" role="img" aria-label="${who}"><circle cx="75" cy="85" r="68" fill="${c}" opacity=".11"/><path d="M22 168 Q23 117 55 112 L95 112 Q127 118 130 168" fill="${c}" stroke="#10182b" stroke-width="3"/><path d="M59 103 L59 125 Q75 141 91 125 L91 103" fill="#bb7957"/><path d="M35 57 Q31 18 75 16 Q119 15 119 60 L${r ? 130 : 111} 116 L${r ? 20 : 39} 116 Z" fill="${hair}"/><ellipse cx="75" cy="72" rx="35" ry="43" fill="#d99b74"/><path d="M39 65 Q30 19 76 18 Q117 19 113 55 Q94 46 81 34 Q64 55 39 65" fill="${hair}"/><path d="M48 65 Q55 60 62 64 M88 64 Q95 60 102 65" stroke="#44303a" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse class="character-eye" cx="57" cy="74" rx="4" ry="6" fill="#222132"/><ellipse class="character-eye" cx="94" cy="74" rx="4" ry="6" fill="#222132"/><path d="M69 94 Q75 100 83 94" fill="none" stroke="#814a46" stroke-width="3" stroke-linecap="round"/>${r ? '<circle cx="39" cy="87" r="4" fill="#ffd179"/><circle cx="111" cy="87" r="4" fill="#ffd179"/>' : '<path d="M50 132 L75 149 L100 132" fill="none" stroke="#264b53" stroke-width="4"/>'}<path d="M49 127 L61 169 M101 127 L89 169" stroke="#ffffff35" stroke-width="3"/></svg>`;
}
function dialogue(who, text) {
  return `<div class="character-dialogue ${who.toLowerCase()}">${portrait(who)}<div><small>${who.toUpperCase()}</small><p>${esc(text)}</p></div></div>`;
}
function storyCue() {
  const world = $("game").firstElementChild;
  if (!world || world.classList.contains("victory") || !cues[level]) return;
  const [who, line] = cues[level];
  world
    .querySelector(".heading")
    .insertAdjacentHTML(
      "beforeend",
      `<div class="chapter-tag">CHAPTER ${chapterInfo[chapterOf(level)].roman} · ${chapterInfo[chapterOf(level)].title}</div>`,
    );
  world
    .querySelector(".heading")
    .insertAdjacentHTML("afterend", dialogue(who, line));
}
const storyScenes = [
  {
    tag: "01 / THE CARNIVAL",
    title: "A prize of her own",
    who: "Radha",
    line: "I won a digital locker at the carnival! I can keep my private memories here.",
    kind: "carnival",
    cta: "Set a password →",
  },
  {
    tag: "02 / THE BREACH",
    title: "Too easy to guess",
    who: "Radha",
    line: "I chose 123456. Someone guessed it! How can I protect my locker?",
    kind: "alert",
    cta: "Meet Krishna →",
  },
  {
    tag: "03 / A FRIEND WITH A PLAN",
    title: "A better way",
    who: "Krishna",
    line: "We need secrets that are hard to predict. Before we write Python, try a little game with me.",
    kind: "mentor",
    cta: "See the adventure →",
  },
  {
    tag: "04 / YOUR ADVENTURE",
    title: "Build a safer locker",
    who: "Krishna",
    line: "Four chapters, twelve sectors. Play each challenge and collect your new Python abilities.",
    kind: "map",
    cta: "Start adventure →",
  },
];
function storyArt(kind) {
  if (kind === "map")
    return `<div class="story-map">${chapterInfo.map((c, i) => `<div class="chapter-node"><b>${c.roman}</b><strong>${c.title}</strong><span>SECTORS ${c.range}</span></div>`).join("")}</div>`;
  return `<div class="story-stage ${kind}"><div class="starscape" aria-hidden="true">${Array.from({ length: 20 }, (_, i) => `<i style="--x:${(i * 37 + 7) % 100}%;--y:${(i * 19 + 13) % 85}%;--d:${(i % 5) * 0.2}s"></i>`).join("")}</div>${kind === "carnival" ? '<div class="carnival-tent"><div></div><span>LUCKY DRAW</span><i></i></div><div class="wheel-art"></div>' : ""}<div class="story-actors">${portrait("Radha", true)}<div class="story-locker"><div class="locker-display">${kind === "alert" ? "123456" : kind === "mentor" ? "••••••" : "PRIZE"}</div><div class="locker-lock">${kind === "alert" ? "!" : "◆"}</div><div class="locker-slot"></div><small>${kind === "alert" ? "ACCESS BREACH" : kind === "mentor" ? "REBUILD" : "PRIVATE LOCKER"}</small></div>${kind === "mentor" ? portrait("Krishna", true) : ""}</div><div class="stage-floor"></div></div>`;
}
function openingStory(step) {
  if (transitioning) return;
  initialized = true;
  const sc = storyScenes[step];
  $("map").hidden = true;
  $("game").innerHTML =
    `<section class="world story-world"><div class="story-top"><span class="eyebrow">RADHA’S FIRST PASSWORD · ${sc.tag}</span><button id="skip-intro">Skip intro →</button></div><h1>${sc.title}</h1>${storyArt(sc.kind)}${dialogue(sc.who, sc.line)}<div class="story-controls"><div class="story-dots">${storyScenes.map((_, i) => `<i class="${i === step ? "active" : ""}"></i>`).join("")}</div><div class="bar">${step ? '<button id="story-back">← Back</button>' : ""}${primary("story-next", sc.cta)}</div></div></section>`;
  $("game").scrollTop = 0;
  const start = () => {
    $("map").hidden = false;
    open(0);
  };
  bind("skip-intro", start);
  bind("story-next", () => (step === 3 ? start() : openingStory(step + 1)));
  if (step) bind("story-back", () => openingStory(step - 1));
}
function reward(i, code, why) {
  const c = chapterInfo[chapterOf(i)];
  $("game").innerHTML =
    `<section class="world reward-world"><div class="reward-rays" aria-hidden="true">${Array.from({ length: 18 }, (_, j) => `<i style="--a:${j * 20}deg;--d:${j * 0.025}s"></i>`).join("")}</div><div class="eyebrow">SECTOR ${String(i).padStart(2, "0")} COMPLETE · CHAPTER ${c.roman}</div><div class="reward-medal" aria-hidden="true"><span>${abilityIcons[i]}</span></div><h1>${i === 0 ? "Discovery unlocked!" : "Ability unlocked!"}</h1><div class="ability-name">${abilityNames[i]}</div>${dialogue("Krishna", explanations[i] || why)}<div class="reward-code"><div class="eyebrow">${code ? "YOUR PYTHON ABILITY" : "WHAT YOU LEARNED"}</div>${code ? `<pre>${esc(code)}</pre>` : ""}<p>${esc(why)}</p></div><div class="bar reward-actions"><button id="replay-sector">Replay sector</button>${primary("next", "Enter next sector →")}</div></section>`;
  $("game").scrollTop = 0;
  bind("replay-sector", () => open(i));
  bind("next", () => ([2, 5, 9].includes(i) ? chapterBreak(i) : open(i + 1)));
  $("next").focus({ preventScroll: true });
}
function chapterBreak(i) {
  const prev = chapterInfo[chapterOf(i)],
    next = chapterInfo[chapterOf(i + 1)];
  transitionTo("CHAPTER " + next.roman, next.title, () => {
    $("game").innerHTML =
      `<section class="world chapter-world"><div class="eyebrow">CHAPTER ${prev.roman} COMPLETE</div><h1>${next.title}</h1><div class="chapter-emblem">${next.roman}</div>${dialogue("Radha", i === 2 ? "Now I know why the old lock was risky." : i === 5 ? "My password and number lock are ready!" : "Our secret keys and recovery link are ready!")}${dialogue("Krishna", next.line)}<div class="chapter-tag">NEXT · SECTORS ${next.range}</div>${primary("chapter-next", "Continue adventure →")}</section>`;
    bind("chapter-next", () => open(i + 1));
  });
}

bind("story-replay", () => {
  if (!transitioning) openingStory(0);
});
openingStory(0);
