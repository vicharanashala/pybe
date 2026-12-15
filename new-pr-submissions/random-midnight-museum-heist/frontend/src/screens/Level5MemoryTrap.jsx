import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  Lock,
  LockOpen,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Undo2,
} from 'lucide-react';
import { api } from '../utils/api';
import { sound } from '../utils/sound';
import { CharacterAvatar, NovaPanel } from '../components/Characters';
import { HeartOfTimeDiamond, RoomPlaque } from '../components/MuseumVisuals';

const SYMBOLS = [
  {
    id: 'Red',
    label: 'Red',
    emoji: '🔴',
    freq: 329.63,
    idleCls: 'bg-red-950/55 border-red-600/50 text-red-200 hover:border-red-400 hover:bg-red-900/55',
    litCls: 'bg-red-500 border-white text-white scale-105 shadow-[0_0_40px_rgba(239,68,68,0.9)]',
    dotCls: 'bg-red-500 border-red-300',
  },
  {
    id: 'Blue',
    label: 'Blue',
    emoji: '🔵',
    freq: 440.0,
    idleCls: 'bg-blue-950/55 border-blue-600/50 text-blue-200 hover:border-blue-400 hover:bg-blue-900/55',
    litCls: 'bg-blue-500 border-white text-white scale-105 shadow-[0_0_40px_rgba(59,130,246,0.9)]',
    dotCls: 'bg-blue-500 border-blue-300',
  },
  {
    id: 'Green',
    label: 'Green',
    emoji: '🟢',
    freq: 554.37,
    idleCls: 'bg-emerald-950/55 border-emerald-600/50 text-emerald-200 hover:border-emerald-400 hover:bg-emerald-900/55',
    litCls: 'bg-emerald-500 border-white text-white scale-105 shadow-[0_0_40px_rgba(16,185,129,0.9)]',
    dotCls: 'bg-emerald-500 border-emerald-300',
  },
  {
    id: 'Yellow',
    label: 'Yellow',
    emoji: '🟡',
    freq: 659.25,
    idleCls: 'bg-amber-950/55 border-amber-500/50 text-amber-200 hover:border-amber-300 hover:bg-amber-900/55',
    litCls: 'bg-amber-400 border-white text-neutral-950 scale-105 shadow-[0_0_40px_rgba(251,191,36,0.9)]',
    dotCls: 'bg-amber-400 border-amber-200',
  },
];

const SYMBOL_MAP = Object.fromEntries(SYMBOLS.map((s) => [s.id, s]));

const ROUND_CONFIG = {
  1: {
    round: 1,
    difficulty: 'Easy',
    length: 3,
    litMs: 620,
    gapMs: 220,
    badgeCls: 'bg-emerald-950/70 border-emerald-500/55 text-emerald-300',
  },
  2: {
    round: 2,
    difficulty: 'Medium',
    length: 5,
    litMs: 520,
    gapMs: 200,
    badgeCls: 'bg-amber-950/70 border-amber-500/55 text-amber-300',
  },
};

