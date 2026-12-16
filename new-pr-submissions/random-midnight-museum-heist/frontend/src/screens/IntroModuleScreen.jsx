import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  DoorOpen,
  Lock,
  Play,
  Radar,
  ShieldCheck,
  Sparkles,
  Terminal,
  XCircle,
} from 'lucide-react';
import { INTRO_QUIZ } from '../data/lessons';
import { CharacterAvatar, NovaPanel } from '../components/Characters';
import { CodeHighlighter } from '../components/CodeHighlighter';
import { HeartOfTimeDiamond, MuseumDustMotes } from '../components/MuseumVisuals';
import { api } from '../utils/api';
import { sound } from '../utils/sound';

const STEPS = [
  { id: 'opening', num: 1, label: 'Operation Zero' },
  { id: 'story', num: 2, label: 'Why Randomness' },
  { id: 'simulation', num: 3, label: 'Security Sim' },
  { id: 'lab', num: 4, label: 'Python Lab' },
  { id: 'decision', num: 5, label: 'Readiness' },
  { id: 'entrance', num: 6, label: 'Entrance' },
];

const PATROL_ROOMS = [
  {
    name: 'Art Gallery',
    wing: 'North Wing',
    image: '/assets/level3-art-gallery.jpg',
  },
  {
    name: 'Library',
    wing: 'East Wing',
    image: '/assets/museum-training-room.jpg',
  },
  {
    name: 'Ancient History Hall',
    wing: 'South Wing',
    image: '/assets/level2-corridor.jpg',
  },
  {
    name: 'Storage Room',
    wing: 'West Annex',
    image: '/assets/level5-exit-chamber.jpg',
  },
];

const PYTHON_LAB_CODE = `import random

rooms = ["Art Gallery", "Library",
         "Ancient History Hall", "Storage Room"]

guard = random.choice(rooms)

print("Guard is in:", guard)`;

const LAB_EXPLANATIONS = [
  { token: 'import random', desc: "Imports Python's random module." },
  { token: 'rooms', desc: 'Stores the four possible museum locations.' },
  { token: 'random.choice(rooms)', desc: 'Randomly selects one location from the list.' },
  { token: 'print()', desc: 'Displays the selected location.' },
];

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function GuardSilhouetteIcon() {
  return (
    <svg viewBox="0 0 64 64" className="w-10 h-10 drop-shadow-[0_0_12px_rgba(239,68,68,0.85)]" aria-hidden="true">
      <circle cx="32" cy="18" r="8" fill="#fca5a5" stroke="#ef4444" strokeWidth="1.5" />
      <path d="M21 15 L43 15 L40 10 L24 10 Z" fill="#18181b" stroke="#ef4444" strokeWidth="1.3" />
      <line x1="19" y1="15" x2="45" y2="15" stroke="#ef4444" strokeWidth="1.6" />
      <path d="M16 54 C17 36 23 30 32 30 C41 30 47 36 48 54 Z" fill="#18181b" stroke="#ef4444" strokeWidth="1.5" />
      <circle cx="44" cy="39" r="3" fill="#fde047" />
    </svg>
  );
}

