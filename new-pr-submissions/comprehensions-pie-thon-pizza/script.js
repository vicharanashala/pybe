'use strict';
window.addEventListener('error', e => { const d = document.createElement('pre'); d.style.cssText = 'background:#fee;color:#900;padding:1rem;margin:1rem;white-space:pre-wrap;font:14px monospace'; d.textContent = 'Pie-Thon error: ' + e.message + ' (line ' + e.lineno + ')'; document.body.prepend(d); });
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const S = { done: {} }; // not saved: every visit starts at rung 1
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 2000); }
function confetti() { for (let i = 0; i < 40; i++) { const s = document.createElement('span'); s.className = 'cf'; s.textContent = ['🍕', '🎉', '🐍', '⭐'][i % 4]; s.style.cssText = `left:${Math.random() * 100}vw;animation-delay:${Math.random() * 1.5}s`; document.body.append(s); setTimeout(() => s.remove(), 4800); } }
const fails = p => '[m for ok, m in [' + p.map(x => '(' + x[0] + ', ' + JSON.stringify(x[1]) + ')').join(', ') + '] if not ok]';
const task = (starter, expected, cond, msg, hints, needFor, ch) => ({ starter, expected, hints, ch, check: fails([[cond, msg]].concat(needFor ? [["' for ' in __src__", 'Keep the word "for" in your line!']] : [])) });
const PZ = 'pizzas = ["Cheese Burst", "Pepperoni", "Veggie", "Cheese Delight", "Margherita"]\n';
const TP = 'toppings = ["cheese", "olives", "cheese", "corn", "olives", "mushroom"]\n';
const PR = 'prices = {\n    "Margherita": 200,\n    "Pepperoni": 300,\n    "Veggie": 250,\n    "Cheese Burst": 350\n}\n';
const pz = (names, f) => names.map(n => ({ e: '🍕', t: n, keep: f(n) }));
const TE = { cheese: '🧀', olives: '🫒', corn: '🌽', mushroom: '🍄' };

