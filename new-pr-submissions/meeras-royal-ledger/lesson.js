const order = `order = {"id": 7, "items": [{"name": "Saffron", "qty": 2, "price": 450}], "note": "Gift wrap, please ₹"}`;
const steps = [
 {t:"Story",i:"👩🏽‍💼🧺",s:"Meera: Yay, my first order today! But my accountant needs it too.",h:"<p>Meera sells crafts and spices. Her website takes orders. Her accountant wants them in a spreadsheet.</p>"},
 {t:"Problem",i:"💥📜",s:"Meera: Oh no! My customer’s note got cut in half!",h:"<p>Meera splits a line at every comma.</p><pre>'7,Saffron,\"Gift wrap, please\"'.split(\",\")</pre><p>The note breaks in two.</p>"},
 {t:"Think",i:"🤔",s:"Meera: Two doors. Which one keeps my list of items safe?",h:"<p>An order holds a list of items. Which format can keep a list inside it?</p>",q:["JSON","CSV"],a:0,why:"JSON can hold lists and objects inside each other. CSV is a flat table."},
 {t:"JSON",i:"🌐📦",s:"Meera: I’ll pack the whole order in one parcel.",h:"<pre>text = json.dumps(order, ensure_ascii=False, indent=2)\nback = json.loads(text)</pre><p><code>dumps</code> makes text. <code>loads</code> rebuilds the data, and numbers stay numbers. <code>ensure_ascii=False</code> keeps ₹ readable.</p>"},
 {t:"Run JSON",i:"🧪",s:"Meera: The parcel is locked! Help me open it.",run:{code:`import json\n${order}\ntext = json.dumps(order, ensure_ascii=False, indent=2)\nback = json.___(text)\nprint(back["items"][0]["qty"] + 1)`,opts:["load","loads","dumps"],want:"3"}},
 {t:"CSV",i:"📊",s:"Accountant: Rows and columns, please!",h:"<pre>w = csv.DictWriter(f, fieldnames=[\"name\", \"qty\", \"note\"])\nw.writeheader()\nw.writerow(row)</pre><p>CSV quotes the comma safely. With a real file, use <code>open(path, \"w\", newline=\"\", encoding=\"utf-8\")</code>. Reading it back gives <b>text</b>, even for numbers.</p>"},
 {t:"Run CSV",i:"🧮",s:"Accountant: Why can’t I add up this total?",run:{code:`import csv, io\nf = io.StringIO()\nw = csv.DictWriter(f, fieldnames=["name", "qty", "note"])\nw.writeheader()\nw.writerow({"name": "Saffron", "qty": 2, "note": "Gift wrap, please"})\nf.seek(0)\nrow = next(csv.DictReader(f))\nprint(___(row["qty"]) * 450)`,opts:["str","int","len"],want:"900"}},
 {t:"Complete",i:"🏆👑",s:"Meera: You saved my royal ledger!",h:"<p>Use JSON for nested data. Use CSV for flat tables, and convert the numbers after reading.</p>"}
];
const word=(w,means,use)=>`<div class="tip"><b>New word: <code>${w}</code></b><br>${means}<br>How to use it: <code>${use}</code></div>`;
const M="Meera", R="Raghav (customer)", S="Sharma ji (accountant)";
const page=(big,scene_,chat,reply,learn,hook)=>({big,when:scene_,chat,reply,h:learn,hook});
[
 page("The message that started it all","Monday, 4 pm. The bazaar is loud, the chai is hot, and Meera’s laptop goes ting!",
  [[R,"Meera ji, my sister gets married on Friday. I need your best saffron!"],[M,"A wedding! This parcel must be perfect."]],
  "Meera: 2 saffron, gift wrap. But my accountant, Sharma ji, needs this order too. He keeps the shop’s money records and closes them at six.",
  `<p>Meera keeps each order as a <b>dictionary</b>: labels with their values, like <code>{"qty": 2}</code>.</p>`,"Two hours left. She takes a shortcut…"),
 page("The note that tore in two","4:20 pm. Meera types the order as one line and cuts it at every comma. Then her phone rings.",
  [[S,"Meera! Your order has 4 pieces. I expected 3!"],[M,"But I typed it correctly…"]],
  "Meera: The customer’s note has its own comma! My shortcut cut it in half.",
  `<pre>line = '7,Saffron,"Gift wrap, please"'\nprint(line.split(","))</pre>`+word("split","Cuts text at every mark you give it. It does not understand quotes.",'"a,b".split(",")  gives ["a", "b"]'),"Before she can fix it, ting! again"),
 page("The order grows","4:35 pm. Raghav has been talking to his mother.",
  [[R,"Add cardamom and turmeric too!"],[M,"Now one order holds a whole list of items. What can carry that?"]],
  "Meera: JSON! Like small boxes packed inside one big parcel.",
  word("JSON","A way to write data as text, so another program can rebuild it.",'{"items": ["saffron", "cardamom"]}'),"But how does data become text?"),
 page("Seal the parcel","4:50 pm. The website that books the courier is waiting.",
  [["Website","I can’t reach inside your Python. Send me text!"],[M,"Then I’ll pack my order into text."]],
  "Website: Parcel received! Now to open it…",
  word("json.dumps","“Dump to string”. A string means text. It packs data into text.",'text = json.dumps(order)')+word("json.loads","“Load from string”. It turns that text back into data.",'order = json.loads(text)'),"The website is stuck. Can you help?"),
 page("The locked parcel","5:05 pm. The courier leaves at six, and the screen is blinking.",
  [["Website","I see one long line of text. How many saffron packs are inside?"],[M,"Quick! Do I pack again, or unpack?"]],
  "Website: 2 packs, and 1 extra makes 3. Courier booked!","","Now Sharma ji is at the door"),
 page("Rows for Sharma ji","5:20 pm. He arrives with his spectacles and very little patience.",
  [[S,"No boxes inside boxes! Give me rows and columns."],[M,"One row for each item, then. And my comma?"]],
  "Meera: Every item has its row, and the note stayed whole.",
  word("CSV","A plain text table: one line per row, commas between columns.",'name,qty,note')+word("csv.DictWriter","Writes dictionaries as rows and protects commas with quotes.",'writer.writerow({"name": "Saffron", "qty": 2})')+word("csv.DictReader","Reads each row back as a dictionary.",'for row in csv.DictReader(f): print(row)'),"He adds it up and frowns"),
 page("The missing ₹900","5:40 pm. Sharma ji taps his calculator. Then taps it again.",
  [[S,"2 packs at ₹450. Why won’t your sheet give me ₹900?"],[M,"It says 2. Isn’t that a number?"]],
  "Meera: CSV handed it back as text. int made it a number again!",
  word("int","Turns text such as “2” into the number 2, so you can do maths.",'int("2") * 450'),"Will the gift reach the wedding?"),
 page("A wedding and a happy shop","Friday evening. Shehnai music drifts in, and so does a message.",
  [[R,"The saffron arrived, beautifully wrapped. My sister cried happy tears!"],[M,"One last order: 2 different items. How many CSV rows below the heading?"]],
  "Meera: Right! You can run my shop now.",
  `<p><b>You learned:</b> JSON for nested data, CSV for tables, and <code>int()</code> after reading numbers.</p>`,"")
].forEach((r,i)=>{ delete steps[i].q; Object.assign(steps[i], r); });
const notes=(title,items)=>`<h3>${title}</h3><ul>${items.map(x=>`<li>${x}</li>`).join("")}</ul>`;
steps[1].h += notes("The right tool",["Python’s <code>csv</code> module understands quotes, so a comma inside a note stays in one value.","<code>next(csv.reader([line]))</code> gives 3 values from Meera’s line."]);
steps[3].h += notes("What changes in JSON",["<code>dict</code> becomes an object, <code>list</code> and <code>tuple</code> become arrays.","<code>True</code> becomes <code>true</code>, <code>None</code> becomes <code>null</code>.","A tuple comes back as a list. A <code>set</code> raises <code>TypeError</code>.","<code>dumps</code> / <code>loads</code> work with text. <code>dump</code> / <code>load</code> work with files.","Broken text makes <code>loads</code> raise <code>json.JSONDecodeError</code>."]);
steps[5].h += notes("Remember",["Open CSV files with <code>newline=\"\"</code> to avoid line-ending problems.","Use <code>encoding=\"utf-8\"</code> for ₹ and Hindi text.","Lists inside a row are saved as plain text, so give each item its own row."]);
steps[6].h += notes("Predict, then try",["What does <code>print(\"2\" * 3)</code> show? It shows <code>222</code>, because text repeats.","<code>print(int(\"2\") * 3)</code> shows <code>6</code>."]);
steps[4].run.hint = "You have text and want data back. Think “load from string”.";
steps[6].run.hint = "row[\"qty\"] is text. Which function makes a whole number?";
const table = (title, rows) => `<b>${title}</b><table style="width:100%;border-collapse:collapse;font-size:16px;margin-top:8px">` +
  rows.map(r=>`<tr>${r.map(c=>`<td style="border:1px solid #eadfd2;padding:6px">${c}</td>`).join("")}</tr>`).join("") + `</table>`;
