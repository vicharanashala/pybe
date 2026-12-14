// ================================================================
// The Smart Factory V2 — Interactive Learning Engine
// Author: Vighnesh Bhilare (VJTI / IIT Madras)
// PyBe Experience Lab
// ================================================================

let activeStep = 1;
const maxSteps = 6;

// Sound Synthesizer via Web Audio API (Zero external mp3 files, 100% offline)
let soundOn = true;
let audioContext = null;

function getAudio() {
  if (!audioContext) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) audioContext = new AudioCtx();
  }
  return audioContext;
}

function playTone(type) {
  if (!soundOn) return;
  try {
    const ctx = getAudio();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    const now = ctx.currentTime;

    if (type === 'lever') {
      // Mechanical lever pull
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(100, now + 0.06);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.06);
      osc.start(now);
      osc.stop(now + 0.06);
    } else if (type === 'laser') {
      // Sci-fi scan chirp
      osc.type = 'sine';
      osc.frequency.setValueAtTime(750, now);
      osc.frequency.exponentialRampToValueAtTime(1350, now + 0.08);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (type === 'pass') {
      // Cheerful chime
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(783.99, now + 0.08); // G5
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.22);
    } else if (type === 'defect') {
      // Soft defect buzz
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.linearRampToValueAtTime(120, now + 0.16);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.16);
      osc.start(now);
      osc.stop(now + 0.16);
    } else if (type === 'crash') {
      // Table crash thud
      osc.type = 'square';
      osc.frequency.setValueAtTime(90, now);
      osc.frequency.exponentialRampToValueAtTime(25, now + 0.35);
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
      osc.start(now);
      osc.stop(now + 0.35);
    } else if (type === 'victory') {
      // 3-note victory fan-fare
      [523.25, 659.25, 783.99].forEach((f, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.connect(g);
        g.connect(ctx.destination);
        o.type = 'sine';
        o.frequency.setValueAtTime(f, now + i * 0.08);
        g.gain.setValueAtTime(0.18, now + i * 0.08);
        g.gain.exponentialRampToValueAtTime(0.01, now + i * 0.08 + 0.25);
        o.start(now + i * 0.08);
        o.stop(now + i * 0.08 + 0.25);
      });
    }
  } catch (e) {}
}

// Sound button toggle
document.getElementById('soundBtn').addEventListener('click', () => {
  soundOn = !soundOn;
  document.getElementById('soundEmoji').textContent = soundOn ? '🔊' : '🔇';
  document.getElementById('soundStatus').textContent = soundOn ? 'ON' : 'OFF';
  if (soundOn) playTone('lever');
});

