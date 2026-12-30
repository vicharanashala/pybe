// The painted stall, with a small mission on top of it for each step
// [picture before the mission, picture after it]
const pics = [[1,1],[2,1],[3,4],[1,4],[3,4],[3,5],[2,5],[5,6]];
let packed = false;
const done = new Set(); let taps = new Set();
const css = `.stage{position:relative;overflow:hidden;border-radius:12px;font-size:13px;line-height:1.3}
.stage img{width:100%;display:block;animation:fade .6s}@keyframes fade{from{opacity:.3}}.stage>*:not(img){position:absolute}
.stage .tap{transform:translate(-50%,-50%);padding:6px 10px;border:3px solid #fff;border-radius:20px;background:#c9521f;color:#fff;font-weight:700;animation:pulse 1s infinite alternate}
.card{left:6%;right:6%;top:13%;background:#fff;border-radius:12px;padding:8px;text-align:center;box-shadow:0 4px 12px #0005;animation:pop .4s}
.card button{margin:2px;padding:3px 8px}.hud{right:8px;top:8px;background:#2d211d;color:#fff;border-radius:20px;padding:4px 12px;font-weight:700}
.task{left:8px;bottom:8px;right:8px;background:#fff2d6;border-radius:10px;padding:6px;text-align:center;font-weight:700}
.fly{left:70%;top:58%;font-size:44px;animation:fly 1.6s forwards}
@keyframes pulse{to{scale:1.12}}@keyframes pop{from{scale:.4;opacity:0}}
@keyframes fly{to{left:110%;top:5%;rotate:25deg}}@keyframes shake{50%{translate:10px}}
@media(prefers-reduced-motion:reduce){.stage *{animation-duration:.01s!important;animation-iteration-count:1!important}}`;
document.head.insertAdjacentHTML("beforeend", `<style>${css}</style>`);

const tap = (x,y,label,act) => `<button class="tap" style="left:${x}%;top:${y}%" onclick="${act}">${label}</button>`;
const card = h => `<div class="card" id="card">${h}</div>`;
const sacks = [["Saffron",36,83],["Turmeric",14,82],["Cardamom",55,86]];
const missions = [
  ["Tap “Open order” on the laptop", () => tap(66,61,"🔔 Open order","win(0)"), "📜 Raghav: 2 saffron. “Gift wrap, please”"],
  ["Tap the comma inside the note", () => card(`7 <button onclick="miss()">,</button> Saffron <button onclick="miss()">,</button> "Gift wrap <button onclick="win(1)">,</button> please"`), "✂️ Found the troublemaker!"],
  ["Choose JSON or CSV", () => tap(29,65,"📦 JSON","win(2)")+tap(62,65,"📄 CSV","oops('Sharma ji: CSV is a flat sheet. Where would the list of items go?')"), "📦 JSON keeps a list inside the order"],
  ["Pack the order, then send it", () => packed ? card('<code>{"name": "Saffron", "qty": 2}</code>')+tap(72,66,"🚀 Send","win(3)") : tap(50,68,"📦 Pack with json.dumps","pack()"), `🚀 Sent!<div class="fly">📦</div>`],
  ["Fill the blank and run the code", () => "", "🔓 Unlocked: 2 is still a number"],
  ["Tap each spice sack to add its row", () => sacks.map(([s,x,y],i) => taps.has(i) ? "" : tap(x,y,"+ "+s,`pick(${i})`)).join("") + card("<b>Sheet rows</b><br>"+([...taps].map(i=>sacks[i][0]).join(" | ")||"empty")), "📊 Three items, three rows"],
  ["Fill the blank and run the code", () => "", "💰 ₹900. The books balance!"],
  ["How many rows for 2 items?", () => tap(30,66,"1 row","oops('Meera: That squeezes two items into one row. Try again.')")+tap(70,66,"2 rows","win(7)"), "📒 The ledger is complete!"]
];
function scene(n, ok){
  if(ok) done.add(n);
  const [task, play, prize] = missions[n], won = done.has(n);
  return `<div class="stage"><img src="scene${pics[n][won || (n===3 && packed) ? 1 : 0]}.jpg" alt="Meera at her spice shop in Jaipur">
  <div class="hud">Mission ${n+1} of 8</div>${won ? card(prize) : play()}
  <div class="task">${won ? "✅ Mission complete" : "🎯 "+task}</div></div>`;
}
function win(n){ $("art").innerHTML = scene(n, true); reveal(); }
function pick(i){ taps.add(i); $("art").innerHTML = scene(5, taps.size === 3); if(taps.size === 3) reveal(); }
function miss(){ oops("Sharma ji: That comma separates two values. Look inside the quotes."); const c = $("card"); c.style.animation = "none"; c.offsetWidth; c.style.animation = "shake .3s 2"; }
function pack(){ packed = true; $("art").innerHTML = scene(3); oops("Meera: Packed! My order is now plain text. Send it!"); }