const RUNGS = [
  { title: 'The Pizza Tray', icon: '🍽️', scene: '🐍🍕💨', story: 'The Magic Oven went wacky! All the pizzas ran away!',
    pie: ['Hsss! The pizzas ran away!', 'Help me put them back on the tray!', 'A list is things standing in a row.', 'Your turn! Fill the blank.', 'Hsss-uper! Chapter 1 is done!'],
    play: { mode: 'pick', rule: 'Tap every pizza to put it on the tray!', win: 'The tray is full! 🍽️', items: pz(['Cheese', 'Pepperoni', 'Veggie'], () => true) },
    say: 'A list = pizzas standing in a row.', demo: 'pizzas = ["Cheese", "Pepperoni", "Veggie"]\nprint(pizzas)\n', expected: "['Cheese', 'Pepperoni', 'Veggie']",
    task: task('pizzas = ["Cheese", "Pepperoni", "____"]\nprint(pizzas)\n', "['Cheese', 'Pepperoni', 'Margherita']", "pizzas == ['Cheese', 'Pepperoni', 'Margherita']", 'Put Margherita on the tray.', ['Write the name inside the quotes.', 'We want Margherita.', 'Type: Margherita'], false, ['Margherita', 'Veggie', 'Cheese']),
    ask: 'Put <b>Margherita</b> on the tray.', cliff: 'Pie-Thon hears tiny footsteps... 👣' },
  { title: 'Look at Each One', icon: '👀', scene: '🐍🔎🍕', story: 'Pie-Thon must look at every pizza, one by one. That is slow!',
    pie: ['I need to check every pizza!', 'Tap each pizza to look at it.', 'A loop means: do it for EACH one!', 'Your turn! Fill the blank.', 'Hsss-tastic! Chapter 2 is done!'],
    play: { mode: 'each', rule: 'Tap each pizza to look at it!', win: 'You tapped them all. Python does it in a blink! ⚡', items: pz(['Cheese', 'Pepperoni', 'Veggie'], () => true) },
    say: 'A loop = look at EACH pizza.', demo: 'pizzas = ["Cheese", "Pepperoni", "Veggie"]\nfor pizza in pizzas:\n    print(pizza)\n', expected: 'Cheese\nPepperoni\nVeggie',
    task: task('pizzas = ["Cheese", "Pepperoni", "Veggie"]\ncount = 0\nfor pizza in ____:\n    count = count + 1\nprint(count)\n', '3', 'count == 3', 'Loop over the list called pizzas.', ['Which list holds the pizzas?', 'Look at the first line.', 'Type: pizzas'], false, ['pizzas', 'count', 'print']),
    ask: 'Count the pizzas. Which list should the loop look at?', cliff: 'A shadow wiggles behind the fridge... 🫥' },
  { title: 'The Cheese Guard', icon: '🛡️', scene: '🐍🛡️🧀', story: 'A guard stands at the door. Only CHEESY pizzas may come in!',
    pie: ['A guard needs a rule!', 'Only cheesy pizzas may enter!', 'An if is a rule. Pass the rule, come in!', 'Your turn! Fill the blank.', 'Hsss-ensational! Chapter 3 is done!'],
    play: { mode: 'pick', rule: 'Tap only the CHEESY pizzas!', win: 'The guard is happy! 🛡️', items: pz(['Cheese Burst', 'Pepperoni', 'Cheese Delight', 'Veggie'], n => n.includes('Cheese')) },
    say: 'An if = a rule.', demo: 'pizza = "Cheese Burst"\nif "Cheese" in pizza:\n    print("Come in!")\n', expected: 'Come in!',
    task: task('pizza = "Veggie"\nanswer = "Stay out"\nif pizza == "____":\n    answer = "Come in!"\nprint(answer)\n', 'Come in!', "answer == 'Come in!'", 'The pizza is Veggie. Type that word.', ['Read the first line.', 'The pizza is called Veggie.', 'Type: Veggie'], false, ['Veggie', 'Cheese', 'Pepperoni']),
    ask: 'Let the Veggie pizza in!', cliff: 'The freezer door is rumbling... 😱' },
  { slow: true, title: 'The Super Trick', icon: '⚡', scene: '🐍⚡🍕', story: 'Pie-Thon puts the list, the loop and the guard together. One line does it all!',
    pie: ['Three ideas, one super trick!', 'Look at each pizza. Keep only the cheesy ones!', 'A list comprehension = list + loop + rule in ONE line!', 'Your turn! Fill the blank.', 'Hsss-pectacular! Chapter 4 is done!'],
    play: { mode: 'pick', rule: 'Look at each pizza. Keep ONLY cheesy ones!', win: 'That is a list comprehension! ⚡', items: pz(['Cheese Burst', 'Pepperoni', 'Veggie', 'Cheese Delight', 'Margherita'], n => n.includes('Cheese')) },
    say: 'Look at each pizza, keep the cheesy ones.', demo: PZ + '\ncheesy = [p for p in pizzas if "Cheese" in p]\nprint(cheesy)\n', expected: "['Cheese Burst', 'Cheese Delight']",
    task: task(PZ + '\nresult = [p for p in pizzas if "____" in p]\nprint(result)\n', "['Pepperoni']", "result == ['Pepperoni']", 'Keep pizzas with Pepper in the name.', ['The blank goes inside the quotes.', 'We want Pepperoni.', 'Type: Pepper'], true, ['Pepper', 'Veggie', 'Margherita']),
    ask: 'Keep only the pizza with <b>Pepper</b> in its name.', cliff: 'Something is sneezing the same topping again and again... 🤧' },
  { title: 'The Magic Basket', icon: '🧺', scene: '🐍🧺🧀', story: 'The same topping keeps popping up! The magic basket keeps each one only ONCE.',
    pie: ['Achoo! Repeats everywhere!', 'Pop the repeats!', 'A set is a magic basket. No repeats allowed!', 'Your turn! Fill the blank.', 'Hsss-ensational! Chapter 5 is done!'],
    play: { mode: 'pick', rule: 'Tap the REPEATS (a topping you saw before)!', win: 'Pop! Only one of each is left! 🧺', items: ['cheese', 'olives', 'cheese', 'corn', 'olives', 'mushroom'].map((t, i, a) => ({ e: TE[t], t, keep: a.indexOf(t) !== i })) },
    say: 'A set = no repeats.', demo: TP + '\nunique = {t for t in toppings}\nprint(unique)\n', expected: "{'cheese', 'olives', 'corn', 'mushroom'}",
    task: task(TP + '\nresult = {t for t in ____}\nprint(result)\n', "{'cheese', 'olives', 'corn', 'mushroom'}", "result == {'cheese', 'olives', 'corn', 'mushroom'}", 'Which list holds the toppings?', ['Look at the first line.', 'The list is called toppings.', 'Type: toppings'], true, ['toppings', 'pizzas', 't']),
    ask: 'Put the toppings list in the basket.', cliff: 'A tiny price tag floats by... 🏷️' },
  { title: 'The Price Menu', icon: '📜', scene: '🐍📜💰', story: 'Every pizza needs a price tag! Pie-Thon makes a menu: name, then price.',
    pie: ['Customers want prices!', 'Put the cheap pizzas on the menu!', 'A dictionary is a menu: name, then price!', 'Your turn! Fill the blank.', 'Hsss-ensational! Chapter 6 is done!'],
    play: { mode: 'pick', rule: 'Tap pizzas that cost LESS than ₹300!', win: 'The cheap menu is ready! 📜', items: [['Margherita', 200], ['Pepperoni', 300], ['Veggie', 250], ['Cheese Burst', 350]].map(([t, p]) => ({ e: '🍕', t, s: '₹' + p, keep: p < 300 })) },
    say: 'A dictionary = name: price.', demo: PR + '\ncheap = {n: p for n, p in prices.items() if p < 300}\nprint(cheap)\n', expected: "{'Margherita': 200, 'Veggie': 250}",
    task: task(PR + '\nresult = {n: p for n, p in prices.items() if p ____ 300}\nprint(result)\n', "{'Cheese Burst': 350}", "result == {'Cheese Burst': 350}", 'Use the sign that means "more than".', ['Which sign means bigger?', 'It points right.', 'Type: >'], true, ['>', '<', '=']),
    ask: 'Show pizzas that cost <b>more than</b> 300.', cliff: 'The doors BANG open... a GIANT hungry customer! 🧌' },
  { final: true, title: 'The Giant Customer', icon: '🧌', scene: '🧌🍕🍕🍕', story: 'A giant customer wants EVERYTHING! Use all three tricks to feed him!',
    pie: ['Here he comes! Use all three tricks!', 'Trick 1: the list!', 'Trick 2: the basket!', 'Trick 3: the menu!', 'THE END! The giant is fed!'],
    tasks: [
      ['Trick 1: List ⚡', 'Keep only the <b>Veggie</b> pizza.', task(PZ + '\nresult = [p for p in pizzas if p == "____"]\nprint(result)\n', "['Veggie']", "result == ['Veggie']", 'Type the pizza you want to keep.', ['Look at the pizza names.', 'We want the Veggie one.', 'Tap: Veggie'], true, ['Veggie', 'Cheese', 'Pepperoni'])],
      ['Trick 2: Basket 🧺', 'Put only the <b>cheese</b> topping in the basket.', task(TP + '\nresult = {t for t in toppings if t == "____"}\nprint(result)\n', "{'cheese'}", "result == {'cheese'}", 'Type the topping you want to keep.', ['Which topping do we want?', 'We want cheese.', 'Tap: cheese'], true, ['cheese', 'corn', 'olives'])],
      ['Trick 3: Menu 📜', 'Show pizzas that cost <b>less than</b> 300.', task(PR + '\nresult = {n: p for n, p in prices.items() if p < ____}\nprint(result)\n', "{'Margherita': 200, 'Veggie': 250}", "result == {'Margherita': 200, 'Veggie': 250}", 'Pizzas under 300 only. Which number?', ['Look at the rule: less than ...', 'We said less than 300.', 'Tap: 300'], true, ['300', '200', '350'])]
    ] }
];
/* ---------- PYTHON ---------- */
let pyP = null;
function loadPy() {
  if (pyP) return pyP;
  pyP = new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js';
    s.onload = () => loadPyodide().then(res, rej); s.onerror = () => rej(new Error('Oops! Python could not start. Check your internet and try again.'));
    document.head.append(s);
  });
  pyP.catch(() => { pyP = null; }); return pyP;
}
function friendly(msg) {
  const l = msg.trim().split('\n').filter(Boolean), last = l[l.length - 1] || msg;
  let tip = 'Read the message and compare with the example.';
  if (/SyntaxError/.test(last)) tip = 'Oops! Check your brackets [ ] { } ( ) and quotes " ".';
  else if (/NameError/.test(last)) tip = 'Python does not know that word. Check your spelling!';
  else if (/TypeError/.test(last)) tip = 'Two things do not fit together here.';
  return last + '\n💡 ' + tip;
}
async function runPy(code, check) {
  const py = await loadPy(), out = [];
  py.setStdout({ batched: x => out.push(x) }); py.setStderr({ batched: x => out.push(x) });
  const ns = py.globals.get('dict')();
  try {
    ns.set('__src__', code); py.runPython(code, { globals: ns });
    let bad = []; if (check) { const r = py.runPython(check, { globals: ns }); bad = r.toJs(); r.destroy && r.destroy(); }
    return { out: out.join('\n'), bad };
  } catch (e) { return { out: out.join('\n'), err: friendly(e.message) }; } finally { ns.destroy(); }
}
const norm = s => { s = s.replace(/\s+/g, ''); return /^\{[^:]*\}$/.test(s) ? '{' + s.slice(1, -1).split(',').sort().join(',') + '}' : s; };

