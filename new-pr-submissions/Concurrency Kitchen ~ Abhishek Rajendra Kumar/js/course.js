import { loadStoredProgress, saveStoredProgress } from "./storage.js";
import { renderProgress } from "./progress.js";
import { renderSimulation } from "./simulations.js";

const $ = (selector) => document.querySelector(selector);
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

export async function initializeCourse(loaders) {
  const modules = await Promise.all(loaders.map((load) => load()));
  const chapters = modules.map((module) => module.default);
  const progress = loadStoredProgress(chapters.length);
  let current = progress.currentChapter;

  const isUnlocked = (id) => id === 1 || progress.completedChapters.includes(id - 1);
  const isComplete = (id) => progress.completedChapters.includes(id);
  const quizPassed = (id) => progress.quizPassed.includes(id);
  const missionCleared = (id) => Array.isArray(progress.missionClears) && progress.missionClears.includes(id);
  const level = () => Math.floor(progress.xp / 250) + 1;
  const rankName = () => ["Concurrency Rookie", "Thread Tamer", "Async Explorer", "Event-Loop Ace", "Concurrency Wizard", "Python Legend"][Math.min(level() - 1, 5)];
  const xpInLevel = () => progress.xp % 250;
  const quizBank = {
    1: { q: "Three independent API calls each wait 1 second. Which statement best describes async concurrency?", a: ["All calls must finish one by one", "The waits can overlap, so elapsed time can approach 1 second", "The CPU executes all three at the exact same instant"], correct: 1, why: "The requests spend time waiting on I/O, so their waiting periods can overlap." },
    2: { q: "In Python, what is a common strength of threads?", a: ["Using every CPU core for Python bytecode by default", "Isolating each thread in separate memory", "Overlapping I/O waits"], correct: 2, why: "Threads can switch while one is waiting for I/O; they share a process's memory." },
    3: { q: "Which workload is often a good fit for multiprocessing?", a: ["Waiting for one network response", "A CPU-heavy calculation that can be split", "Updating a label in the UI"], correct: 1, why: "Separate processes can execute CPU work on multiple cores." },
    4: { q: "Two threads update the same shared counter. What protects the critical section?", a: ["A longer sleep", "A larger print statement", "A lock"], correct: 2, why: "A lock coordinates access so only the permitted thread enters the critical section at a time." },
    5: { q: "What does non-blocking I/O allow a program to do?", a: ["Remove all network latency", "Make progress on other work while I/O is pending", "Make every operation instantaneous"], correct: 1, why: "The program can schedule other ready work instead of sitting idle during a wait." },
    6: { q: "What does await do inside an async function?", a: ["Starts a new operating-system process", "Turns the function into a normal synchronous function", "Suspends that coroutine until the awaitable completes"], correct: 2, why: "await gives control back while the awaited operation is pending, then resumes the coroutine." },
    7: { q: "What is the event loop mainly responsible for?", a: ["Creating a CPU core for each coroutine", "Scheduling and resuming ready asynchronous tasks", "Compiling Python source to machine code"], correct: 1, why: "The event loop coordinates task execution and resumes coroutines when awaited work is ready." },
    8: { q: "Which asyncio feature is useful for limiting simultaneous work?", a: ["print()", "str.join()", "asyncio.Semaphore"], correct: 2, why: "A semaphore limits how many tasks can hold a permit concurrently." },
    9: { q: "A service calls many external APIs. Which is a useful production safeguard?", a: ["Unlimited simultaneous requests", "Timeouts and bounded concurrency", "Retry forever without delay"], correct: 1, why: "Timeouts bound waiting and concurrency limits protect your app and upstream services." },
    10: { q: "When comparing sequential and concurrent I/O, what is the fairest approach?", a: ["Compare unrelated tasks on different machines", "Assume concurrency is always faster", "Measure elapsed time under the same workload and constraints"], correct: 2, why: "A meaningful benchmark holds the workload and environment steady and measures actual elapsed time." }
  };
  const missionBank = {
    1: [
      ["Three independent API calls each wait 2 seconds.", "How should the station fetch all three readings?", ["Wait for each request one by one","Start all requests and await them together","Create three CPU processes"], 1, "Independent I/O waits can overlap, so total time can approach the longest wait."],
      ["The dashboard freezes while a request is pending.", "What should happen while that request waits?", ["Other ready work should continue","The app should spin in a busy loop","The whole program should block"], 0, "Concurrency allows useful work to continue while I/O is pending."],
      ["Three requests do not depend on one another.", "Why is it safe to overlap these operations?", ["They share one mutable result","They must finish in a fixed order","No result depends on another request"], 2, "Independent operations can overlap without waiting for one another's results."]
    ],
    2: [
      ["A downloader spends most of its time waiting for network data.", "Which Python tool is a practical fit?", ["threading.Thread","A process for every byte","time.sleep()"], 0, "Threads are useful for overlapping I/O waits."],
      ["Two workers read the same in-memory configuration.", "What do threads in one process normally share?", ["Separate memory spaces","The process memory space","Separate operating systems"], 1, "Threads in one process share memory, so shared state needs care."],
      ["One thread is blocked on a network response.", "Why can another thread make progress?", ["The waiting thread owns every core","Network latency disappears","The scheduler can run another ready thread"], 2, "A thread waiting on I/O need not prevent other ready threads from running."]
    ],
    3: [
      ["A batch job spends most of its time calculating image transforms.", "Which approach is most suitable?", ["Multiprocessing across processes","One thread that sleeps","An async function with no awaits"], 0, "Separate processes can execute CPU work in parallel across cores."],
      ["Workers process independent chunks of a dataset.", "How should the work be divided?", ["Give every worker the same mutable chunk","Give each process a distinct chunk","Ask each worker to wait"], 1, "Independent chunks reduce coordination and make parallel work practical."],
      ["Process startup and data transfer are expensive.", "What should you evaluate before adding more processes?", ["More processes always improve speed","Only the number of print calls","Whether overhead outweighs added parallelism"], 2, "Parallelism has startup, communication and coordination costs."]
    ],
    4: [
      ["Two threads both read counter=10 before writing.", "What can cause an increment to disappear?", ["A lost update","The counter is an integer","The threads have different names"], 0, "Both can compute 11 from the same old value; the later write overwrites the other."],
      ["Two threads update a shared account balance.", "What protects the critical section?", ["A print statement","A lock around the update","A random delay"], 1, "A lock ensures only the permitted thread enters the protected section."],
      ["A worker exits its critical section because of an exception.", "Which pattern helps release its lock safely?", ["Never release the lock","Ignore all exceptions","Use a with-lock context manager"], 2, "A context manager releases the lock when the block exits, including exceptional exits."]
    ],
    5: [
      ["A socket is not ready, but other tasks can run.", "What does non-blocking I/O enable?", ["Progress on other work while waiting","Zero network latency","Instant responses"], 0, "The caller can avoid sitting idle while I/O is pending."],
      ["A service polls a socket continuously and wastes CPU.", "What is a better approach?", ["Poll faster","Wait for readiness notification","Restart the process repeatedly"], 1, "Readiness notification avoids busy-waiting and resumes work when I/O is ready."],
      ["A remote service is slow.", "What does non-blocking I/O not guarantee?", ["Other work can progress","The caller can avoid blocking","The remote service becomes faster"], 2, "Non-blocking changes how the caller waits; it does not remove network latency."]
    ],
    6: [
      ["An async function reaches await fetch_data().", "What happens while the operation is pending?", ["The coroutine can suspend and yield control","A new process is always created","The whole event loop must stop"], 0, "await suspends the current coroutine while other ready tasks can run."],
      ["A function contains await but starts with def.", "What is required for a coroutine function?", ["Replace await with print","Declare it with async def","Move it into a thread"], 1, "Python coroutine functions are declared with async def."],
      ["An async function is called but its coroutine is never scheduled.", "What is missing?", ["A lock","A second CPU core","Awaiting or scheduling the coroutine"], 2, "Calling an async function creates a coroutine object; it must be awaited or scheduled."]
    ],
    7: [
      ["Task A awaits network I/O. Task B is ready.", "Who schedules the next ready coroutine?", ["The event loop","The database server","A new CPU core per coroutine"], 0, "The event loop schedules ready tasks and resumes them when awaited work completes."],
      ["An async function calls time.sleep(3).", "What is the danger?", ["It creates three tasks","It blocks the event-loop thread","It makes all I/O concurrent"], 1, "time.sleep blocks the thread; asyncio.sleep suspends without blocking the event loop."],
      ["Several coroutines share one event-loop thread.", "How do they make progress?", ["All execute Python at once","Each gets a CPU core","They take turns at suspension or yield points"], 2, "Cooperative scheduling switches tasks at suspension points; it is concurrency, not CPU parallelism."]
    ],
    8: [
      ["An API allows at most four simultaneous requests.", "Which primitive can enforce the limit?", ["asyncio.Semaphore(4)","asyncio.Queue(maxsize=0)","asyncio.sleep(4)"], 0, "A semaphore limits how many tasks can hold a permit concurrently."],
      ["A producer creates jobs faster than workers process them.", "What helps apply backpressure?", ["An unbounded list","A bounded asyncio.Queue","Unlimited worker tasks"], 1, "A bounded queue makes producers wait when the buffer is full."],
      ["A task holds one semaphore permit.", "When can another task acquire it?", ["Immediately while it is held","After restarting the loop","After the first task releases it"], 2, "A permit becomes available when its holder releases it."]
    ],
    9: [
      ["Your service fans out to 500 external API calls.", "What is the safest default strategy?", ["Bound concurrency and set timeouts","Launch unlimited requests","Retry forever without delay"], 0, "Concurrency caps protect resources and upstream services; timeouts bound waiting."],
      ["An upstream API is temporarily unavailable.", "What makes retries safer?", ["Retry in an infinite loop","Use a retry limit with backoff","Remove all timeouts"], 1, "Bounded retries with backoff reduce retry storms and give dependencies time to recover."],
      ["A batch should preserve successful results despite partial failures.", "What should the collector do?", ["Crash on the first failure","Discard every success","Capture per-request errors and continue"], 2, "Per-task error handling preserves successful results while reporting failures."]
    ],
    10: [
      ["You compare sequential and concurrent versions of the same workload.", "Which benchmark is trustworthy?", ["Same workload and environment, repeated measurements","Different workloads on different machines","One uncontrolled run of each"], 0, "A fair benchmark controls workload and environment, then measures consistently."],
      ["The concurrent version wins one tiny test.", "What should happen before claiming a production win?", ["Assume it always scales","Repeat with representative load and measure resources","Ignore errors and tail latency"], 1, "Representative tests should measure throughput, latency, errors and resource use."],
      ["Concurrency improves throughput but sharply increases memory use.", "What is the right decision?", ["Ship immediately","Increase concurrency without limits","Balance throughput with memory, latency and reliability"], 2, "Production design balances performance against resource limits and reliability."]
    ]
  };
  const persist = () => {
    progress.currentChapter = current;
    saveStoredProgress(progress);
    renderProgress(progress, chapters.length);
    renderChapterNav();
  };

  function renderChapterNav() {
    const nav = $("#chapter-nav");
    nav.innerHTML = `<a class="nav-home ${current === 0 ? "is-active" : ""}" href="#home" data-route="home">
      <span class="nav-icon" aria-hidden="true">⌂</span><span>Mission control</span></a><div class="nav-divider"></div>`;
    nav.querySelector('[data-route="home"]').addEventListener("click", (event) => {
      event.preventDefault();
      openHome();
    });
    chapters.forEach((chapter) => {
      const unlocked = isUnlocked(chapter.id);
      const complete = isComplete(chapter.id);
      const item = document.createElement("a");
      item.href = unlocked ? `#chapter-${chapter.id}` : "#locked";
      item.className = `chapter-nav-item ${current === chapter.id ? "is-active" : ""} ${!unlocked ? "is-locked" : ""}`;
      item.setAttribute("aria-label", `Chapter ${chapter.id}: ${chapter.title}${complete ? ", completed" : unlocked ? "" : ", locked"}`);
      item.innerHTML = `<span class="nav-chapter-number">${String(chapter.id).padStart(2, "0")}</span>
        <span class="nav-chapter-title">${escapeHtml(chapter.title)}</span>
        <span class="nav-state" aria-hidden="true">${complete ? "✓" : unlocked ? "›" : "🔒"}</span>`;
      item.addEventListener("click", (event) => {
        event.preventDefault();
        if (!unlocked) {
          showToast(`Complete Chapter ${chapter.id - 1} to unlock this chapter.`);
          return;
        }
        openChapter(chapter.id);
      });
      nav.appendChild(item);
    });
  }

  function openHome() {
    current = 0;
    $("#main-content").innerHTML = `
      <header class="topbar">
        <button class="icon-button menu-toggle" id="menu-toggle" type="button" aria-label="Open course navigation" aria-controls="course-sidebar" aria-expanded="false">☰</button>
        <div class="breadcrumb"><span>PY-01 STATION</span><span>/</span><strong>MISSION CONTROL</strong></div>
        <div class="topbar-right"><span class="status-dot"></span><span class="topbar-note">SYSTEM ONLINE · SECTOR 01</span><div class="avatar">OP</div></div>
      </header>
      <section class="page-content">
        <div class="welcome-row"><div><div class="eyebrow"><span class="eyebrow-line"></span> PY-01 // TRAINING SIMULATION</div>
          <h1>MISSION: RESTORE<br><span class="heading-accent">the event loop.</span></h1>
          <p class="hero-description">Your station is running on a single overloaded worker. Learn concurrency, restore the systems, and get every mission back online.</p></div>
          <div class="hero-art mission-art" aria-hidden="true"><div class="space-grid"></div><div class="planet planet-main"></div><div class="planet planet-small"></div><div class="orbit-ring orbit-one"></div><div class="orbit-ring orbit-two"></div><div class="station-core"><span>PY</span><i></i><b></b></div><div class="station-wing wing-left"></div><div class="station-wing wing-right"></div><div class="station-signal signal-one">ASYNC // READY</div><div class="station-signal signal-two">THREADS: 04</div><span class="mission-star star-a">✦</span><span class="mission-star star-b">✧</span></div>
        </div>
        <section class="player-hud" aria-label="Your player stats">
          <div class="player-rank"><span class="rank-emblem">✦</span><div><small>YOUR RANK</small><strong><span id="player-rank">${rankName()}</span> · Lv. <span id="player-level">${level()}</span></strong></div></div>
          <div class="xp-block"><div class="xp-label"><span>✨ XP</span><strong id="xp-total">${progress.xp} XP</strong></div><div class="xp-track"><i id="xp-fill" style="width:${xpInLevel()/250*100}%"></i></div><small id="xp-next">${250-xpInLevel()} XP to next level</small></div>
          <div class="loot-badge"><span>🏆</span><div><strong id="badge-count">${progress.badges.length}</strong><small>BADGES</small></div></div>
        </section>
        <section class="quest-strip"><div class="quest-icon">⚡</div><div><small>ACTIVE QUEST</small><strong>${progress.completedChapters.length === 10 ? "All quests cleared — legend status!" : `Clear Chapter ${progress.completedChapters.length + 1}`}</strong><p>Read · experiment · beat the checkpoint quiz · earn XP.</p></div><span class="quest-reward">+${progress.completedChapters.length === 10 ? 0 : quizPassed(progress.completedChapters.length + 1) ? 100 : 125} XP</span></section>
        <section class="progress-overview" aria-labelledby="progress-title"><div class="progress-copy"><div><span class="section-kicker">STATION STATUS</span><h2 id="progress-title">Subsystem restoration</h2><p>Complete training missions to bring the station back to full operational status.</p></div><div class="progress-number"><strong id="progress-percent">0%</strong><span>completed</span></div></div><div class="progress-track" id="progress-bar" role="progressbar" aria-label="Course progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="progress-fill" id="progress-fill"></div></div><div class="progress-meta"><span id="completed-count">0 of 10 chapters completed</span><span>Keep your momentum going ↗</span></div></section>
        <section class="next-step-card"><div class="next-step-icon">✦</div><div class="next-step-copy"><span class="section-kicker">YOUR NEXT STEP</span><h2>${progress.completedChapters.length === 10 ? "You completed the course. Amazing work!" : `Continue with Chapter ${progress.completedChapters.length + 1}`}</h2><p>${progress.completedChapters.length === 10 ? "Revisit any chapter whenever you like." : escapeHtml(chapters[progress.completedChapters.length].title)}</p></div><button class="button button-primary" id="continue-button" type="button">${progress.completedChapters.length === 10 ? "Review chapters" : "Continue learning"} <span>→</span></button></section>
        <div class="section-heading-row"><div><span class="section-kicker">MISSION MAP</span><h2>10 sectors to bring online.</h2></div><span class="chapter-count">10 CHAPTERS</span></div>
        <section class="chapter-preview-grid" aria-label="Course chapters">${chapters.map((chapter) => `<button class="chapter-preview chapter-preview-button ${isUnlocked(chapter.id) ? "" : "is-disabled"}" data-open-chapter="${chapter.id}" ${isUnlocked(chapter.id) ? "" : "aria-disabled=\"true\""}><span class="chapter-index">${String(chapter.id).padStart(2, "0")}</span><div><h3>${escapeHtml(chapter.title)}</h3><p>${escapeHtml(chapter.subtitle)}</p></div><span class="preview-lock">${isComplete(chapter.id) ? "✓" : isUnlocked(chapter.id) ? "→" : "🔒"}</span></button>`).join("")}</section>
        <footer class="page-footer"><span>Made for curious Python learners.</span><span>Learn · Visualize · Experiment · Build</span></footer>
      </section>`;
    renderProgress(progress, chapters.length);
    $("#continue-button").addEventListener("click", () => {
      const next = chapters.find((chapter) => !isComplete(chapter.id));
      openChapter(next ? next.id : 1);
    });
    document.querySelectorAll("[data-open-chapter]").forEach((button) => button.addEventListener("click", () => {
      const id = Number(button.dataset.openChapter);
      if (isUnlocked(id)) openChapter(id);
      else showToast(`Complete Chapter ${id - 1} to unlock this chapter.`);
    }));
    renderChapterNav();
    window.location.hash = "home";
  }

  function openChapter(id) {
    const chapter = chapters.find((item) => item.id === id);
    if (!chapter || !isUnlocked(id)) {
      showToast("This chapter is locked. Complete the previous chapter first.");
      return;
    }
    current = id;
    progress.currentChapter = id;
    saveStoredProgress(progress);
    renderChapterNav();
    const completed = isComplete(id);
    $("#main-content").innerHTML = `
      <header class="topbar">
        <button class="icon-button menu-toggle" id="menu-toggle" type="button" aria-label="Open course navigation" aria-controls="course-sidebar" aria-expanded="false">☰</button>
        <div class="breadcrumb"><a href="#home" id="breadcrumb-home">Python Lab</a><span>/</span><strong>Chapter ${id}</strong></div>
        <div class="topbar-right"><span class="chapter-xp-chip">✨ ${progress.xp} XP</span><span class="status-dot"></span><span class="topbar-note">SYSTEMS ONLINE · ${id}/10</span><div class="avatar">OP</div></div>
      </header>
      <section class="page-content chapter-content">
        <a href="#home" class="back-link" id="back-home">← Back to course overview</a>
        <div class="chapter-hero"><div><div class="eyebrow"><span class="eyebrow-line"></span> CHAPTER ${String(id).padStart(2, "0")} · ${completed ? "COMPLETED" : "YOUR LEARNING PATH"}</div><h1>${escapeHtml(chapter.title)}</h1><p class="hero-description">${escapeHtml(chapter.subtitle)}</p></div><div class="chapter-hero-badge">${String(id).padStart(2, "0")}<small>/ 10</small></div></div>
        <div class="learning-layout">
          <div class="learning-main">
            <section class="crew-transmission" aria-label="Mission control transmission">
              <div class="crew-avatar" aria-hidden="true"><span class="crew-visor"></span><i></i></div>
              <div class="transmission-copy"><div class="transmission-meta"><span>ENGINEER NOVA</span><span>INCOMING TRANSMISSION // SECTOR ${String(id).padStart(2,"0")}</span></div>
                <p>${escapeHtml(chapter.experiment)}</p>
              </div>
            </section>
            <section class="lesson-section" id="problem"><div class="lesson-heading"><span class="lesson-number">01</span><div><span class="section-kicker">START WITH WHY</span><h2>The problem</h2></div></div><p>${escapeHtml(chapter.problem)}</p></section>
            <section class="lesson-section"><div class="lesson-heading"><span class="lesson-number">02</span><div><span class="section-kicker">MAKE IT FAMILIAR</span><h2>Real-life analogy</h2></div></div><p>${escapeHtml(chapter.analogy)}</p></section>
            <section class="lesson-section"><div class="lesson-heading"><span class="lesson-number">03</span><div><span class="section-kicker">BUILD YOUR UNDERSTANDING</span><h2>Understand the concept</h2></div></div><p>${escapeHtml(chapter.concept)}</p></section>
            <section class="lesson-section simulation-section"><div class="lesson-heading"><span class="lesson-number">04</span><div><span class="section-kicker">SEE IT IN ACTION</span><h2>Visual simulation</h2></div></div><div class="simulation-note"><span>✳</span> JavaScript-powered conceptual simulation. This is not executing Python code.</div><div id="simulation-root" class="simulation-root"></div><p class="simulation-caption">${escapeHtml(chapter.experiment)}</p></section>
            <section class="lesson-section"><div class="lesson-heading"><span class="lesson-number">05</span><div><span class="section-kicker">TRY DIFFERENT SCENARIOS</span><h2>Interactive experiment</h2></div></div><div class="experiment-card"><p>${escapeHtml(chapter.experiment)}</p><button class="button button-secondary" id="rerun-simulation">Reset experiment ↻</button></div></section>
            <section class="lesson-section"><div class="lesson-heading"><span class="lesson-number">06</span><div><span class="section-kicker">REAL PYTHON</span><h2>Python implementation</h2></div></div><div class="code-label"><span>PYTHON 3</span><button class="copy-button" id="copy-code" type="button">Copy code</button></div><pre class="code-block"><code>${escapeHtml(chapter.python)}</code></pre><div class="code-explanation"><h3>What happens?</h3><p>${escapeHtml(chapter.explain)}</p><h3>Expected output</h3><pre class="output-block">${escapeHtml(chapter.output)}</pre><h3>Common mistakes</h3><p>${escapeHtml(chapter.mistakes)}</p></div></section>
            <section class="lesson-section challenge-section"><div class="lesson-heading"><span class="lesson-number">07</span><div><span class="section-kicker">YOUR TURN</span><h2>Practice challenge</h2></div></div><div class="challenge-card"><div class="challenge-top"><span class="difficulty-pill">PRACTICE</span><span class="challenge-label">Challenge ${id}.1</span></div><h3>${escapeHtml(chapter.challenge)}</h3><details class="hint-details"><summary>Show hint</summary><p>${escapeHtml(chapter.hint)}</p></details><details class="solution-details"><summary>Reveal solution &amp; reasoning</summary><p>${escapeHtml(chapter.solution)}</p></details></div></section>
            <section class="lesson-section operation-section" id="operation"><div class="lesson-heading"><span class="lesson-number">08</span><div><span class="section-kicker">LIVE INCIDENT // PLAY TO LEARN</span><h2>Concurrency Rescue Run</h2></div></div>
              <p class="operation-intro">A station subsystem is failing. Make three decisions to stabilize it. Correct calls build a combo; mistakes cost a life. You learn by seeing what your decision changes.</p>
              <div class="rescue-game" id="rescue-game">
                <div class="rescue-top"><div><span class="rescue-tag">INCIDENT RESPONSE SIMULATOR</span><strong id="rescue-stage">STAGE 01 / 03</strong></div><div class="rescue-stats"><span>♥ <b id="rescue-lives">3</b></span><span>COMBO <b id="rescue-combo">0</b></span><span>SCORE <b id="rescue-score">0</b></span></div></div>
                <div class="rescue-progress"><i id="rescue-progress"></i></div>
                <div class="incident-scene"><div class="incident-visual" id="incident-visual"><span>!</span><i></i><b></b></div><div><span class="incident-label">INCOMING INCIDENT</span><p id="incident-scene">${escapeHtml(missionBank[id][0][0])}</p></div></div>
                <h3 id="rescue-prompt">${escapeHtml(missionBank[id][0][1])}</h3>
                <div class="rescue-options" id="rescue-options">${missionBank[id][0][2].map((option,index)=>`<button type="button" class="rescue-option" data-rescue-answer="${index}"><span>${String.fromCharCode(65+index)}</span>${escapeHtml(option)}</button>`).join("")}</div>
                <div class="rescue-feedback" id="rescue-feedback" aria-live="polite">Choose your response. The station is waiting.</div>
                <div class="rescue-actions"><span id="rescue-instruction">Correct response = +100 · combo bonus</span><button type="button" class="button button-primary" id="rescue-next" disabled>Next incident →</button></div>
              </div>
            </section>
            <section class="lesson-section checkpoint-section" id="checkpoint"><div class="lesson-heading"><span class="lesson-number">09</span><div><span class="section-kicker">FINAL KNOWLEDGE CHECK · +25 XP</span><h2>Verify your understanding</h2></div></div><div class="checkpoint-card" id="checkpoint-card"><div class="checkpoint-meta"><span>SECTOR ${String(id).padStart(2,"0")} CHECKPOINT</span><span>1 QUESTION</span></div><h3>${escapeHtml(quizBank[id].q)}</h3><div class="quiz-options">${quizBank[id].a.map((answer,index)=>`<button type="button" class="quiz-option" data-answer="${index}"><span class="option-letter">${String.fromCharCode(65+index)}</span><span>${escapeHtml(answer)}</span></button>`).join("")}</div><div class="quiz-feedback" id="quiz-feedback" aria-live="polite">Clear the rescue run and this diagnostic to restore the sector.</div><div class="checkpoint-reward"><span>✦ CLEARANCE REWARD</span><strong>+25 XP · Checkpoint badge progress</strong></div></div></section>
            <section class="lesson-section recap-section"><div class="lesson-heading"><span class="lesson-number">08</span><div><span class="section-kicker">NOTEBOOK-FRIENDLY NOTES</span><h2>Chapter recap</h2></div></div><ul class="recap-list">${chapter.recap.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul><h3 class="interview-heading">Interview questions</h3><div class="interview-list">${chapter.interview.map(([question, answer], index) => `<details><summary>${index + 1}. ${escapeHtml(question)}</summary><p>${escapeHtml(answer)}</p></details>`).join("")}</div></section>
            <div class="chapter-complete-panel"><div><span class="section-kicker">${completed ? "NICE WORK" : "CHAPTER FINISHED?"}</span><h2>${completed ? "You’ve completed this chapter." : "Ready to move forward?"}</h2><p>${completed ? "You can revisit this chapter anytime." : "Clear the rescue run and final diagnostic to restore this sector and unlock the next one."}</p></div><button class="button button-primary" id="complete-chapter" ${!completed && (!quizPassed(id) || !missionCleared(id)) ? "disabled" : ""}>${completed ? (id === 10 ? "View course completion" : "Continue to next chapter") : "Restore sector & continue"} <span>→</span></button></div>
          </div>
          <aside class="chapter-outline"><span class="section-kicker">MISSION CHECKLIST</span><a href="#problem">The problem</a><a href="#problem">Real-life analogy</a><a href="#problem">Understand the concept</a><a href="#simulation-root">Visual simulation</a><a href="#simulation-root">Interactive experiment</a><a href="#copy-code">Python implementation</a><a href="#operation">Rescue run</a><a href="#checkpoint">Final diagnostic</a><a href="#problem">Chapter recap</a><div class="outline-tip"><strong>OPERATOR TIP</strong><p>Run the simulation before opening the solution. Observe the system, then predict what happens next.</p></div></aside>
        </div>
      </section>`;
    renderSimulation($("#simulation-root"), chapter.simulation, chapter.id);
    $("#rerun-simulation").addEventListener("click", () => renderSimulation($("#simulation-root"), chapter.simulation, chapter.id));
    $("#copy-code").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(chapter.python);
        $("#copy-code").textContent = "Copied ✓";
      } catch {
        $("#copy-code").textContent = "Select code to copy";
      }
    });
    setupRescueRun(id);
    function setupRescueRun(chapterId) {
      const rounds = missionBank[chapterId];
      let stage = 0, lives = 3, combo = 0, score = 0, locked = false, finished = false;
      const game = $("#rescue-game");
      const renderRound = () => {
        const round = rounds[stage];
        $("#rescue-stage").textContent = `STAGE ${String(stage+1).padStart(2,"0")} / 03`;
        $("#rescue-lives").textContent = String(lives);
        $("#rescue-combo").textContent = String(combo);
        $("#rescue-score").textContent = String(score);
        $("#rescue-progress").style.width = `${stage/3*100}%`;
        $("#incident-scene").textContent = round[0];
        $("#rescue-prompt").textContent = round[1];
        $("#rescue-options").innerHTML = round[2].map((option,index)=>`<button type="button" class="rescue-option" data-rescue-answer="${index}"><span>${String.fromCharCode(65+index)}</span>${escapeHtml(option)}</button>`).join("");
        $("#rescue-feedback").textContent = "Choose your response. The station is waiting.";
        $("#rescue-feedback").className = "rescue-feedback";
        $("#rescue-next").disabled = true;
        $("#rescue-next").textContent = stage===2 ? "Complete operation →" : "Next incident →";
        $("#incident-visual").classList.remove("is-stable");
        locked = false;
        game.querySelectorAll("[data-rescue-answer]").forEach(button => button.addEventListener("click", () => {
          if (locked || finished) return;
          locked = true;
          const selected = Number(button.dataset.rescueAnswer), correct = selected===round[3];
          game.querySelectorAll("[data-rescue-answer]").forEach((choice,index) => {
            choice.disabled = true;
            if (index===round[3]) choice.classList.add("is-right");
            else if (index===selected) choice.classList.add("is-miss");
          });
          if (correct) {
            combo += 1;
            const earned = 100 + (combo-1)*25;
            score += earned;
            $("#rescue-feedback").textContent = `SYSTEM STABILIZED · +${earned} points. ${round[4]}`;
            $("#rescue-feedback").classList.add("is-success");
            $("#incident-visual").classList.add("is-stable");
          } else {
            lives -= 1; combo = 0;
            $("#rescue-lives").textContent = String(lives);
            $("#rescue-feedback").textContent = `SYSTEM DAMAGE · ${round[4]} ${lives ? "You can still finish the operation." : "No lives left. Restart the run."}`;
            $("#rescue-feedback").classList.add("is-danger");
          }
          $("#rescue-combo").textContent = String(combo);
          $("#rescue-score").textContent = String(score);
          $("#rescue-next").disabled = false;
        }));
      };
      const restart = () => { stage=0; lives=3; combo=0; score=0; finished=false; $("#rescue-next").onclick = null; renderRound(); };
      $("#rescue-next").addEventListener("click", () => {
        if (!locked || finished) return;
        if (lives<=0) { restart(); return; }
        if (stage<2) { stage++; renderRound(); return; }
        finished = true;
        $("#rescue-progress").style.width = "100%";
        if (!Array.isArray(progress.missionClears)) progress.missionClears=[];
        if (!progress.missionBestScores) progress.missionBestScores={};
        const firstClear = !progress.missionClears.includes(chapterId);
        progress.missionClears = [...new Set([...progress.missionClears,chapterId])];
        progress.missionBestScores[chapterId] = Math.max(progress.missionBestScores[chapterId]||0,score);
        if (firstClear) progress.xp += 100 + score;
        progress.badges = [...new Set([...progress.badges,`rescue-${chapterId}`])];
        saveStoredProgress(progress);
        $("#rescue-stage").textContent = "OPERATION CLEARED";
        $("#rescue-feedback").textContent = `SECTOR RESTORED · Score ${score}. ${firstClear ? `+${100+score} XP banked.` : "Best score updated; no duplicate XP."}`;
        $("#rescue-feedback").className = "rescue-feedback is-success";
        $("#rescue-next").textContent = "Replay operation ↻";
        $("#rescue-next").disabled = false;
        $("#rescue-next").onclick = restart;
        $("#complete-chapter").disabled = !quizPassed(chapterId);
        updateHud();
        showToast(firstClear ? `Operation cleared! +${100+score} XP earned.` : "Operation replayed. Best score updated!");
      });
      renderRound();
    }
    function rootQuizSetup() {
      const card = $("#checkpoint-card");
      if (quizPassed(id)) {
        $("#quiz-feedback").textContent = "Checkpoint cleared! Your +25 XP has already been banked. Complete the rescue run to restore this sector.";
      }
      card.querySelectorAll("[data-answer]").forEach((option) => option.addEventListener("click", () => {
        const chosen = Number(option.dataset.answer);
        card.querySelectorAll("[data-answer]").forEach((item) => { item.disabled = true; if (Number(item.dataset.answer) === quizBank[id].correct) item.classList.add("is-correct"); else if (item === option && chosen !== quizBank[id].correct) item.classList.add("is-wrong"); });
        if (chosen === quizBank[id].correct) {
          const firstClear = !quizPassed(id);
          if (firstClear) { progress.quizPassed.push(id); progress.xp += 25; }
          $("#quiz-feedback").textContent = `Checkpoint cleared! ${quizBank[id].why}${firstClear ? " +25 XP earned." : ""}`;
          $("#quiz-feedback").classList.add("success");
          $("#complete-chapter").disabled = !missionCleared(id);
          updateHud();
        } else {
          $("#quiz-feedback").textContent = `Not quite. ${quizBank[id].why} Reopen this chapter to try the checkpoint again.`;
          $("#quiz-feedback").classList.add("retry");
          const retry = document.createElement("button"); retry.className = "sim-button primary quiz-retry"; retry.textContent = "Try again";
          retry.addEventListener("click", () => openChapter(id)); card.appendChild(retry);
        }
      }));
    }
    function updateHud() {
      const xp = progress.xp;
      const xpFill = document.querySelector("#xp-fill");
      if (xpFill) xpFill.style.width = `${(xp % 250) / 250 * 100}%`;
      const total = document.querySelector("#xp-total"); if (total) total.textContent = `${xp} XP`;
      const chapterChip = document.querySelector(".chapter-xp-chip"); if (chapterChip) chapterChip.textContent = `✨ ${xp} XP`;
      const lvl = document.querySelector("#player-level"); if (lvl) lvl.textContent = String(Math.floor(xp / 250) + 1);
      const rank = document.querySelector("#player-rank"); if (rank) rank.textContent = rankName();
      const next = document.querySelector("#xp-next"); if (next) next.textContent = `${250 - xp % 250} XP to next level`;
      const badges = document.querySelector("#badge-count"); if (badges) badges.textContent = String(progress.badges.length);
      saveStoredProgress(progress);
    }
    $("#complete-chapter").addEventListener("click", () => {
      if (!isComplete(id)) { progress.completedChapters.push(id); progress.xp += 100; progress.badges.push(`chapter-${id}`); }
      progress.completedChapters = [...new Set(progress.completedChapters)].sort((a, b) => a - b);
      persist();
      updateHud();
      if (id === 10) showCompletion();
      else {
        showToast(`Chapter ${id} completed! Chapter ${id + 1} unlocked.`);
        openChapter(id + 1);
      }
    });
    $("#back-home").addEventListener("click", (event) => { event.preventDefault(); openHome(); });
    $("#breadcrumb-home").addEventListener("click", (event) => { event.preventDefault(); openHome(); });
    window.location.hash = `chapter-${id}`;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function showCompletion() {
    current = 0;
    renderChapterNav();
    $("#main-content").innerHTML = `<header class="topbar"><div class="breadcrumb"><strong>Course complete</strong></div><div class="topbar-right"><span class="status-dot"></span><span>Learning milestone</span></div></header><section class="page-content completion-page"><div class="completion-art">✦</div><div class="eyebrow">YOU DID IT</div><h1>Concurrency<br><span class="heading-accent">unlocked.</span></h1><p>You’ve completed all 10 chapters of Python Concurrency Playground. You explored threads, processes, synchronization, async programming and practical patterns. Keep experimenting and revisit any chapter whenever you need a refresher.</p><div class="completion-stats"><strong>10 / 10</strong><span>chapters completed</span></div><button class="button button-primary" id="review-course">Review course ↗</button></section>`;
    $("#review-course").addEventListener("click", openHome);
    window.location.hash = "complete";
  }

  function showToast(message) {
    let toast = $("#course-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "course-toast";
      toast.className = "course-toast";
      toast.setAttribute("role", "status");
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove("is-visible"), 2800);
  }

  const resetButton = $("#reset-progress");
  resetButton?.addEventListener("click", () => {
    if (!window.confirm("Reset all completed chapters and start again from Chapter 1? This cannot be undone.")) return;
    progress.completedChapters = [];
    progress.quizPassed = [];
    progress.xp = 0;
    progress.badges = [];
    progress.missionClears = [];
    progress.missionBestScores = {};
    current = 1;
    persist();
    openHome();
    showToast("Progress reset. Chapter 1 is ready.");
  });

  renderChapterNav();
  renderProgress(progress, chapters.length);
  const savedChapter = progress.currentChapter;
  if (savedChapter && isUnlocked(savedChapter)) openChapter(savedChapter);
  else openHome();
}