// ==================== STEPPER NAVIGATION ====================
function navTo(step) {
  if (step < 1 || step > maxSteps) return;

  playTone('lever');

  document.querySelectorAll('.step-item').forEach(pill => {
    const s = parseInt(pill.dataset.step);
    pill.classList.toggle('active', s === step);
    if (s < step) pill.classList.add('done');
  });

  document.querySelectorAll('.page-card').forEach(page => {
    page.classList.remove('active');
  });

  const activePage = document.getElementById(`page-${step}`);
  if (activePage) {
    activePage.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  activeStep = step;
}

document.getElementById('stepperTrack').addEventListener('click', (e) => {
  const pill = e.target.closest('.step-item');
  if (pill) {
    navTo(parseInt(pill.dataset.step));
  }
});

// ==================== PAGE 2: TABLE SLIDER ====================
function buildBoxes(count) {
  const pile = document.getElementById('boxesPile');
  pile.innerHTML = '';
  const numBoxes = Math.min(Math.round((count / 500000) * 44), 44);
  for (let i = 0; i < numBoxes; i++) {
    const b = document.createElement('div');
    b.className = 'box-item';
    pile.appendChild(b);
  }
}

function onSliderMove(val) {
  const count = parseInt(val);
  const label = document.getElementById('boxCounterLabel');
  const bar = document.getElementById('ramBarFill');
  const badge = document.getElementById('ramStatusBadge');
  const scene = document.getElementById('tableScene');

  label.textContent = `${count.toLocaleString()} boxes`;

  const pct = Math.round((count / 500000) * 100);
  bar.style.width = `${pct}%`;
  buildBoxes(count);

  if (count < 180000) {
    bar.style.backgroundColor = '#10b981';
    badge.textContent = `${pct}% RAM (Safe)`;
    badge.style.color = '#10b981';
    scene.classList.remove('wobbly', 'broken');
  } else if (count < 420000) {
    bar.style.backgroundColor = '#f59e0b';
    badge.textContent = `${pct}% RAM (High Strain!)`;
    badge.style.color = '#d97706';
    scene.classList.add('wobbly');
    scene.classList.remove('broken');
  } else {
    bar.style.backgroundColor = '#ef4444';
    badge.textContent = `100% RAM (CRASH: Out of Memory!)`;
    badge.style.color = '#dc2626';
    scene.classList.remove('wobbly');
    scene.classList.add('broken');
    playTone('crash');
  }
}

buildBoxes(20000);

// ==================== PAGE 4: CONVEYOR PLAYGROUND ====================
let totalInspected = 0;
let totalPassed = 0;
let totalDefects = 0;
let isBusy = false;
let autoRunning = false;
let autoTimer = null;
let gameSpeed = 1000;
let queueRemaining = 50;

// Coach Popup Tracker (Only for Pull 1 and Pull 2!)
let coachPulls = 0;
let coachDismissed = false;

function dismissCoach() {
  coachDismissed = true;
  const p = document.getElementById('coachPopup');
  if (p) p.style.display = 'none';
}

function changeSpeed(ms, btn) {
  gameSpeed = ms;
  document.querySelectorAll('.speed-toggle').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  playTone('lever');

  if (autoRunning) {
    clearInterval(autoTimer);
    autoTimer = setInterval(stepOneBearing, gameSpeed);
  }
}

function stepOneBearing() {
  if (queueRemaining <= 0) {
    stopAutoStream();
    document.getElementById('gameStatusVal').textContent = 'ALL 50 COMPLETED! 🎉';
    document.getElementById('telemetryMsg').innerHTML = '🏆 <strong>Shift Finished!</strong> You processed 50 bearings with zero memory overflow!';
    return;
  }

  isBusy = true;
  totalInspected++;
  queueRemaining--;
  coachPulls++;

  // Update counters
  document.getElementById('gameTotalVal').textContent = totalInspected;
  document.getElementById('hopperQueueText').textContent = `${queueRemaining} parts ready`;
  document.getElementById('gameStatusVal').textContent = 'ROLLING & SCANNING...';
  document.getElementById('gameStatusVal').className = 's-val';

  // 1. Belt rolls
  const belt = document.getElementById('beltTrack');
  belt.classList.add('spinning');

  // 2. Bearing resets and shows number
  const bearing = document.getElementById('shinyBearing');
  bearing.className = 'shiny-bearing';
  document.getElementById('bearingNum').textContent = `#${totalInspected}`;

  // 3. Laser scan
  const laser = document.getElementById('scannerLaserBeam');
  laser.classList.add('scanning');
  playTone('laser');

  // 4. Update Pause Bar: machine is currently awake
  document.getElementById('pauseLight').textContent = '⚙️';
  document.getElementById('pauseText').innerHTML = `<strong>Machine is Running:</strong> Producing Bearing #${totalInspected} and scanning vibration...`;

  // Determine defect vs passed (15% defect rate)
  const isCrack = Math.random() < 0.15;
  const vibHz = isCrack 
    ? (134 + Math.random() * 6).toFixed(1) 
    : (119 + Math.random() * 3).toFixed(1);

  setTimeout(() => {
    laser.classList.remove('scanning');
    belt.classList.remove('spinning');

    const toast = document.getElementById('telemetryMsg');

    if (isCrack) {
      totalDefects++;
      document.getElementById('gameDefectsVal').textContent = totalDefects;
      bearing.classList.add('defect');
      toast.innerHTML = `🚨 <strong style="color: #ef4444;">REJECTED:</strong> Bearing #${totalInspected} vibration high (${vibHz} Hz) — Crack caught!`;
      playTone('defect');
    } else {
      totalPassed++;
      document.getElementById('gamePassedVal').textContent = totalPassed;
      bearing.classList.add('pass');
      toast.innerHTML = `✅ <strong style="color: #10b981;">PASSED:</strong> Bearing #${totalInspected} vibration optimal (${vibHz} Hz) — Shipped!`;
      playTone('pass');
    }

    // Update shipped box
    document.getElementById('shippedBadge').textContent = totalPassed;

    // Conveyor PAUSES AT YIELD!
    document.getElementById('gameStatusVal').textContent = 'PAUSED & WAITING (yield)';
    document.getElementById('gameStatusVal').className = 's-val text-yellow';

    document.getElementById('pauseLight').textContent = '⏸️';
    document.getElementById('pauseText').innerHTML = `<strong>Machine is Paused at \`yield\`:</strong> Finished bearing #${totalInspected} and went to sleep. It uses <strong>0% memory</strong> while waiting for your next call!`;

    // Trigger Coach Pop-out Explainer (Only for Pull 1 and Pull 2!)
    if (!coachDismissed) {
      const popup = document.getElementById('coachPopup');
      const icon = document.getElementById('coachIcon');
      const title = document.getElementById('coachTitle');
      const content = document.getElementById('coachContent');

      if (coachPulls === 1) {
        popup.style.display = 'block';
        icon.textContent = '🕹️';
        title.textContent = 'Look what next() just did!';
        content.innerHTML = `
          <p>When you pulled the lever, you called <strong>next()</strong>! It told the sleeping factory machine: <em>"Wake up, make Bearing #1, and roll it onto the belt!"</em></p>
          <span class="coach-tip">👉 Now pull the lever one more time to see what yield does!</span>
        `;
      } else if (coachPulls === 2) {
        popup.style.display = 'block';
        icon.textContent = '⏸️';
        title.textContent = 'Look what yield just did!';
        content.innerHTML = `
          <p>Notice what the machine did right after giving you Bearing #2! It <strong>paused and went to sleep</strong> right on that line! That pause is <strong>\`yield\`</strong>. It won't use any memory until you ask for more.</p>
          <span class="coach-tip">🎉 You understand both now! Now feel free to pull the lever or run continuous mode freely!</span>
        `;
      } else if (coachPulls >= 3) {
        // Automatically hide and don't bother the user again!
        popup.style.display = 'none';
      }
    }

    isBusy = false;

  }, gameSpeed * 0.4);
}

function clickPullLever() {
  if (autoRunning) stopAutoStream();
  if (!isBusy) {
    playTone('lever');
    stepOneBearing();
  }
}

function clickAutoStream() {
  if (autoRunning) {
    stopAutoStream();
  } else {
    startAutoStream();
  }
}

function startAutoStream() {
  autoRunning = true;
  document.getElementById('autoStreamIcon').textContent = '⏸️';
  document.getElementById('autoStreamLabel').textContent = 'Pause Stream';
  document.getElementById('autoStreamButton').classList.add('active');
  playTone('lever');
  stepOneBearing();
  autoTimer = setInterval(stepOneBearing, gameSpeed);
}

function stopAutoStream() {
  autoRunning = false;
  clearInterval(autoTimer);
  document.getElementById('autoStreamIcon').textContent = '▶️';
  document.getElementById('autoStreamLabel').textContent = 'Continuous Mode';
  document.getElementById('autoStreamButton').classList.remove('active');
  playTone('lever');
}

function resetConveyorGame() {
  stopAutoStream();
  totalInspected = 0;
  totalPassed = 0;
  totalDefects = 0;
  queueRemaining = 50;
  isBusy = false;
  coachPulls = 0;
  coachDismissed = false;

  document.getElementById('gameTotalVal').textContent = '0';
  document.getElementById('gamePassedVal').textContent = '0';
  document.getElementById('gameDefectsVal').textContent = '0';
  document.getElementById('gameStatusVal').textContent = 'PAUSED & WAITING';
  document.getElementById('gameStatusVal').className = 's-val text-yellow';

  document.getElementById('hopperQueueText').textContent = '50 parts ready';
  document.getElementById('shippedBadge').textContent = '0';
  document.getElementById('bearingNum').textContent = 'Ready';
  document.getElementById('shinyBearing').className = 'shiny-bearing';
  document.getElementById('telemetryMsg').textContent = '👉 Pull the lever below to ask for the first bearing!';

  document.getElementById('pauseLight').textContent = '⏸️';
  document.getElementById('pauseText').innerHTML = '<strong>Machine is Ready:</strong> Pull the lever to make bearing #1.';

  const popup = document.getElementById('coachPopup');
  if (popup) popup.style.display = 'none';

  playTone('lever');
}

// ==================== PAGE 6: KNOWLEDGE QUIZ ====================
let solvedQ1 = false;
let solvedQ2 = false;
let solvedQ3 = false;

function checkQ(qNum, choice, isCorrect, btn) {
  const parent = btn.parentElement;
  parent.querySelectorAll('.opt-btn').forEach(b => b.classList.remove('correct', 'wrong'));

  const feedback = document.getElementById(`qFeed${qNum}`);

  if (isCorrect) {
    btn.classList.add('correct');
    feedback.className = 'feedback-box correct-msg';
    playTone('pass');

    if (qNum === 1) {
      solvedQ1 = true;
      feedback.textContent = 'Correct! yield produces one value and pauses right there.';
    } else if (qNum === 2) {
      solvedQ2 = true;
      feedback.textContent = 'Exactly! Holding only 1 item at a time prevents memory crashes.';
    } else if (qNum === 3) {
      solvedQ3 = true;
      feedback.textContent = 'Spot on! Calling next() wakes up the generator for the next item.';
    }
  } else {
    btn.classList.add('wrong');
    feedback.className = 'feedback-box wrong-msg';
    playTone('defect');

    if (qNum === 1) {
      solvedQ1 = false;
      feedback.textContent = 'Not quite. yield pauses without deleting any data.';
    } else if (qNum === 2) {
      solvedQ2 = false;
      feedback.textContent = 'Think again: what happens to RAM if you only hold 1 item instead of 500,000?';
    } else if (qNum === 3) {
      solvedQ3 = false;
      feedback.textContent = 'Try again. In Python, next() is the standard way to advance.';
    }
  }

  // If all 3 questions solved -> reveal completion card!
  if (solvedQ1 && solvedQ2 && solvedQ3) {
    const compCard = document.getElementById('completionCard');
    if (compCard) {
      compCard.style.display = 'block';
      playTone('victory');
      compCard.scrollIntoView({ behavior: 'smooth' });
    }
  }
}