const head = ["item","qty","note"], good = ["Saffron","2","Gift wrap, please"];
const views = [
  table("New order", [head, good]),
  table("Broken by split(\",\")", [head, ["Saffron",'"Gift wrap','please" ⚠️']]),
  table("One order, a list inside", [["order 7","items → [Saffron, …]"]]),
  table("JSON parcel", [["qty","2 (number)"],["note","Gift wrap, please ₹"]]),
  table("Waiting to be rebuilt", [["text","{ \"id\": 7, … }"]]),
  table("Accountant’s sheet", [head, good]),
  table("Total is not ready", [["qty",'"2" (text)'],["total","?"]]),
  table("Ledger balanced ✅", [head.concat("total"), good.concat("₹900")])
];
const solved = { 4: table("Order rebuilt ✅", [["qty","2 (number)"],["qty + 1","3"]]), 6: views[7] };
let py, now = 0;
const $ = id => document.getElementById(id);
const msg=(who,t,d=0)=>`<div class="msg" style="animation-delay:${d*.8}s"><b>${who}</b> ${t}</div>`;
function drawNav(){
  $("nav").innerHTML = steps.map((x,i)=>`<button ${i===now?'aria-current="step"':''} ${i && !done.has(i-1) ? 'disabled title="Finish the step before this one"' : ''} onclick="show(${i})">${i+1}. ${x.t}</button>`).join("");
}
function show(n){
  if(n && !done.has(n-1)) return;
  now = n; const s = steps[n];
  drawNav();
  $("art").innerHTML = scene(n);
  let h = `<div class="kicker">Step ${n+1} of 8: ${s.t}</div><h2>${s.big}</h2><p class="lead">${s.when}</p>` + s.chat.map(([w,t],i)=>msg(w,t,i)).join("");
  h += `<p class="turn">🎯 Your turn: ${missions[n][0]}</p>`;
  if(s.run) h += `<pre>${s.run.code}</pre><label>Fill the blank: <select id="pick">${s.run.opts.map(o=>`<option>${o}</option>`).join("")}</select></label> <button onclick="run()">Run code</button><pre id="out">Output appears here.</pre>`;
  h += `<div id="reply" aria-live="polite"></div><div id="more" hidden>${s.h}${n < 7 ? `<button onclick="show(${n+1})">${s.hook} ➜</button>` : ""}</div>`;
  if(n === 7) h = h.replace(/<\/div>$/, `<p><button onclick="reset()">↺ Reset my progress</button></p></div>`);
  $("page").innerHTML = h;
  if(done.has(n)) reveal();
}
function reveal(){ oops(steps[now].reply); $("more").hidden = false; drawNav(); }
function oops(t){ const i = t.indexOf(":"); $("reply").innerHTML = msg(t.slice(0,i), t.slice(i+1)); }
function reset(){ done.clear(); taps.clear(); packed = false; show(0); }
async function run(){
  const r = steps[now].run, out = $("out");
  out.textContent = "Running…";
  try{
    py = py || await loadPyodide();
    let text = "";
    py.setStdout({batched: t => text += t + "\n"});
    await py.runPythonAsync(r.code.replace("___", $("pick").value));
    const ok = text.trim() === r.want;
    out.textContent = text + (ok ? "Correct! Meera’s record is right." : "Not yet. Try another choice.");
    if(ok) { $("icon").innerHTML = solved[now]; $("art").innerHTML = scene(now, true); reveal(); }
  }catch(e){ out.textContent = "Python stopped: " + e.message.trim().split("\n").pop() + "\nTry another choice."; }
}
show(0);
