import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Delete, Lock, LockOpen, RotateCcw, ShieldAlert, ShieldCheck } from 'lucide-react';
import { api } from '../utils/api';
import { sound } from '../utils/sound';
import { NovaPanel } from '../components/Characters';
import { RoomPlaque } from '../components/MuseumVisuals';

const MAX_ATTEMPTS = 6;

export function Level1SecurityGate({ onLevelCleared }) {
  const [attemptsLeft, setAttemptsLeft] = useState(MAX_ATTEMPTS);
  const [guesses, setGuesses] = useState([]);
  const [inputVal, setInputVal] = useState('');
  const [statusMsg, setStatusMsg] = useState('Enter a secret code between 0 and 50 to unlock the entrance gate.');
  const [errorMsg, setErrorMsg] = useState('');
  const [won, setWon] = useState(false);
  const [lost, setLost] = useState(false);
  const [revealedSecret, setRevealedSecret] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const startGate = async () => {
    submittingRef.current = false;
    setLoading(true);
    setErrorMsg('');
    setInputVal('');
    setWon(false);
    setLost(false);
    setRevealedSecret(null);
    try {
      const data = await api.level1Start();
      setAttemptsLeft(data.attemptsLeft ?? MAX_ATTEMPTS);
      setGuesses(data.guesses || []);
      setStatusMsg('Security gate armed. Python generated a secret integer between 0 and 50.');
    } catch (err) {
      setErrorMsg(err.message || 'Failed to initialize Security Gate.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    startGate();
  }, []);

  const { lowBound, highBound, suggestedMid } = useMemo(() => {
    let low = 0;
    let high = 50;
    for (const entry of guesses) {
      if (entry.result === 'low') {
        low = Math.max(low, entry.guess + 1);
      } else if (entry.result === 'high') {
        high = Math.min(high, entry.guess - 1);
      }
    }
    const mid = Math.floor((low + high) / 2);
    return { lowBound: low, highBound: high, suggestedMid: mid };
  }, [guesses]);

  const dynamicNovaHint = useMemo(() => {
    if (guesses.length === 0) {
      return `The secret number is somewhere between 0 and 50. Smart spy trick: start right in the middle with ${suggestedMid}!`;
    }
    return `Based on your scanner results, the secret number is between ${lowBound} and ${highBound}. Try aiming near the middle (${suggestedMid})!`;
  }, [guesses.length, lowBound, highBound, suggestedMid]);

  const handleSubmitGuess = async (e) => {
    if (e) e.preventDefault();
    if (loading || won || lost || submitting || submittingRef.current || attemptsLeft <= 0) return;

    const trimmed = inputVal.trim();
    if (!/^-?\d+$/.test(trimmed)) {
      sound.playError();
      setErrorMsg('Invalid input! Please enter a whole number between 0 and 50.');
      return;
    }
    const num = Number(trimmed);
    if (num < 0 || num > 50) {
      sound.playError();
      setErrorMsg('Out of range! The security code must be between 0 and 50.');
      return;
    }
    if (guesses.some((entry) => entry.guess === num)) {
      sound.playError();
      setErrorMsg(`You already tried ${num}! Pick a new number so you don't waste an attempt.`);
      return;
    }

    setErrorMsg('');
    submittingRef.current = true;
    setSubmitting(true);
    try {
      const res = await api.level1Guess(num);
      setAttemptsLeft(res.attemptsLeft);
      setGuesses(res.guesses || []);
      setInputVal('');

      if (res.won) {
        sound.playUnlock();
        setWon(true);
        setRevealedSecret(res.secret);
        setStatusMsg(res.message);
      } else if (res.status === 'lost' || res.attemptsLeft <= 0) {
        sound.playAlarm();
        setLost(true);
        setRevealedSecret(res.secret);
        setStatusMsg(res.message);
      } else {
        sound.playClick();
        setStatusMsg(res.message);
      }
    } catch (err) {
      sound.playError();
      setErrorMsg(err.message);
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const handleKeypadDigit = (digit) => {
    if (won || lost) return;
    sound.playClick();
    setErrorMsg('');
    setInputVal((prev) => {
      const next = prev + digit;
      if (next.length > 2) return prev;
      return next;
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6 animate-fade-up relative z-10">
      <RoomPlaque
        wing="Wing I • Main Museum Entrance"
        title="Level 1: The Security Gate"
        objective="Crack the 0–50 Gate Code in 6 Attempts"
      />

      <NovaPanel
        message={
          won
            ? 'Gate unlocked! Nice deduction, Agent Alex. Ready to see the Python `random` function powering this security lock?'
            : lost
            ? `Lockdown triggered! The secret code was ${revealedSecret}. Reset the gate scanner and try narrowing the range from the middle!`
            : `Alex, the museum entrance is sealed by a digital keypad. The security system picked a secret number between 0 and 50. ${dynamicNovaHint}`
        }
        hint={dynamicNovaHint}
        tone={won ? 'success' : lost ? 'danger' : 'info'}
      />

      {/* Entrance Gate Status + Access Terminal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Gate Monitor Panel */}
        <div className="lg:col-span-7 game-hud-panel rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between min-h-[340px]">
          {!won && (
            <div className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-white/5 to-transparent animate-scan" />
          )}

          {/* Restricted Access Warning Sign */}
          <div className="flex items-center justify-between gap-2 mb-4 px-3.5 py-2 rounded-lg bg-[#240a0d]/90 border border-red-600/50">
            <span className="text-[11px] font-mono-code tracking-widest uppercase text-red-200 font-semibold">
              RESTRICTED ACCESS • MAIN ENTRANCE SEALED
            </span>
            <span className={`w-2.5 h-2.5 rounded-full ${won ? 'bg-emerald-400' : 'bg-red-500 animate-pulse'}`} />
          </div>

          {/* Animated Museum Entrance Gate Doors */}
          <div className="relative rounded-xl border border-white/15 bg-[#080809]/85 h-48 overflow-hidden flex items-center justify-center mb-5">
            <div
              className={`absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-[#131213] to-[#1c1a18] border-r-2 transition-transform duration-700 flex items-center justify-end pr-4 ${
                won ? '-translate-x-full border-emerald-400' : 'translate-x-0 border-[#c89d54]/50'
              }`}
            >
              <div className="flex gap-2.5 h-32 opacity-35">
                <div className="w-1 h-full rounded-full bg-neutral-400" />
                <div className="w-1 h-full rounded-full bg-[#c89d54]" />
              </div>
            </div>

            <div
              className={`absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-[#131213] to-[#1c1a18] border-l-2 transition-transform duration-700 flex items-center justify-start pl-4 ${
                won ? 'translate-x-full border-emerald-400' : 'translate-x-0 border-[#c89d54]/50'
              }`}
            >
              <div className="flex gap-2.5 h-32 opacity-35">
                <div className="w-1 h-full rounded-full bg-[#c89d54]" />
                <div className="w-1 h-full rounded-full bg-neutral-400" />
              </div>
            </div>

            <div className="relative z-10 flex flex-col items-center gap-2 text-center px-4">
              {won ? (
                <>
                  <div className="w-14 h-14 rounded-xl bg-emerald-950/80 border border-emerald-400 flex items-center justify-center shadow-[0_0_24px_rgba(34,197,94,0.4)] animate-fade-up">
                    <LockOpen className="w-7 h-7 text-emerald-300" />
                  </div>
                  <span className="font-museum text-sm font-bold text-emerald-300 tracking-wider">
                    GATE UNLOCKED — CODE {revealedSecret}
                  </span>
                </>
              ) : lost ? (
                <>
                  <div className="w-14 h-14 rounded-xl bg-red-950/80 border border-red-500 flex items-center justify-center animate-pulse">
                    <ShieldAlert className="w-7 h-7 text-red-400" />
                  </div>
                  <span className="font-museum text-sm font-bold text-red-300 tracking-wider">
                    ACCESS DENIED — CODE WAS {revealedSecret}
                  </span>
                </>
              ) : (
                <>
                  <div className="w-14 h-14 rounded-xl bg-[#161515]/95 border border-[#c89d54]/50 flex items-center justify-center">
                    <Lock className="w-7 h-7 text-[#e5b869]" />
                  </div>
                  <span className="font-mono-code text-xs tracking-widest text-neutral-200 uppercase">
                    Active Window: {lowBound} – {highBound}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* 6 Attempt Indicator */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-neutral-300">
              <span className="font-mono-code uppercase tracking-wider text-[#e5b869]">
                Attempts Remaining: {attemptsLeft}
              </span>
              <span className="font-mono-code text-neutral-200 font-bold">
                {attemptsLeft} / {MAX_ATTEMPTS}
              </span>
            </div>
            <div className="grid grid-cols-6 gap-2">
              {[0, 1, 2, 3, 4, 5].map((idx) => {
                const used = guesses[idx];
                let style = 'bg-black/45 border-white/15 text-neutral-400';
                if (used) {
                  style =
                    used.result === 'correct'
                      ? 'bg-emerald-950/75 border-emerald-400 text-emerald-200'
                      : 'bg-red-950/65 border-red-500/70 text-red-200';
                }
                return (
                  <div
                    key={idx}
                    className={`h-11 rounded-lg border flex flex-col items-center justify-center font-mono-code text-xs transition ${style}`}
                  >
                    {used ? (
                      <>
                        <span className="font-bold">{used.guess}</span>
                        <span className="text-[9px] uppercase">
                          {used.result === 'high' ? '↓ High' : used.result === 'low' ? '↑ Low' : 'Match'}
                        </span>
                      </>
                    ) : (
                      <span className="opacity-50">#{idx + 1}</span>
                    )}
                  </div>
                );
              })}
            </div>

            <div
              className={`p-3.5 rounded-xl border text-sm font-medium ${
                won
                  ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-100'
                  : lost
                  ? 'bg-red-950/60 border-red-500/60 text-red-100'
                  : 'bg-black/50 border-white/10 text-neutral-200'
              }`}
            >
              {statusMsg}
            </div>
          </div>
        </div>

        {/* Access Terminal Keypad */}
        <div className="lg:col-span-5 museum-terminal rounded-2xl p-6 flex flex-col justify-between">
          <form onSubmit={handleSubmitGuess} className="space-y-4">
            <div className="flex items-center justify-between text-[11px] font-mono-code uppercase tracking-widest text-[#c89d54] border-b border-white/10 pb-2">
              <span>Gate Access Terminal</span>
              <span className="text-neutral-400">SEC-01</span>
            </div>
            <div>
              <label htmlFor="gate-code-input" className="block text-xs uppercase tracking-widest text-neutral-400 mb-2">
                Enter Security Code (0–50)
              </label>
              <input
                id="gate-code-input"
                type="text"
                inputMode="numeric"
                value={inputVal}
                disabled={loading || won || lost}
                onChange={(e) => {
                  setErrorMsg('');
                  setInputVal(e.target.value);
                }}
                placeholder="0 – 50"
                className="w-full px-4 py-3.5 rounded-xl bg-black/75 border border-white/20 text-center font-mono-code text-2xl font-bold text-[#e5b869] tracking-widest focus:outline-none focus:ring-2 focus:ring-[#c89d54]/60"
              />
              {errorMsg && (
                <p className="text-xs text-red-400 mt-2 mb-0">{errorMsg}</p>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                <button
                  key={d}
                  type="button"
                  disabled={loading || won || lost}
                  onClick={() => handleKeypadDigit(d)}
                  className="py-3 rounded-lg bg-[#161618] hover:bg-[#222226] border border-white/10 font-mono-code text-lg font-bold text-white transition active:scale-95 disabled:opacity-40 cursor-pointer"
                >
                  {d}
                </button>
              ))}
              <button
                type="button"
                disabled={loading || won || lost}
                onClick={() => {
                  sound.playClick();
                  setInputVal((p) => p.slice(0, -1));
                }}
                aria-label="Backspace"
                className="py-3 rounded-lg bg-[#161618] hover:bg-[#222226] border border-white/10 flex items-center justify-center text-[#e5b869] disabled:opacity-40 cursor-pointer"
              >
                <Delete className="w-5 h-5" />
              </button>
              <button
                type="button"
                disabled={loading || won || lost}
                onClick={() => handleKeypadDigit('0')}
                className="py-3 rounded-lg bg-[#161618] hover:bg-[#222226] border border-white/10 font-mono-code text-lg font-bold text-white disabled:opacity-40 cursor-pointer"
              >
                0
              </button>
              <button
                type="button"
                disabled={loading || won || lost}
                onClick={() => {
                  sound.playClick();
                  setInputVal('');
                  setErrorMsg('');
                }}
                className="py-3 rounded-lg bg-[#161618] hover:bg-[#222226] border border-white/10 text-xs font-bold text-neutral-300 disabled:opacity-40 cursor-pointer"
              >
                CLR
              </button>
            </div>

            {!won && !lost && (
              <button
                type="submit"
                disabled={loading || submitting || !inputVal.trim()}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#c89d54] via-[#e5b869] to-[#b5873d] hover:brightness-110 text-[#0b0a09] font-museum font-extrabold text-sm tracking-[0.12em] disabled:opacity-40 transition cursor-pointer"
              >
                {submitting ? 'VERIFYING...' : 'SUBMIT CODE'}
              </button>
            )}
          </form>

          {(won || lost) && (
            <div className="pt-4 mt-4 border-t border-white/10 flex flex-col gap-2.5 animate-fade-up">
              {won ? (
                <button
                  type="button"
                  onClick={() => {
                    sound.playSuccess();
                    onLevelCleared();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-museum font-extrabold text-sm tracking-wider transition cursor-pointer"
                >
                  <ShieldCheck className="w-5 h-5" />
                  <span>ENTER MUSEUM & LEARN PYTHON</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    startGate();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-red-700 hover:bg-red-600 text-white font-museum font-extrabold text-sm tracking-wider transition cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>RETRY SECURITY GATE</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
