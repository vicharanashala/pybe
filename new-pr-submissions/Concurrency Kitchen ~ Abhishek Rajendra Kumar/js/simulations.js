const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]));

export function renderSimulation(container, type, chapterId) {
  if (!container) return;
  const renderers = { timeline, workers, race, eventloop, coroutine, queue, pipeline, benchmark };
  (renderers[type] || timeline)(container, chapterId);
}

function timeline(root) {
  root.innerHTML = `<div class="sim-controls"><label>Task durations <span id="duration-readout">2, 3, 1 seconds</span></label><input id="task-duration" type="range" min="1" max="5" value="3"><div class="sim-button-row"><button class="sim-button primary" id="run-model">Run comparison</button><button class="sim-button" id="reset-model">Reset</button></div></div><div class="timeline-results" id="timeline-results"><p class="sim-placeholder">Run the model to compare sequential and overlapping I/O waits.</p></div>`;
  const slider = root.querySelector("#task-duration");
  slider.addEventListener("input", () => root.querySelector("#duration-readout").textContent = `2, ${slider.value}, 1 seconds`);
  root.querySelector("#run-model").addEventListener("click", () => {
    const durations = [2, Number(slider.value), 1];
    const sequential = durations.reduce((a, b) => a + b, 0);
    const concurrent = Math.max(...durations);
    root.querySelector("#timeline-results").innerHTML = `<div class="metric-grid"><div class="metric"><span>Sequential estimate</span><strong>${sequential}s</strong><small>2 + ${durations[1]} + 1</small></div><div class="metric metric-highlight"><span>Concurrent I/O estimate</span><strong>${concurrent}s</strong><small>Longest wait dominates</small></div></div>${durations.map((d, i) => `<div class="timeline-row"><b>Task ${"ABC"[i]}</b><div class="timeline-track"><i style="width:${d / sequential * 100}%"></i></div><span>${d}s</span></div>`).join("")}<p class="sim-explanation">Assumption: tasks are independent I/O waits that can overlap, with no startup or resource-limit overhead.</p>`;
  });
  root.querySelector("#reset-model").addEventListener("click", () => { slider.value = 3; slider.dispatchEvent(new Event("input")); root.querySelector("#timeline-results").innerHTML = `<p class="sim-placeholder">Run the model to compare sequential and overlapping I/O waits.</p>`; });
}

function workers(root, chapterId) {
  const processMode = chapterId === 3;
  root.innerHTML = `<div class="sim-controls"><label>Workers <strong id="worker-count">2</strong></label><input id="worker-slider" type="range" min="1" max="5" value="2"><label>Tasks <strong id="task-count">8</strong></label><input id="task-slider" type="range" min="2" max="12" value="8"><button class="sim-button primary" id="run-workers">Run assignment</button></div><div id="worker-output" class="worker-output"><p class="sim-placeholder">Adjust the controls and run the worker model.</p></div><p class="sim-explanation">${processMode ? "Conceptual process lanes: independent CPU tasks may run in parallel on separate cores." : "Conceptual thread lanes: I/O waits overlap while threads share one process memory."}</p>`;
  const worker = root.querySelector("#worker-slider"), tasks = root.querySelector("#task-slider");
  worker.addEventListener("input", () => root.querySelector("#worker-count").textContent = worker.value);
  tasks.addEventListener("input", () => root.querySelector("#task-count").textContent = tasks.value);
  root.querySelector("#run-workers").addEventListener("click", () => {
    const n = Number(worker.value), total = Number(tasks.value);
    root.querySelector("#worker-output").innerHTML = Array.from({length:n}, (_, i) => {
      const assigned = Array.from({length:Math.ceil((total-i)/n)}, (_, j) => i + 1 + j*n).filter(x => x <= total);
      return `<div class="worker-lane"><b>${processMode ? "Process" : "Thread"} ${i+1}</b><div class="worker-task-list">${assigned.map(x => `<span>Task ${x}</span>`).join("")}</div></div>`;
    }).join("") + `<p class="sim-explanation">${total} tasks distributed across ${n} worker lane(s). This is a scheduling illustration, not a live thread/process runtime.</p>`;
  });
}