function editor(root, cfg) {
  root.innerHTML = '<textarea spellcheck="false" aria-label="Python code"></textarea><p><button class="btn sm" data-a="run">▶ Run</button> <button class="btn sm ghost" data-a="hint">💡 Hint</button> <button class="btn sm ghost" data-a="reset">↺ Reset</button></p><div class="console">Press ▶ Run to see what happens!</div><div class="exp"></div><div class="fb" aria-live="polite"></div>';
  const ta = $('textarea', root), con = $('.console', root), fb = $('.fb', root), exp = $('.exp', root); let h = 0;
  const setExp = () => { exp.textContent = cfg.expected ? '👨‍🍳 Chef wants: ' + cfg.expected : ''; };
  ta.value = cfg.starter; setExp();
  root._set = (code, e) => { cfg.starter = code; cfg.expected = e; ta.value = code; setExp(); con.textContent = 'Press ▶ Run to see what happens!'; con.className = 'console'; fb.textContent = ''; };
  ta.onkeydown = e => { if (e.key === 'Tab') { e.preventDefault(); ta.setRangeText('    ', ta.selectionStart, ta.selectionEnd, 'end'); } };
  $('[data-a=reset]', root).onclick = () => { ta.value = cfg.starter; con.className = 'console'; con.textContent = 'Fresh start!'; fb.textContent = ''; };
  $('[data-a=hint]', root).onclick = () => { const hs = cfg.hints || ['Compare with the example, line by line.']; fb.className = 'fb'; fb.textContent = '💡 Hint ' + (h % hs.length + 1) + '/' + hs.length + ': ' + hs[h % hs.length]; h++; };
  $('[data-a=run]', root).onclick = async () => {
    fb.textContent = ''; if (ta.value.includes('____')) { fb.className = 'fb bad'; fb.textContent = '✏️ Replace the ____ with your answer first!'; return; }
    con.className = 'console'; con.textContent = 'Cooking… (the first run wakes Python up, wait a few seconds)';
    let r; try { r = await runPy(ta.value, cfg.check); } catch (e) { con.className = 'console err'; con.textContent = e.message; return; }
    if (r.err) { con.className = 'console err'; con.textContent = (r.out ? r.out + '\n' : '') + r.err; fb.className = 'fb bad'; fb.textContent = 'Oops! Let us fix it together. Try again!'; return; }
    con.textContent = r.out || '(nothing printed. Did you use print?)';
    if (cfg.check) { if (!r.bad.length) { fb.className = 'fb ok'; fb.textContent = 'Yum! Perfect order! 🎉'; cfg.onWin && cfg.onWin(); } else { fb.className = 'fb bad'; fb.textContent = '🍅 Not yet. ' + r.bad[0]; } }
    else if (cfg.expected) { const m = norm(r.out) === norm(cfg.expected); fb.className = 'fb ' + (m ? 'ok' : ''); fb.textContent = m ? '✅ Same as the Chef wanted!' : 'Different from the Chef\'s example (that is okay when experimenting).'; }
  };
  return root;
}