export function Level5MemoryTrap({ onLevelCleared }) {
  const [stage, setStage] = useState('intro');
  const [round, setRound] = useState(1);
  const [subPhase, setSubPhase] = useState('loading');
  const [clearedRounds, setClearedRounds] = useState([]);
  const [activeSymbol, setActiveSymbol] = useState(null);
  const [watchStepText, setWatchStepText] = useState('');
  const [userSequence, setUserSequence] = useState([]);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [doorOpen, setDoorOpen] = useState(false);

  const timersRef = useRef([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const playSymbolTone = (symbolId) => {
    const sym = SYMBOL_MAP[symbolId];
    if (sym) {
      sound._tone(sym.freq, 0.22, 'sine', 0.08);
    }
  };

  const runPlayback = (seq, roundNum) => {
    clearTimers();
    const cfg = ROUND_CONFIG[roundNum];
    setSubPhase('watching');
    setUserSequence([]);
    setActiveSymbol(null);
    setFeedbackMsg('');

    const startDelay = 450;
    const stepMs = cfg.litMs + cfg.gapMs;

    seq.forEach((symId, idx) => {
      const onTime = startDelay + idx * stepMs;
      const offTime = onTime + cfg.litMs;

      timersRef.current.push(
        setTimeout(() => {
          setActiveSymbol(symId);
          setWatchStepText(`Signal ${idx + 1} of ${seq.length}`);
          playSymbolTone(symId);
        }, onTime)
      );

      timersRef.current.push(
        setTimeout(() => {
          setActiveSymbol(null);
        }, offTime)
      );
    });

    const endTime = startDelay + seq.length * stepMs + 150;
    timersRef.current.push(
      setTimeout(() => {
        setActiveSymbol(null);
        setWatchStepText('');
        setSubPhase('input');
      }, endTime)
    );
  };

  const startRound = async (targetRound) => {
    clearTimers();
    setRound(targetRound);
    setSubPhase('loading');
    setUserSequence([]);
    setFeedbackMsg('');

    try {
      const data = await api.level5Start(targetRound);
      if (data.clearedRounds) {
        setClearedRounds(data.clearedRounds);
      }
      runPlayback(data.sequence, targetRound);
    } catch (err) {
      setSubPhase('failed');
      setFeedbackMsg(err.message || 'Could not initialize Memory Trap round.');
    }
  };

  const handleStartChallenge = () => {
    sound.playAlarm();
    setStage('playing');
    startRound(1);
  };

  const handleSymbolClick = async (symbolId) => {
    if (subPhase !== 'input') return;
    const cfg = ROUND_CONFIG[round];
    if (userSequence.length >= cfg.length) return;

    playSymbolTone(symbolId);
    setActiveSymbol(symbolId);
    const flashId = setTimeout(() => setActiveSymbol(null), 160);
    timersRef.current.push(flashId);

    const nextSeq = [...userSequence, symbolId];
    setUserSequence(nextSeq);

    if (nextSeq.length === cfg.length) {
      setSubPhase('checking');
      try {
        const res = await api.level5Check(round, nextSeq);
        if (res.correct) {
          sound.playSuccess();
          setClearedRounds(res.clearedRounds || []);
          setFeedbackMsg(res.message);
          setSubPhase('round_won');
        } else {
          sound.playError();
          setFeedbackMsg(res.message);
          setSubPhase('failed');
        }
      } catch (err) {
        sound.playError();
        setFeedbackMsg(err.message || 'Error verifying sequence.');
        setSubPhase('failed');
      }
    }
  };

  const handleUndo = () => {
    if (subPhase !== 'input' || userSequence.length === 0) return;
    sound.playClick();
    setUserSequence((prev) => prev.slice(0, -1));
  };

  const enterEndingScene1 = () => {
    sound.playUnlock();
    setDoorOpen(false);
    setStage('ending_scene1');
    const t = setTimeout(() => setDoorOpen(true), 350);
    timersRef.current.push(t);
  };

  const cfg = ROUND_CONFIG[round];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6 animate-fade-up relative z-10">
      <RoomPlaque
        wing="Wing V • Secret Exit Security Chamber"
        title="Level 5: The Phantom’s Memory Trap"
        objective={
          stage === 'playing'
            ? `Round ${round} of 2 • Progress: ${clearedRounds.length}/2`
            : stage === 'ending_scene1' || stage === 'ending_scene2'
            ? 'Rounds Completed: 2/2'
            : 'Memory Challenge: 2 Rounds'
        }
        badgeTone={stage === 'ending_scene1' || stage === 'ending_scene2' ? 'green' : 'crimson'}
      />

      {/* PART 1: CINEMATIC INTRODUCTION */}
      {stage === 'intro' && (
        <div className="space-y-6 animate-fade-up">
          <div className="rounded-2xl border border-red-600/65 bg-gradient-to-br from-[#2a090d]/92 via-[#150a0c]/92 to-[#0b090a]/94 backdrop-blur-md p-6 sm:p-8 animate-lockdown space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-red-950/90 border border-red-500 text-red-200 text-xs font-mono-code uppercase tracking-widest animate-pulse">
                <ShieldAlert className="w-4 h-4" />
                EMERGENCY LOCKDOWN • FINAL EXIT SEALED
              </div>
              <div className="flex items-center gap-2 text-xs font-museum text-[#e5b869]">
                <HeartOfTimeDiamond size="sm" className="scale-75" />
                <span>Heart of Time Secured</span>
              </div>
            </div>

            <p className="text-sm sm:text-base text-neutral-200 leading-relaxed m-0">
              Agent Alex reaches the museum’s final exit carrying <strong className="text-[#e5b869]">The Heart of Time</strong>.
              Suddenly the corridor lights turn crimson, emergency alarms ring, the exit door locks, and a large wall-mounted security screen flickers on!
            </p>

            <div className="rounded-xl border border-red-600/55 bg-black/75 p-5 flex items-start gap-4">
              <CharacterAvatar character="phantom" size="md" />
              <div className="space-y-1">
                <div className="text-xs font-mono-code uppercase tracking-widest text-red-400">
                  Security Monitor Transmission // The Phantom
                </div>
                <p className="text-sm sm:text-base text-red-100 font-editorial italic leading-relaxed m-0">
                  “You have made it this far, Alex. But you won't escape so easily. Let's see if your memory is good enough to defeat my final security system!”
                </p>
              </div>
            </div>
          </div>

          <NovaPanel
            message="Alex, the exit is controlled by a 2-round memory-based security system. Watch the symbols carefully and repeat the sequence in exactly the same order. Complete both rounds (2/2) to unlock the final exit!"
            tone="warning"
          />

          <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-mono-code text-neutral-300">
            <span className="px-3 py-1 rounded-full bg-black/60 border border-[#c89d54]/40 text-[#e5b869]">
              Memory Challenge: 2 Rounds
            </span>
            <span className="px-3 py-1 rounded-full bg-emerald-950/50 border border-emerald-500/40 text-emerald-200">
              Round 1: Easy (3 Symbols)
            </span>
            <span className="px-3 py-1 rounded-full bg-amber-950/50 border border-amber-500/40 text-amber-200">
              Round 2: Medium (5 Symbols)
            </span>
          </div>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={handleStartChallenge}
              className="inline-flex items-center gap-3 px-8 py-4 rounded-xl bg-gradient-to-r from-[#c89d54] via-[#e5b869] to-[#b5873d] hover:brightness-110 text-[#0b0a09] font-museum font-extrabold text-sm sm:text-base tracking-[0.12em] shadow-xl transition transform hover:scale-[1.02] cursor-pointer"
            >
              <span>START FINAL CHALLENGE</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* PART 2: THE TWO-ROUND MEMORY GAME */}
      {stage === 'playing' && (
        <div className="space-y-6 animate-fade-up">
          <NovaPanel
            message={
              subPhase === 'round_won'
                ? feedbackMsg
                : subPhase === 'failed'
                ? feedbackMsg
                : subPhase === 'watching'
                ? `Round ${round} (${cfg.difficulty}): Watch the ${cfg.length}-symbol sequence carefully!`
                : subPhase === 'input'
                ? `Your turn, Alex! Click the ${cfg.length} colored symbols in the exact order they lit up.`
                : 'Calibrating security matrix...'
            }
            hint="Focus on the rhythm and say the colors quietly ('Red, Blue, Yellow...') while watching!"
            tone={
              subPhase === 'round_won'
                ? 'success'
                : subPhase === 'failed'
                ? 'danger'
                : 'info'
            }
          />

          <div className="museum-terminal rounded-2xl p-5 sm:p-7 space-y-6">
            {/* 2-Round Stepper */}
            <div className="grid grid-cols-2 gap-3">
              {[1, 2].map((rNum) => {
                const rCfg = ROUND_CONFIG[rNum];
                const isDone = clearedRounds.includes(rNum);
                const isCurrent = round === rNum;
                return (
                  <div
                    key={rNum}
                    className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs sm:text-sm font-semibold transition ${
                      isDone
                        ? 'bg-emerald-950/60 border-emerald-500 text-emerald-200'
                        : isCurrent
                        ? 'bg-[#211b12] border-[#e5b869] text-white'
                        : 'bg-black/45 border-white/10 text-neutral-500'
                    }`}
                  >
                    <span className="truncate font-museum">
                      Round {rNum} of 2 • {rCfg.difficulty} ({rCfg.length} Symbols)
                    </span>
                    {isDone && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                  </div>
                );
              })}
            </div>

            {/* Phase Status Banner */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-black/65 border border-white/10 px-4 py-3">
              <div className="flex items-center gap-2.5">
                {subPhase === 'watching' ? (
                  <>
                    <Eye className="w-5 h-5 text-[#e5b869] animate-pulse" />
                    <span className="font-museum text-sm sm:text-base font-bold text-[#e5b869] tracking-wider">
                      WATCH THE SEQUENCE
                    </span>
                  </>
                ) : subPhase === 'input' ? (
                  <>
                    <Sparkles className="w-5 h-5 text-cyan-300" />
                    <span className="font-museum text-sm sm:text-base font-bold text-cyan-200 tracking-wider">
                      YOUR TURN – REPEAT THE SEQUENCE
                    </span>
                  </>
                ) : subPhase === 'round_won' ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    <span className="font-museum text-sm sm:text-base font-bold text-emerald-300 tracking-wider">
                      ROUND {round} SECURITY LAYER DISABLED!
                    </span>
                  </>
                ) : subPhase === 'failed' ? (
                  <>
                    <AlertTriangle className="w-5 h-5 text-red-400" />
                    <span className="font-museum text-sm sm:text-base font-bold text-red-300 tracking-wider">
                      SEQUENCE MISMATCH — RETRY ROUND {round}
                    </span>
                  </>
                ) : (
                  <span className="font-museum text-sm text-neutral-300">
                    INITIALIZING ROUND {round}...
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2.5 text-xs font-mono-code text-neutral-300">
                <span className={`px-2.5 py-0.5 rounded border ${cfg.badgeCls}`}>
                  {cfg.difficulty}
                </span>
                <span>
                  {subPhase === 'watching' && watchStepText
                    ? watchStepText
                    : `Entered: ${userSequence.length} / ${cfg.length}`}
                </span>
              </div>
            </div>

            {/* Four Large Coloured Symbols */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {SYMBOLS.map((sym) => {
                const isLit = activeSymbol === sym.id;
                const canClick = subPhase === 'input';
                return (
                  <button
                    key={sym.id}
                    type="button"
                    disabled={!canClick}
                    onClick={() => handleSymbolClick(sym.id)}
                    aria-label={`${sym.label} symbol`}
                    className={`rounded-2xl border-2 p-6 sm:p-7 flex flex-col items-center justify-center gap-3 transition-all duration-150 select-none ${
                      isLit ? sym.litCls : sym.idleCls
                    } ${
                      canClick
                        ? 'cursor-pointer active:scale-95'
                        : 'cursor-not-allowed opacity-90'
                    }`}
                  >
                    <span className="text-4xl sm:text-5xl leading-none" role="img" aria-hidden="true">
                      {sym.emoji}
                    </span>
                    <span className="font-museum text-sm sm:text-base font-bold tracking-wider uppercase">
                      {sym.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Player's Entered Sequence Display (NEVER shows original sequence) */}
            <div className="rounded-xl bg-black/65 border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono-code uppercase tracking-wider text-neutral-400 mr-1">
                  Your Input:
                </span>
                {Array.from({ length: cfg.length }).map((_, idx) => {
                  const chosen = userSequence[idx];
                  const chosenMeta = chosen ? SYMBOL_MAP[chosen] : null;
                  return (
                    <div
                      key={idx}
                      title={chosen || `Slot ${idx + 1}`}
                      className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold transition ${
                        chosenMeta
                          ? `${chosenMeta.dotCls} text-neutral-950 scale-105`
                          : 'bg-neutral-900 border-white/15 text-neutral-600'
                      }`}
                    >
                      {chosenMeta ? '' : idx + 1}
                    </div>
                  );
                })}
              </div>

              {subPhase === 'input' && userSequence.length > 0 && (
                <button
                  type="button"
                  onClick={handleUndo}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-xs text-neutral-200 border border-white/15 cursor-pointer"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  Undo Last
                </button>
              )}
            </div>

            {/* Round Win / Retry Action Bar */}
            {subPhase === 'round_won' && (
              <div className="rounded-xl bg-emerald-950/55 border border-emerald-500/60 p-5 flex flex-wrap items-center justify-between gap-4 animate-fade-up">
                <div className="text-sm sm:text-base font-semibold text-emerald-100">
                  {feedbackMsg}
                </div>
                {round < 2 ? (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      startRound(round + 1);
                    }}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-museum font-extrabold text-sm tracking-wider cursor-pointer"
                  >
                    <span>START ROUND {round + 1}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={enterEndingScene1}
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-museum font-extrabold text-sm tracking-wider shadow-lg cursor-pointer"
                  >
                    <LockOpen className="w-5 h-5" />
                    <span>OPEN FINAL EXIT</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}

            {subPhase === 'failed' && (
              <div className="rounded-xl bg-red-950/60 border border-red-500/60 p-5 flex flex-wrap items-center justify-between gap-4 animate-fade-up">
                <div className="text-sm text-red-100">{feedbackMsg}</div>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    startRound(round);
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-red-700 hover:bg-red-600 text-white font-museum font-extrabold text-sm tracking-wider cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>RETRY ROUND {round}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PART 5 – SCENE 1: SECURITY SYSTEM DISABLED & DOOR OPENING */}
      {stage === 'ending_scene1' && (
        <div className="space-y-6 animate-fade-up">
          <div className="rounded-2xl border border-emerald-500/55 bg-gradient-to-br from-emerald-950/55 via-[#0e1512]/92 to-[#09090a]/95 backdrop-blur-md p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-950/90 border border-emerald-400 text-emerald-200 text-xs font-mono-code uppercase tracking-widest">
                <CheckCircle2 className="w-4 h-4" />
                ALARM SHUTDOWN • SECURITY TERMINAL GREEN
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono-code text-neutral-300 px-2.5 py-0.5 rounded bg-black/55 border border-white/10">
                  Memory Challenge: 2 Rounds
                </span>
                <span className="text-xs font-mono-code text-emerald-300 px-2.5 py-0.5 rounded bg-emerald-950/70 border border-emerald-500/40">
                  Rounds Completed: 2/2
                </span>
              </div>
            </div>

            <div className="relative rounded-xl border border-emerald-500/40 bg-black/75 h-48 overflow-hidden flex items-center justify-center">
              <div
                className={`absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-[#121214] to-[#1a1a1d] border-r-2 transition-transform duration-1000 flex items-center justify-end pr-4 ${
                  doorOpen ? '-translate-x-full border-emerald-400' : 'translate-x-0 border-red-500'
                }`}
              >
                <div className="w-2 h-16 rounded-full bg-white/15" />
              </div>
              <div
                className={`absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-[#121214] to-[#1a1a1d] border-l-2 transition-transform duration-1000 flex items-center justify-start pl-4 ${
                  doorOpen ? 'translate-x-full border-emerald-400' : 'translate-x-0 border-red-500'
                }`}
              >
                <div className="w-2 h-16 rounded-full bg-white/15" />
              </div>

              <div className="relative z-10 text-center space-y-2 px-4">
                <div className="w-16 h-16 mx-auto rounded-xl bg-emerald-950/80 border border-emerald-400 flex items-center justify-center shadow-[0_0_28px_rgba(34,197,94,0.4)]">
                  {doorOpen ? (
                    <LockOpen className="w-8 h-8 text-emerald-300" />
                  ) : (
                    <Lock className="w-8 h-8 text-[#e5b869]" />
                  )}
                </div>
                <div className="font-museum text-sm sm:text-base font-bold text-emerald-300 tracking-wider">
                  {doorOpen ? 'FINAL MUSEUM EXIT OPEN — PATH CLEAR!' : 'DISABLING LOCK...'}
                </div>
              </div>
            </div>

            <NovaPanel
              message="Alex, you did it! Both rounds (2/2) of The Phantom's Memory Challenge are completed and the final security system is disabled. The exit is open!"
              tone="success"
            />

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  sound.playDiamond();
                  setStage('ending_scene2');
                }}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-museum font-extrabold text-sm tracking-wider cursor-pointer"
              >
                <span>ESCAPE THE MUSEUM</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PART 5 – SCENE 2: ALEX ESCAPES & PHANTOM'S FINAL TRANSMISSION */}
      {stage === 'ending_scene2' && (
        <div className="space-y-6 animate-fade-up">
          <div className="game-hud-panel rounded-2xl p-7 sm:p-9 space-y-6 text-center">
            <div className="flex items-center justify-center gap-6">
              <CharacterAvatar character="alex" size="lg" />
              <HeartOfTimeDiamond size="md" inCase label="Secured Asset" />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/45 text-emerald-200 text-xs font-mono-code uppercase tracking-widest">
                  MIDNIGHT PERIMETER CLEARED
                </div>
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-black/60 border border-[#c89d54]/45 text-[#e5b869] text-xs font-mono-code">
                  Memory Challenge: 2 Rounds • Rounds Completed: 2/2
                </div>
              </div>
              <h3 className="font-museum text-2xl sm:text-3xl font-black text-white m-0">
                Agent Alex Escapes With The Heart of Time!
              </h3>
              <p className="text-sm sm:text-base text-neutral-300 max-w-xl mx-auto m-0 leading-relaxed">
                Stepping out beneath the museum’s grand columns into the cool midnight air, Alex secures the glowing diamond as sirens close in behind him.
              </p>
            </div>

            <div className="max-w-xl mx-auto rounded-xl border border-red-700/55 bg-black/75 p-5 flex items-center gap-4 text-left">
              <CharacterAvatar character="phantom" size="md" />
              <div>
                <div className="text-[11px] font-mono-code uppercase tracking-widest text-red-400">
                  Final Fading Transmission // The Phantom
                </div>
                <p className="text-sm sm:text-base text-red-200 font-editorial italic m-0 mt-1">
                  “This isn't over, Alex...”
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                sound.playMissionComplete();
                onLevelCleared();
              }}
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl bg-gradient-to-r from-[#c89d54] via-[#e5b869] to-[#b5873d] hover:brightness-110 text-[#0b0a09] font-museum font-extrabold text-sm sm:text-base tracking-wider shadow-xl cursor-pointer"
            >
              <ShieldCheck className="w-5 h-5" />
              <span>LEARN `random.randrange()` & CLAIM VICTORY</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