function race(root) {
  root.innerHTML = `<div class="race-demo"><div class="race-balance"><span>Shared counter</span><strong id="race-value">10</strong></div><label class="toggle-label"><input id="lock-toggle" type="checkbox" checked> Protect updates with a lock</label><button class="sim-button primary" id="race-run">Simulate two workers adding 1</button><div id="race-result" class="sim-explanation">With the lock, both increments are preserved.</div></div>`;
  root.querySelector("#race-run").addEventListener("click", () => {
    const locked = root.querySelector("#lock-toggle").checked;
    root.querySelector("#race-value").textContent = locked ? "12" : "11";
    root.querySelector("#race-result").textContent = locked
      ? "Protected model: Worker A increments, then Worker B increments. Both updates survive."
      : "Illustrative lost update: both workers read 10, both compute 11, and the last write wins. Real race outcomes depend on interleaving; this is a deliberately chosen example.";
  });
}

function eventloop(root) {
  root.innerHTML = `<div class="event-loop-demo"><div class="sim-button-row"><button class="sim-button primary" id="step-loop">Next step</button><button class="sim-button" id="auto-loop">Play</button><button class="sim-button" id="reset-loop">Reset</button></div><div class="loop-status" id="loop-status">Ready — press Next step to see the event loop.</div><div class="loop-lanes" id="loop-lanes"></div></div>`;
  const steps = ["Task A starts running.", "Task A reaches await and suspends while its I/O is pending.", "Task B is ready, so the event loop runs Task B.", "Task B also suspends at await.", "The awaited operation for Task A completes; Task A becomes ready.", "The event loop resumes Task A after await.", "Task B's operation completes and Task B resumes.", "Both tasks are complete."];
  let index = 0, timer = null;
  const draw = () => {
    root.querySelector("#loop-status").textContent = steps[Math.min(index, steps.length-1)];
    root.querySelector("#loop-lanes").innerHTML = ["A","B"].map((name, i) => {
      const state = index === 0 ? (i===0?"Ready":"Waiting") :
        (i===0 ? (index<2?"Running":index<5?"Waiting":index<7?"Running":"Complete") :
         (index<3?"Ready":index<4?"Running":index<6?"Waiting":index<7?"Running":"Complete"));
      return `<div class="loop-lane"><b>Task ${name}</b><span class="state-pill state-${state.toLowerCase()}">${state}</span></div>`;
    }).join("");
  };
  const stop = () => { if (timer) clearInterval(timer); timer = null; root.querySelector("#auto-loop").textContent = "Play"; };
  root.querySelector("#step-loop").addEventListener("click", () => { stop(); index = Math.min(index+1, steps.length-1); draw(); });
  root.querySelector("#auto-loop").addEventListener("click", () => {
    if (timer) { stop(); return; }
    if (index >= steps.length-1) index = 0;
    root.querySelector("#auto-loop").textContent = "Pause";
    timer = setInterval(() => { index = Math.min(index+1, steps.length-1); draw(); if(index===steps.length-1) stop(); }, 900);
  });
  root.querySelector("#reset-loop").addEventListener("click", () => { stop(); index=0; draw(); });
  draw();
}

function coroutine(root) {
  root.innerHTML = `<div class="sim-controls"><label>Wait A <strong id="wait-a-label">3s</strong></label><input id="wait-a" type="range" min="1" max="5" value="3"><label>Wait B <strong id="wait-b-label">1s</strong></label><input id="wait-b" type="range" min="1" max="5" value="1"><button class="sim-button primary" id="run-coroutines">Run coroutine model</button></div><div id="coroutine-output" class="coroutine-output"><p class="sim-placeholder">Run to see coroutines suspend and resume.</p></div>`;
  const a=root.querySelector("#wait-a"), b=root.querySelector("#wait-b");
  a.addEventListener("input",()=>root.querySelector("#wait-a-label").textContent=`${a.value}s`);
  b.addEventListener("input",()=>root.querySelector("#wait-b-label").textContent=`${b.value}s`);
  root.querySelector("#run-coroutines").addEventListener("click",()=>{
    const rows=[["A",Number(a.value)],["B",Number(b.value)]];
    root.querySelector("#coroutine-output").innerHTML=rows.map(([name,d])=>`<div class="coroutine-row"><b>Coroutine ${name}</b><div class="coroutine-states"><span>Start</span><span>await</span><span>Resume at ${d}s</span></div></div>`).join("")+`<p class="sim-explanation">Both start, then suspend. B resumes first because its simulated wait (${b.value}s) is shorter. The browser is modelling coroutine states; it is not running Python asyncio.</p>`;
  });
}