/* ---------- GAME ---------- */
function wizard(steps) {
  let k = 0;
  const upd = () => {
    const s = steps[k], n = $('#sn'), blocked = s.gate && !s.gate();
    $('#dots').innerHTML = steps.map((_, j) => `<i class="${j === k ? 'on' : j < k ? 'dn' : ''}"></i>`).join('');
    $('#sb').style.visibility = k ? 'visible' : 'hidden'; n.style.visibility = k < steps.length - 1 ? 'visible' : 'hidden';
    n.disabled = !!blocked; n.textContent = blocked ? 'Finish this first 🔒' : 'Next ➜';
  };
  const draw = () => { const s = steps[k]; $('#stage').innerHTML = `<div class="chef"><div class="cav">🐍</div><div class="bub">${s.pie}</div></div><h2>${s.title}</h2><div id="body">${s.html}</div>`; s.init && s.init($('#body'), upd); upd(); window.scrollTo(0, 0); };
  $('#sb').onclick = () => { k--; draw(); }; $('#sn').onclick = () => { k++; draw(); }; draw();
}
function playStep(r, ok) {
  const p = r.play;
  return {
    title: '🎮 Let\'s Play', pie: r.pie[1], gate: () => ok.play,
    html: `<p class="big">${p.rule}</p><div class="vgrid">${p.items.map((it, k) => `<button class="vc" data-k="${k}"><div class="e">${it.e}</div><b>${it.t}</b><small>${it.s || ''}</small></button>`).join('')}</div><div class="fb" id="pm"></div>`,
    init: (el, upd) => {
      const bs = $$('.vc', el), msg = $('#pm', el), need = p.items.filter(i => i.keep).length; let got = 0;
      bs.forEach(b => b.onclick = async () => {
        const it = p.items[b.dataset.k]; if (ok.play || b.classList.contains('pick')) return;
        if (p.mode === 'pick' && !it.keep) { b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 450); msg.className = 'fb bad'; msg.textContent = 'Hsss! Not that one. Read the rule again!'; return; }
        b.classList.add('pick'); got++; msg.className = 'fb'; msg.textContent = p.mode === 'each' ? '👀 Looked!' : '✅ Yes!';
        if (got === need) {
          if (p.mode === 'each') { msg.textContent = 'Now watch Pie-Thon do it super fast!'; for (const x of bs) { x.classList.remove('pick'); x.classList.add('check'); await sleep(250); x.classList.remove('check'); x.classList.add('pick'); } }
          ok.play = 1; msg.className = 'fb ok'; msg.textContent = '🎉 ' + p.win; upd();
        }
      });
    }
  };
}
const tryStep = (title, pie, ask, t, ok, key, r, last) => ({
  title, pie, gate: () => ok[key], html: `<p class="big">${ask}</p><p>${t.ch ? 'Tap the right answer, then press ▶ Run.' : 'Replace <b>____</b> with the answer, then press ▶ Run.'}</p><div id="ch"></div><div id="ed"></div>`,
  init: (el, upd) => {
    editor($('#ed', el), { ...t, onWin: () => { ok[key] = 1; if (last) { S.done[r.title] = 1; paint(); } upd(); } });
    if (t.ch) { const c = $('#ch', el), ta = $('textarea', el); c.innerHTML = t.ch.map(x => `<button class="btn sm ghost" data-c="${x}">${x}</button>`).join(' '); c.onclick = e => { const b = e.target.closest('[data-c]'); if (b) ta.value = t.starter.replace('____', b.dataset.c); }; }
  }
});
function steps(r, i) {
  const ok = {}, reward = {
    title: '✅ Chapter Complete', pie: r.pie[4], html: `<div class="badge">🐍</div><p class="center big"><b>${r.final ? 'THE END! The giant is fed!' : 'Chapter ' + (i + 1) + ' complete!'}</b></p>${r.cliff ? `<div class="cliff">${r.cliff}</div>` : ''}<p class="center"><button class="btn xl" id="nx">${r.final ? '🏠 Home' : 'Next adventure ➜'}</button></p>`,
    init: el => { if (r.final) confetti(); $('#nx', el).onclick = () => r.final ? go('home') : go('game', i + 1); }
  };
  if (r.slow) return slowSteps(r, ok, reward);
  if (r.final) return [{ title: '🧌 The Story', pie: r.pie[0], html: `<p class="big">${r.story}</p><div class="scene">${r.scene}</div>` },
    ...r.tasks.map((t, k) => tryStep(t[0], r.pie[k + 1], t[1], t[2], ok, 'k' + k, r, k === 2)), reward];
  return [
    { title: '📖 The Story', pie: r.pie[0], html: `<p class="big">${r.story}</p><div class="scene">${r.scene}</div>` },
    playStep(r, ok),
    {
      title: '🐍 Pie-Thon\'s Python', pie: r.pie[2], html: `<div class="eng">${r.say}</div><div class="syn pre">${r.demo.replace(/</g, '&lt;')}</div><button class="btn sm" id="rd">▶ Run it</button><div class="console" id="do">Real Python answers here.</div><div class="exp">👨‍🍳 Expected: ${r.expected}</div>`,
      init: el => $('#rd', el).onclick = async () => { const o = $('#do', el); o.className = 'console'; o.textContent = 'Running…'; try { const x = await runPy(r.demo); o.className = 'console' + (x.err ? ' err' : ''); o.textContent = x.err || x.out; } catch (e) { o.className = 'console err'; o.textContent = e.message; } }
    },
    tryStep('⌨️ Your Turn', r.pie[3], r.ask, r.task, ok, 'try', r, true), reward];
}