export function IntroModuleScreen({ onCompleteIntro, assetBase = '' }) {
  const resolveAsset = (p) => (assetBase ? `${assetBase}${p}` : p);
  const [stepIndex, setStepIndex] = useState(0);
  const [highestStep, setHighestStep] = useState(0);

  // Scene 3: Security Simulation state
  const [simulating, setSimulating] = useState(false);
  const [scanIndex, setScanIndex] = useState(null);
  const [guardRoom, setGuardRoom] = useState(null);
  const [simCount, setSimCount] = useState(0);
  const [simError, setSimError] = useState('');
  const scanTimerRef = useRef(null);

  // Scene 4: Python Lab state
  const [labRunning, setLabRunning] = useState(false);
  const [labOutput, setLabOutput] = useState('');
  const [labError, setLabError] = useState('');
  const [labMode, setLabMode] = useState(null);
  const [labRunCount, setLabRunCount] = useState(0);

  // Scene 5: Single MCQ decision check (allows retry until correct)
  const question = INTRO_QUIZ[0];
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [quizSolved, setQuizSolved] = useState(false);

  // Scene 6: Doors opening animation
  const [doorsOpen, setDoorsOpen] = useState(false);

  useEffect(() => {
    return () => {
      if (scanTimerRef.current) clearInterval(scanTimerRef.current);
    };
  }, []);

  const currentStep = STEPS[stepIndex].id;

  const goToStep = (idx) => {
    sound.playClick();
    setStepIndex(idx);
    setHighestStep((prev) => Math.max(prev, idx));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (currentStep === 'entrance') {
      setDoorsOpen(false);
      const t = setTimeout(() => {
        setDoorsOpen(true);
        sound.playUnlock();
      }, 350);
      return () => clearTimeout(t);
    }
  }, [currentStep]);

  const handleRunSimulation = async () => {
    if (simulating) return;
    if (scanTimerRef.current) clearInterval(scanTimerRef.current);

    sound.playClick();
    setSimulating(true);
    setSimError('');

    let tick = 0;
    scanTimerRef.current = setInterval(() => {
      setScanIndex(tick % PATROL_ROOMS.length);
      tick += 1;
    }, 95);

    try {
      const pyRooms = PATROL_ROOMS.map((r) => r.name);
      const res = await api.executePython(
        `import random\nrooms = ${JSON.stringify(pyRooms)}\nprint(random.choice(rooms))`,
        null,
        false
      );
      clearInterval(scanTimerRef.current);
      scanTimerRef.current = null;
      setScanIndex(null);

      const chosen = (res?.stdout || '').trim();
      if (!res?.executed || res?.stderr || !pyRooms.includes(chosen)) {
        sound.playError();
        setSimError(
          res?.stderr ||
            'PyBe shared Python runtime (Pyodide) is unavailable. Check your connection and try again.'
        );
        return;
      }

      setGuardRoom(chosen);
      setSimCount((c) => c + 1);
      sound.playSuccess();
    } catch (err) {
      if (scanTimerRef.current) {
        clearInterval(scanTimerRef.current);
        scanTimerRef.current = null;
      }
      setScanIndex(null);
      sound.playError();
      setSimError(err.message || 'Could not reach PyBe shared Python runtime.');
    } finally {
      setSimulating(false);
    }
  };

  const handleRunPythonLab = async () => {
    if (labRunning) return;
    sound.playClick();
    setLabRunning(true);
    setLabError('');

    try {
      const res = await api.executePython(PYTHON_LAB_CODE, null, false);
      if (res && res.executed && res.stdout && !res.stderr) {
        setLabOutput(res.stdout.trim());
        setLabMode('python');
        setLabRunCount((c) => c + 1);
        sound.playSuccess();
      } else {
        sound.playError();
        setLabError(
          res?.stderr ||
            'PyBe shared Python runtime (Pyodide) is unavailable. Check your connection and try again.'
        );
      }
    } catch (err) {
      sound.playError();
      setLabError(err.message || 'Could not run Python example in PyBe runtime.');
    } finally {
      setLabRunning(false);
    }
  };

  const handlePickDecision = (optIdx) => {
    if (quizSolved) return;
    setSelectedOpt(optIdx);
    if (optIdx === question.correctIndex) {
      sound.playSuccess();
      setQuizSolved(true);
    } else {
      sound.playError();
      setWrongAttempts((n) => n + 1);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 sm:py-8 space-y-6 relative z-10">
      {/* Compact Operation Zero Stage Progress Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#0e0e11]/90 border border-white/10 px-4 py-2.5 backdrop-blur-md">
        <div className="text-[11px] font-mono-code uppercase tracking-[0.2em] text-[#e5b869]">
          Operation Zero • Stage {stepIndex + 1} of {STEPS.length}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {STEPS.map((st, idx) => {
            const active = idx === stepIndex;
            const unlocked = idx <= highestStep;
            return (
              <button
                key={st.id}
                type="button"
                disabled={!unlocked}
                onClick={() => unlocked && goToStep(idx)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition border ${
                  active
                    ? 'bg-[#211a10] border-[#e5b869] text-[#fff6e3]'
                    : unlocked
                    ? 'bg-black/45 border-white/15 text-neutral-300 hover:border-[#c89d54]/60 cursor-pointer'
                    : 'bg-black/25 border-white/5 text-neutral-600 cursor-not-allowed'
                }`}
              >
                {st.num}. {st.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* SCENE 1: CINEMATIC OPENING – OPERATION ZERO */}
      {currentStep === 'opening' && (
        <section className="relative rounded-3xl overflow-hidden border border-[#c89d54]/35 shadow-[0_24px_70px_rgba(0,0,0,0.85)] min-h-[72vh] flex items-center animate-fade-up">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-55 animate-kenburns"
            style={{ backgroundImage: `url('${resolveAsset('/assets/museum-exterior.jpg')}')` }}
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#070709]/95 via-[#0b0a0d]/82 to-[#070709]/70"
            aria-hidden="true"
          />
          <MuseumDustMotes />

          <div className="relative z-10 w-full p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-5">
              <div className="inline-flex items-center gap-2.5 text-xs font-museum uppercase tracking-[0.26em] text-[#e5b869]">
                <span className="w-6 h-px bg-[#e5b869]/70" />
                <span>Operation Zero – The First Signal</span>
              </div>

              <div className="space-y-1.5">
                <h1 className="font-museum text-3xl sm:text-5xl font-black text-white tracking-wide m-0 leading-tight drop-shadow-[0_6px_24px_rgba(0,0,0,0.95)]">
                  THE MIDNIGHT <span className="text-[#e5b869]">MUSEUM HEIST</span>
                </h1>
                <div className="font-museum text-sm sm:text-base font-bold tracking-[0.2em] text-cyan-300 uppercase">
                  OPERATION ZERO – THE FIRST SIGNAL
                </div>
              </div>

              <div className="nova-holo-panel rounded-2xl p-5 flex items-start gap-4">
                <CharacterAvatar character="nova" size="md" />
                <div className="space-y-2.5 text-sm sm:text-base text-neutral-100 leading-relaxed">
                  <div className="text-[11px] font-mono-code uppercase tracking-widest text-cyan-300">
                    NOVA // HOLOGRAPHIC AI DISPATCH
                  </div>
                  <p className="m-0">
                    “Welcome, Agent Alex. We have a serious situation.{' '}
                    <strong className="text-red-300">The Phantom</strong> has stolen{' '}
                    <strong className="text-[#e5b869]">the Heart of Time</strong>, and the museum is protected by unpredictable security systems.”
                  </p>
                  <p className="m-0 text-neutral-200">
                    “Before entering the museum, you need to understand how these systems work. Let&apos;s run a quick training simulation.”
                  </p>
                </div>
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => goToStep(1)}
                  className="inline-flex items-center gap-3 px-8 py-4 rounded-xl bg-gradient-to-r from-[#c89d54] via-[#e5b869] to-[#b5873d] hover:brightness-110 text-[#0b0a09] font-museum font-extrabold text-sm sm:text-base tracking-[0.12em] shadow-[0_12px_36px_rgba(0,0,0,0.8)] transition transform hover:scale-[1.02] cursor-pointer"
                >
                  <span>INITIALIZE SIMULATION</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col items-center justify-center">
              <HeartOfTimeDiamond size="lg" inCase label="The Heart of Time" />
            </div>
          </div>
        </section>
      )}

      {/* SCENE 2: INTRODUCE RANDOMNESS THROUGH A STORY */}
      {currentStep === 'story' && (
        <section className="space-y-6 animate-fade-up">
          <div className="relative rounded-3xl overflow-hidden border border-[#c89d54]/30 shadow-2xl">
            <div
              className="absolute inset-0 bg-cover bg-center opacity-35"
              style={{ backgroundImage: `url('${resolveAsset('/assets/museum-training-room.jpg')}')` }}
              aria-hidden="true"
            />
            <div
              className="relative z-10 bg-gradient-to-b from-[#0b0b0d]/90 to-[#080809]/95 p-6 sm:p-9 space-y-6"
            >
              <div className="flex items-center gap-2.5 text-xs font-mono-code uppercase tracking-[0.22em] text-[#e5b869]">
                <span className="w-5 h-px bg-[#e5b869]/60" />
                <span>Tactical Briefing • Why Randomness Matters</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Step 1: The Predictability Problem */}
                <div className="game-hud-panel rounded-2xl p-5 space-y-4 border border-red-500/25">
                  <div className="flex items-center gap-3">
                    <CharacterAvatar character="nova" size="sm" />
                    <div>
                      <div className="text-[10px] font-mono-code uppercase tracking-widest text-red-300">
                        1. The Security Problem
                      </div>
                      <h2 className="font-museum text-lg font-bold text-white m-0">
                        Too Predictable = Easy to Breach
                      </h2>
                    </div>
                  </div>
                  <p className="text-sm sm:text-base text-neutral-200 leading-relaxed m-0">
                    “Imagine if the museum guards always patrolled the same corridor every night. Anyone could predict their movements. That would make the security system easy to bypass.”
                  </p>
                  <p className="text-sm text-[#e5b869] font-medium m-0">
                    “We need something that can make different choices during different runs.”
                  </p>
                </div>

                {/* Step 2: Python's random Module */}
                <div className="nova-holo-panel rounded-2xl p-5 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-cyan-950/80 border border-cyan-400/50 flex items-center justify-center shrink-0">
                      <Sparkles className="w-5 h-5 text-cyan-300" />
                    </div>
                    <div>
                      <div className="text-[10px] font-mono-code uppercase tracking-widest text-cyan-300">
                        2. Python&apos;s Solution
                      </div>
                      <h2 className="font-museum text-lg font-bold text-white m-0">
                        The Built-In <code className="font-mono-code text-[#e5b869]">random</code> Module
                      </h2>
                    </div>
                  </div>
                  <p className="text-sm sm:text-base text-neutral-100 leading-relaxed m-0">
                    “Python has a built-in module called <strong className="text-[#e5b869]">random</strong>. It helps programmers generate random numbers and make unpredictable choices in their programs.”
                  </p>
                  <p className="text-sm text-neutral-300 leading-relaxed m-0">
                    “This allows programs to produce different possible outcomes instead of always following the same predictable pattern.”
                  </p>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className="inline-flex items-center gap-3 px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#c89d54] via-[#e5b869] to-[#b5873d] hover:brightness-110 text-[#0b0a09] font-museum font-extrabold text-sm tracking-[0.12em] shadow-xl transition transform hover:scale-[1.02] cursor-pointer"
                >
                  <span>LAUNCH SECURITY SIMULATION</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SCENE 3: INTERACTIVE DEMONSTRATION – MUSEUM SECURITY SIMULATION */}
      {currentStep === 'simulation' && (
        <section className="game-hud-panel rounded-3xl p-6 sm:p-8 space-y-6 border border-[#c89d54]/35 animate-fade-up">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div>
              <div className="text-[11px] font-mono-code uppercase tracking-[0.22em] text-cyan-300 mb-1">
                Interactive Demonstration • Live Camera Grid
              </div>
              <h2 className="font-museum text-2xl sm:text-3xl font-bold text-white m-0">
                MUSEUM SECURITY SIMULATION
              </h2>
            </div>

            <button
              type="button"
              disabled={simulating}
              onClick={handleRunSimulation}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#c89d54] via-[#e5b869] to-[#b5873d] hover:brightness-110 disabled:opacity-60 text-[#0b0a09] font-museum font-extrabold text-xs sm:text-sm tracking-wider shadow-lg transition active:scale-95 cursor-pointer"
            >
              <Radar className={`w-4 h-4 ${simulating ? 'animate-spin' : ''}`} />
              <span>{simulating ? 'SCANNING CORRIDORS...' : 'RUN SECURITY SIMULATION'}</span>
            </button>
          </div>

          <NovaPanel
            title="NOVA // SECURITY SURVEILLANCE"
            message="Agent Alex, our security system is tracking a guard. He could be patrolling any one of these four museum locations. Let's see where he appears!"
          />

          {/* Four Visually Distinct Museum Locations */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PATROL_ROOMS.map((room, idx) => {
              const isScanning = simulating && scanIndex === idx;
              const isGuardHere = !simulating && guardRoom === room.name;

              return (
                <div
                  key={room.name}
                  className={`relative rounded-2xl overflow-hidden border-2 transition-all duration-200 h-52 flex flex-col justify-between ${
                    isGuardHere
                      ? 'border-[#e5b869] shadow-[0_0_30px_rgba(229,184,105,0.45)] scale-[1.02]'
                      : isScanning
                      ? 'border-cyan-400 shadow-[0_0_22px_rgba(34,211,238,0.35)]'
                      : 'border-white/15'
                  }`}
                >
                  <img
                    src={resolveAsset(room.image)}
                    alt={room.name}
                    className={`absolute inset-0 w-full h-full object-cover transition duration-300 ${
                      isGuardHere ? 'opacity-75 scale-105' : 'opacity-50'
                    }`}
                  />
                  <div
                    className={`absolute inset-0 ${
                      isGuardHere
                        ? 'bg-gradient-to-t from-[#1f1208]/95 via-black/45 to-black/25'
                        : 'bg-gradient-to-t from-[#080809]/95 via-black/40 to-black/30'
                    }`}
                  />

                  <div className="relative z-10 p-3 flex items-center justify-between">
                    <span className="text-[10px] font-mono-code px-2 py-0.5 rounded bg-black/75 border border-white/15 text-neutral-300">
                      CAM 0{idx + 1}
                    </span>

                    {isScanning && (
                      <span className="text-[10px] font-mono-code px-2 py-0.5 rounded bg-cyan-950/90 border border-cyan-400 text-cyan-200">
                        SCANNING
                      </span>
                    )}

                    {isGuardHere && (
                      <span className="text-[10px] font-mono-code px-2.5 py-0.5 rounded bg-red-950/90 border border-red-400 text-red-200 font-bold">
                        GUARD DETECTED
                      </span>
                    )}
                  </div>

                  {isGuardHere && (
                    <div className="relative z-10 flex justify-center animate-fade-up">
                      <div className="p-2 rounded-xl bg-black/70 border border-red-500/60">
                        <GuardSilhouetteIcon />
                      </div>
                    </div>
                  )}

                  <div className="relative z-10 p-3.5">
                    <div className="text-[10px] font-mono-code uppercase tracking-wider text-[#c89d54]">
                      {room.wing}
                    </div>
                    <div className="font-museum text-base font-bold text-white">
                      {room.name}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Dynamic Simulation Feedback */}
          {simError ? (
            <div className="rounded-xl bg-red-950/60 border border-red-500/70 px-4 py-3 text-xs sm:text-sm text-red-100 animate-fade-up">
              {simError}
            </div>
          ) : guardRoom && !simulating ? (
            <div className="rounded-xl bg-[#211a10]/85 border border-[#e5b869]/55 px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 animate-fade-up">
              <div className="text-sm sm:text-base font-semibold text-[#fff5dc]">
                The guard is currently patrolling the <strong className="text-[#e5b869]">{guardRoom}</strong>!
              </div>
              <span className="text-xs font-mono-code text-neutral-300">
                Runs completed: {simCount} (click again to observe another outcome)
              </span>
            </div>
          ) : (
            <div className="rounded-xl bg-black/55 border border-white/10 px-4 py-3 text-xs sm:text-sm text-neutral-400">
              {simulating
                ? 'Running Python random.choice() via PyBe shared worker...'
                : 'Click "RUN SECURITY SIMULATION" above to randomly locate the patrolling guard.'}
            </div>
          )}

          {/* NOVA Explanation & Advance after at least 1 simulation */}
          {simCount >= 1 && (
            <div className="space-y-5 animate-fade-up">
              <NovaPanel
                title="NOVA // OBSERVATION COMPLETE"
                tone="success"
                message="Did you notice, Alex? The guard's location can change every time we run the simulation. That's the idea behind randomness! Python's `random` module helps us create these kinds of unpredictable choices."
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-neutral-400">
                  Tip: You can click RUN SECURITY SIMULATION again to verify the outcome changes.
                </span>
                <button
                  type="button"
                  onClick={() => goToStep(3)}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#c89d54] via-[#e5b869] to-[#b5873d] hover:brightness-110 text-[#0b0a09] font-museum font-extrabold text-sm tracking-wider shadow-lg transition cursor-pointer"
                >
                  <span>OPEN NOVA&apos;S PYTHON LAB</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* SCENE 4: NOVA'S PYTHON LAB – REAL CODE EXAMPLE */}
      {currentStep === 'lab' && (
        <section className="museum-terminal rounded-3xl p-6 sm:p-8 space-y-6 animate-fade-up">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div>
              <div className="text-[11px] font-mono-code uppercase tracking-[0.22em] text-cyan-300 mb-1">
                How does Python make this happen?
              </div>
              <h2 className="font-museum text-2xl sm:text-3xl font-bold text-white m-0">
                NOVA&apos;S PYTHON LAB
              </h2>
            </div>

            <button
              type="button"
              disabled={labRunning}
              onClick={handleRunPythonLab}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-neutral-950 font-museum font-extrabold text-xs sm:text-sm tracking-wider shadow-lg transition active:scale-95 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>{labRunning ? 'RUNNING...' : 'RUN PYTHON EXAMPLE'}</span>
            </button>
          </div>

          <p className="text-sm sm:text-base text-neutral-200 m-0">
            We can use Python&apos;s <code className="font-mono-code text-[#e5b869]">random</code> module to select one item from a collection of options.
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Displayed Python Code + Live Output */}
            <div className="lg:col-span-7 space-y-4">
              <div>
                <div className="text-[11px] font-mono-code uppercase tracking-wider text-[#e5b869] mb-1.5">
                  Python Code Example (Displayed)
                </div>
                <CodeHighlighter code={PYTHON_LAB_CODE} />
              </div>

              <div className="rounded-xl bg-black/80 border border-white/15 p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-code text-neutral-400">
                  <span className="inline-flex items-center gap-1.5 uppercase tracking-wider text-emerald-300">
                    <Terminal className="w-3.5 h-3.5" />
                    Program Output {labRunCount > 0 ? `(Run #${labRunCount})` : ''}
                  </span>
                  {labMode && (
                    <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] text-neutral-300">
                      Executed via PyBe shared Python 3 runtime (Pyodide)
                    </span>
                  )}
                </div>

                {labError ? (
                  <pre className="font-mono-code text-xs sm:text-sm text-red-300 m-0 whitespace-pre-wrap animate-fade-up">
                    {labError}
                  </pre>
                ) : labOutput ? (
                  <pre className="font-mono-code text-sm sm:text-base text-emerald-300 m-0 animate-fade-up">
                    {labOutput}
                  </pre>
                ) : (
                  <p className="font-mono-code text-xs sm:text-sm text-neutral-500 m-0">
                    Click &quot;RUN PYTHON EXAMPLE&quot; to execute and inspect a random room output.
                  </p>
                )}
              </div>
            </div>

            {/* Simple Line-by-Line Explanation */}
            <div className="lg:col-span-5 space-y-2.5">
              <div className="text-[11px] font-mono-code uppercase tracking-wider text-cyan-300 mb-1">
                Code Breakdown
              </div>
              {LAB_EXPLANATIONS.map((item) => (
                <div
                  key={item.token}
                  className="rounded-xl bg-black/55 border border-white/10 p-3.5 space-y-1"
                >
                  <code className="font-mono-code text-xs sm:text-sm font-bold text-[#e5b869]">
                    {item.token}
                  </code>
                  <p className="text-xs sm:text-sm text-neutral-300 m-0 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {labRunCount >= 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10 animate-fade-up">
              <span className="text-xs text-neutral-400">
                Try running the example multiple times to watch the selected room change.
              </span>
              <button
                type="button"
                onClick={() => goToStep(4)}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#c89d54] via-[#e5b869] to-[#b5873d] hover:brightness-110 text-[#0b0a09] font-museum font-extrabold text-sm tracking-wider shadow-lg transition cursor-pointer"
              >
                <span>PROCEED TO MISSION DECISION</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>
      )}

      {/* SCENE 5: MISSION DECISION – CHECK PLAYER'S UNDERSTANDING */}
      {currentStep === 'decision' && (
        <section className="museum-terminal rounded-3xl p-6 sm:p-8 space-y-6 animate-fade-up">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
            <div>
              <div className="text-[11px] font-mono-code uppercase tracking-[0.22em] text-[#e5b869] mb-1">
                Security Clearance Terminal • Decision Gate
              </div>
              <h2 className="font-museum text-2xl sm:text-3xl font-bold text-white m-0">
                MISSION DECISION
              </h2>
            </div>
            <div className="text-xs font-mono-code px-3.5 py-1.5 rounded-lg bg-black/65 border border-white/15 text-neutral-300">
              Clearance: <strong className={quizSolved ? 'text-emerald-300' : 'text-[#e5b869]'}>{quizSolved ? '1/1 Verified' : 'Pending'}</strong>
            </div>
          </div>

          <NovaPanel
            title="NOVA // CLEARANCE VERIFICATION"
            tone={quizSolved ? 'success' : 'info'}
            message={
              quizSolved
                ? "Excellent, Alex! You understand the basics of randomness. Now let's put that knowledge to use."
                : "Now, Agent Alex, let's check whether you're ready to enter the museum."
            }
          />

          <div className="rounded-2xl bg-[#0c0c0f]/95 border border-white/12 p-5 sm:p-6 space-y-4">
            <div className="font-medium text-base sm:text-lg text-white">
              {question.question}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {question.options.map((optText, idx) => {
                const isSelected = selectedOpt === idx;
                const isRight = idx === question.correctIndex;

                let btnCls =
                  'bg-[#161619] border-white/15 text-neutral-200 hover:border-[#c89d54]/70 hover:bg-[#1e1d1a] cursor-pointer';
                if (quizSolved && isRight) {
                  btnCls =
                    'bg-emerald-950/65 border-emerald-500 text-emerald-100 shadow-[0_0_20px_rgba(34,197,94,0.25)] cursor-default';
                } else if (quizSolved) {
                  btnCls = 'bg-[#101012]/60 border-white/5 text-neutral-500 cursor-default';
                } else if (isSelected && !isRight) {
                  btnCls =
                    'bg-red-950/70 border-red-500 text-red-100 shadow-[0_0_18px_rgba(239,68,68,0.22)] cursor-pointer';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={quizSolved}
                    onClick={() => handlePickDecision(idx)}
                    className={`text-left px-4 py-3.5 rounded-xl border text-xs sm:text-sm transition flex items-center justify-between gap-3 ${btnCls}`}
                  >
                    <span className="flex items-start gap-2.5">
                      <span className="font-mono-code font-bold text-[#e5b869] shrink-0">
                        {OPTION_LETTERS[idx]}.
                      </span>
                      <span>{optText}</span>
                    </span>
                    {quizSolved && isRight && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    )}
                    {!quizSolved && isSelected && !isRight && (
                      <XCircle className="w-5 h-5 text-red-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Incorrect answer -> red warning panel + retry allowed */}
            {!quizSolved && selectedOpt !== null && selectedOpt !== question.correctIndex && (
              <div
                key={`err-${wrongAttempts}`}
                className="rounded-xl bg-red-950/60 border border-red-500/70 p-4 text-xs sm:text-sm text-red-100 flex items-start gap-2.5 animate-fade-up"
              >
                <XCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <div>
                  <strong>Security Warning:</strong> That choice doesn&apos;t match how Python&apos;s{' '}
                  <code className="font-mono-code text-white">random</code> module helps the museum simulation. Think about why the guard&apos;s location varied on each run, and try again!
                </div>
              </div>
            )}

            {/* Correct answer -> green success panel + advance button */}
            {quizSolved && (
              <div className="space-y-4 animate-fade-up">
                <div className="rounded-xl bg-emerald-950/60 border border-emerald-500/75 p-4 text-xs sm:text-sm text-emerald-100 flex items-start gap-2.5 shadow-[0_0_24px_rgba(34,197,94,0.18)]">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <strong>Clearance Approved! </strong>
                    {question.explanation}
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => goToStep(5)}
                    className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-museum font-extrabold text-sm tracking-wider shadow-lg transition cursor-pointer"
                  >
                    <span>APPROACH MUSEUM ENTRANCE</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* SCENE 6: CINEMATIC TRANSITION – THE REAL MISSION BEGINS */}
      {currentStep === 'entrance' && (
        <section className="relative rounded-3xl overflow-hidden border border-[#e5b869]/50 shadow-[0_24px_75px_rgba(0,0,0,0.9)] animate-fade-up">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-55 animate-kenburns"
            style={{ backgroundImage: `url('${resolveAsset('/assets/level1-entrance-gate.jpg')}')` }}
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-b from-[#080809]/80 via-[#120e08]/75 to-[#080809]/95"
            aria-hidden="true"
          />
          <MuseumDustMotes />

          <div className="relative z-10 p-6 sm:p-10 space-y-6">
            {/* Status Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-950/85 border border-emerald-400/70 text-emerald-200 text-xs font-museum uppercase tracking-[0.2em]">
                <ShieldCheck className="w-4 h-4 text-emerald-300" />
                <span>MISSION READY</span>
              </div>
              <div className="text-xs font-mono-code text-[#e5b869]">
                Operation Zero Complete • Level 1 Unlocked
              </div>
            </div>

            {/* Slowly Opening Museum Entrance Doors with Warm Golden Glow Inside */}
            <div className="relative rounded-2xl border border-[#c89d54]/50 bg-[#1a1308]/90 h-52 sm:h-60 overflow-hidden flex items-center justify-center shadow-inner">
              {/* Warm golden light spilling from inside */}
              <div
                className={`pointer-events-none absolute inset-0 transition-opacity duration-1000 bg-[radial-gradient(circle_at_center,rgba(229,184,105,0.42),rgba(181,135,61,0.12)_55%,transparent_80%)] ${
                  doorsOpen ? 'opacity-100' : 'opacity-20'
                }`}
                aria-hidden="true"
              />

              {/* Left Grand Museum Door */}
              <div
                className={`absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-[#12100e] via-[#1c1814] to-[#262019] border-r-2 transition-transform duration-[1400ms] ease-out flex items-center justify-end pr-5 z-20 ${
                  doorsOpen ? '-translate-x-full border-[#e5b869]' : 'translate-x-0 border-[#c89d54]'
                }`}
              >
                <div className="w-2 h-24 rounded-full bg-gradient-to-b from-[#e5b869] to-[#8c6428] opacity-85" />
              </div>

              {/* Right Grand Museum Door */}
              <div
                className={`absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-[#12100e] via-[#1c1814] to-[#262019] border-l-2 transition-transform duration-[1400ms] ease-out flex items-center justify-start pl-5 z-20 ${
                  doorsOpen ? 'translate-x-full border-[#e5b869]' : 'translate-x-0 border-[#c89d54]'
                }`}
              >
                <div className="w-2 h-24 rounded-full bg-gradient-to-b from-[#e5b869] to-[#8c6428] opacity-85" />
              </div>

              {/* Revealed Interior Objective */}
              <div className="relative z-10 flex flex-col sm:flex-row items-center gap-5 px-6 text-center sm:text-left">
                <HeartOfTimeDiamond size="md" inCase label="Objective Inside" />
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 text-xs font-mono-code uppercase tracking-widest text-[#e5b869]">
                    {doorsOpen ? <DoorOpen className="w-4 h-4 text-emerald-300" /> : <Lock className="w-4 h-4" />}
                    <span>{doorsOpen ? 'Grand Entrance Open' : 'Unsealing Museum Doors...'}</span>
                  </div>
                  <h3 className="font-museum text-xl sm:text-2xl font-black text-white m-0">
                    The Midnight Museum Awaits
                  </h3>
                  <p className="text-xs sm:text-sm text-neutral-200 m-0">
                    First obstacle ahead: Level 1 – Main Security Gate.
                  </p>
                </div>
              </div>
            </div>

            {/* Final NOVA Briefing */}
            <NovaPanel
              title="NOVA // MISSION READY BRIEFING"
              tone="success"
              message="Training complete, Agent Alex. The museum's security systems are active. The Heart of Time is waiting inside. Your mission begins now. Enter the museum, overcome every challenge and recover the diamond before the Phantom escapes."
            />

            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => {
                  sound.playUnlock();
                  onCompleteIntro(true);
                }}
                className="inline-flex items-center gap-3 px-10 py-4 rounded-xl bg-gradient-to-r from-[#c89d54] via-[#e5b869] to-[#b5873d] hover:brightness-110 text-[#0b0a09] font-museum font-extrabold text-sm sm:text-base tracking-[0.14em] shadow-[0_12px_36px_rgba(0,0,0,0.8)] transition transform hover:scale-[1.03] cursor-pointer"
              >
                <Sparkles className="w-5 h-5" />
                <span>ENTER THE MUSEUM</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