function queue(root) {
  root.innerHTML = `<div class="sim-controls"><label>Queue capacity <strong id="capacity-label">3</strong></label><input id="capacity" type="range" min="1" max="5" value="3"><div class="sim-button-row"><button class="sim-button primary" id="queue-produce">Produce item</button><button class="sim-button" id="queue-consume">Consume item</button><button class="sim-button" id="queue-reset">Reset queue</button></div></div><div class="queue-visual"><div><span class="queue-heading">BUFFER</span><div id="queue-slots" class="queue-slots"></div></div><div class="queue-status" id="queue-status">Queue is empty.</div></div>`;
  let items=[];
  const cap=root.querySelector("#capacity");
  const draw=()=>{const max=Number(cap.value);root.querySelector("#queue-slots").innerHTML=Array.from({length:max},(_,i)=>`<span class="${items[i]?"occupied":""}">${items[i]||"Empty"}</span>`).join("");root.querySelector("#queue-status").textContent=`${items.length}/${max} slots used${items.length===max?" · Full — producer waits":items.length===0?" · Empty — consumer waits":""}.`;};
  cap.addEventListener("input",()=>{root.querySelector("#capacity-label").textContent=cap.value;items=items.slice(0,Number(cap.value));draw();});
  root.querySelector("#queue-produce").addEventListener("click",()=>{if(items.length>=Number(cap.value)){root.querySelector("#queue-status").textContent="Queue full: producer cannot add another item until a consumer removes one.";return;}items.push(`Item ${items.length?Number(items.at(-1).split(" ")[1])+1:1}`);draw();});
  root.querySelector("#queue-consume").addEventListener("click",()=>{if(!items.length){root.querySelector("#queue-status").textContent="Queue empty: consumer has nothing to process.";return;}items.shift();draw();});
  root.querySelector("#queue-reset").addEventListener("click",()=>{items=[];draw();});
  draw();
}

function pipeline(root) {
  root.innerHTML = `<div class="sim-controls"><label>Producer speed <strong id="producer-speed-label">3</strong></label><input id="producer-speed" type="range" min="1" max="5" value="3"><label>Consumer workers <strong id="consumer-workers-label">2</strong></label><input id="consumer-workers" type="range" min="1" max="4" value="2"><button class="sim-button primary" id="pipeline-run">Run pipeline model</button></div><div id="pipeline-output" class="pipeline-output"><p class="sim-placeholder">Configure the pipeline and run it.</p></div>`;
  const p=root.querySelector("#producer-speed"),c=root.querySelector("#consumer-workers");
  p.addEventListener("input",()=>root.querySelector("#producer-speed-label").textContent=p.value);
  c.addEventListener("input",()=>root.querySelector("#consumer-workers-label").textContent=c.value);
  root.querySelector("#pipeline-run").addEventListener("click",()=>{const workers=Number(c.value), speed=Number(p.value);root.querySelector("#pipeline-output").innerHTML=`<div class="pipeline-stages"><div><b>Producer</b><span>${speed} items / round</span></div><div class="pipeline-arrow">→</div><div><b>Bounded queue</b><span>Buffer + backpressure</span></div><div class="pipeline-arrow">→</div><div><b>${workers} consumer(s)</b><span>Processing stage</span></div></div><p class="sim-explanation">${speed>workers?"Producer can outpace consumers: the queue fills and backpressure slows production.":speed===workers?"Production and consumption are balanced in this simplified model.":"Consumers may have spare capacity while waiting for new items."}</p>`;});
}

function benchmark(root) {
  root.innerHTML = `<div class="sim-controls"><label>Number of tasks <strong id="bench-count-label">6</strong></label><input id="bench-count" type="range" min="2" max="12" value="6"><label>Each I/O wait <strong id="bench-delay-label">2s</strong></label><input id="bench-delay" type="range" min="1" max="5" value="2"><button class="sim-button primary" id="bench-run">Compare models</button></div><div id="bench-results" class="timeline-results"><p class="sim-placeholder">Run the comparison to estimate elapsed time.</p></div>`;
  const n=root.querySelector("#bench-count"),d=root.querySelector("#bench-delay");
  n.addEventListener("input",()=>root.querySelector("#bench-count-label").textContent=n.value);
  d.addEventListener("input",()=>root.querySelector("#bench-delay-label").textContent=`${d.value}s`);
  root.querySelector("#bench-run").addEventListener("click",()=>{const sequential=Number(n.value)*Number(d.value),concurrent=Number(d.value);root.querySelector("#bench-results").innerHTML=`<div class="metric-grid"><div class="metric"><span>Sequential estimate</span><strong>${sequential}s</strong><small>${n.value} × ${d.value}s</small></div><div class="metric metric-highlight"><span>Overlapping I/O estimate</span><strong>${concurrent}s</strong><small>All waits overlap</small></div></div><p class="sim-explanation">Idealized estimate: ignores network limits, startup, scheduling, retries and processing time. This is not a measured Python benchmark.</p>`;});
}