/* Rung 4, built slowly: long way, then squash one piece at a time */
function slowSteps(r, ok, reward) {
  const LONG = PZ + '\ncheesy = []\nfor p in pizzas:\n    if "Cheese" in p:\n        cheesy.append(p)\nprint(cheesy)\n';
  const STAGES = [
    { code: 'cheesy = [<b class="p0">p</b> <b class="p1">for p in pizzas</b>]', py: 'cheesy = [p for p in pizzas]', say: 'Piece 1: look at EACH pizza and put it on the tray. There is no guard yet, so EVERY pizza gets in!' },
    { code: 'cheesy = [<b class="p0">p</b> <b class="p1">for p in pizzas</b> <b class="p2">if "Cheese" in p</b>]', py: 'cheesy = [p for p in pizzas if "Cheese" in p]', say: 'Piece 2: add the guard rule at the end. Now ONLY cheesy pizzas get in!' }
  ];
  const copyAll = task(PZ + '\nresult = [p for ____ in pizzas]\nprint(result)\n', "['Cheese Burst', 'Pepperoni', 'Veggie', 'Cheese Delight', 'Margherita']", "result == ['Cheese Burst', 'Pepperoni', 'Veggie', 'Cheese Delight', 'Margherita']", 'We take p, so the loop must say for p in pizzas.', ['Look at the very first p.', 'The loop uses the same name.', 'Tap: p'], true, ['p', 'pizzas', 'print']);
  return [
    { title: '📖 The Story', pie: 'Three ideas: a list, a loop and a rule. Let us put them together, slowly!', html: `<p class="big">${r.story}</p><div class="scene">${r.scene}</div>` },
    { ...playStep(r, ok), pie: 'First do it by hand. Tap the cheesy pizzas!' },
    {
      title: '🐢 The Long Way', pie: 'This works, but it is SO long!',
      html: `<div class="eng">4 small jobs:<br>1️⃣ an empty tray <code>[ ]</code><br>2️⃣ look at each pizza (loop)<br>3️⃣ the guard rule (if)<br>4️⃣ put it on the tray (<code>append</code>)</div><div class="syn pre">${LONG.replace(/</g, '&lt;')}</div><button class="btn sm" id="rd">▶ Run it</button><div class="console" id="do">Real Python answers here.</div>`,
      init: el => $('#rd', el).onclick = async () => { const o = $('#do', el); o.className = 'console'; o.textContent = 'Running…'; try { const x = await runPy(LONG); o.className = 'console' + (x.err ? ' err' : ''); o.textContent = x.err || x.out; } catch (e) { o.className = 'console err'; o.textContent = e.message; } }
    },
    {
      title: '🗜️ Squash It!', pie: 'Let us squash it into ONE line. One piece at a time!', gate: () => ok.sq,
      html: '<div class="eng" id="say">Press the button to add the first piece.</div><div class="syn pre" id="code">cheesy = [ ]</div><button class="btn" id="add">Add the next piece ➜</button><div class="console" id="do">Real Python answers here.</div><div class="fb" id="done"></div>',
      init: (el, upd) => {
        let k = 0; const add = $('#add', el);
        add.onclick = async () => {
          const st = STAGES[k++]; $('#code', el).innerHTML = st.code; $('#say', el).textContent = st.say; add.disabled = true;
          const o = $('#do', el); o.className = 'console'; o.textContent = 'Running…';
          try { const x = await runPy(PZ + st.py + '\nprint(cheesy)\n'); o.className = 'console' + (x.err ? ' err' : ''); o.textContent = x.err || x.out; } catch (e) { o.className = 'console err'; o.textContent = e.message; }
          if (k < STAGES.length) add.disabled = false;
          else { add.style.display = 'none'; ok.sq = 1; $('#done', el).className = 'fb ok'; $('#done', el).textContent = '🎉 That is a LIST COMPREHENSION: list + loop + rule in one line!'; upd(); }
        };
      }
    },
    tryStep('⌨️ Try 1: Take Everyone', 'Small step first! Keep every pizza.', 'Which name should the loop use? <b>p</b> goes first, so it comes after <b>for</b>.', copyAll, ok, 'k1', r, false),
    tryStep('⌨️ Try 2: Add the Rule', 'Now add the guard rule!', r.ask, r.task, ok, 'try', r, true),
    reward
  ];
}
function go(v, i) {
  if (v === 'game') { i = +i || 0; if (i > 0 && !S.done[RUNGS[i - 1].title]) { toast('🔒 Finish the last one first!'); return; } wizard(steps(RUNGS[i], i)); }
  $$('.view').forEach(s => s.classList.toggle('on', s.id === v)); window.scrollTo(0, 0);
}
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); const t = e.target.closest('[data-i]'); if (t) go('game', t.dataset.i); });
{ const st = $('#start'); if (st) st.onclick = () => go('game', 0); }
function paint() {
  const xp = $('#xp'); if (xp) xp.textContent = Object.keys(S.done).length;
  const tr = $('#trail'); if (tr) tr.innerHTML = RUNGS.map((r, i) => { const d = S.done[r.title], lock = i && !S.done[RUNGS[i - 1].title]; return `<button class="stop ${d ? 'done' : lock ? 'lock' : ''}" data-i="${i}" aria-label="${r.title}" title="${r.title}">${d ? '✓' : lock ? '🔒' : i + 1}</button>`; }).join('');
}
paint(); go('home');
if (!$('.view.on')) { const v = $('.view'); if (v) v.classList.add('on'); }
