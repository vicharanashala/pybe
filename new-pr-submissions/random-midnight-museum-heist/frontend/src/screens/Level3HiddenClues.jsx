import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  GripVertical,
  KeyRound,
  RotateCcw,
  ScrollText,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { api } from '../utils/api';
import { sound } from '../utils/sound';
import { NovaPanel } from '../components/Characters';
import { RoomPlaque } from '../components/MuseumVisuals';

export function Level3HiddenClues({ onLevelCleared }) {
  const [clues, setClues] = useState([]);
  const [dragIndex, setDragIndex] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [won, setWon] = useState(false);
  const [loading, setLoading] = useState(true);
  const [initError, setInitError] = useState('');
  const [checking, setChecking] = useState(false);

  const loadClues = async () => {
    setLoading(true);
    setInitError('');
    setFeedback('');
    setWon(false);
    try {
      const data = await api.level3Start();
      setClues(data.clues || []);
    } catch (err) {
      setInitError(err.message || 'Could not initialize clue shuffle in Python runtime.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClues();
  }, []);

  const moveClue = (fromIdx, toIdx) => {
    if (won || toIdx < 0 || toIdx >= clues.length || fromIdx === toIdx) return;
    sound.playClick();
    const copy = [...clues];
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    setClues(copy);
    setFeedback('');
  };

  const handleDrop = (targetIdx) => {
    if (dragIndex === null || won) return;
    moveClue(dragIndex, targetIdx);
    setDragIndex(null);
  };

  const handleVerify = async () => {
    if (won || checking) return;
    setChecking(true);
    try {
      const res = await api.level3Check(clues);
      setFeedback(res.message);
      if (res.correct) {
        sound.playKeyReveal();
        setWon(true);
      } else {
        sound.playError();
      }
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6 animate-fade-up relative z-10">
      <RoomPlaque
        wing="Wing III • Ancient Art Gallery"
        title="Level 3: The Hidden Clues"
        objective="Restore the Physical Evidence Sequence"
      />

      <NovaPanel
        message={
          won
            ? 'Brilliant deduction, Alex! The painting slides aside—you found the golden vault key!'
            : 'We entered The Phantom’s secret room, but his three clues were scrambled using Python’s `random.shuffle()`. Drag and drop (or use the arrows) to put them in logical order from Step 1 to Step 3.'
        }
        hint="Think chronologically: First you have to locate the painting, then inspect behind it, and finally discover what is hidden there."
        tone={won ? 'success' : feedback ? 'warning' : 'info'}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Dark Physical Evidence Dossier Plates */}
        <div className="lg:col-span-7 game-hud-panel rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-museum uppercase tracking-[0.18em] text-[#e5b869]">
              <ScrollText className="w-4 h-4" />
              Evidence Photographs & Notes
            </div>
            {!won && (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  loadClues();
                }}
                className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-[#e5b869] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Re-shuffle
              </button>
            )}
          </div>

          {loading ? (
            <div className="py-12 text-center text-neutral-400 text-sm">Shuffling gallery evidence via Python runtime...</div>
          ) : initError ? (
            <div className="rounded-xl bg-red-950/60 border border-red-500/60 p-5 text-center space-y-3">
              <p className="text-sm text-red-100 m-0">{initError}</p>
              <button
                type="button"
                onClick={loadClues}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-700 hover:bg-red-600 text-white font-museum font-bold text-xs tracking-wider cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                RETRY PYTHON RUNTIME
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {clues.map((clue, idx) => (
                <div
                  key={clue}
                  draggable={!won}
                  onDragStart={() => setDragIndex(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleDrop(idx)}
                  className={`rounded-xl p-4 flex items-center justify-between gap-3 transition-all select-none evidence-plate ${
                    won
                      ? 'border-emerald-500/80 bg-emerald-950/35'
                      : dragIndex === idx
                      ? 'scale-[1.02] border-[#e5b869]'
                      : 'hover:-translate-y-0.5 hover:border-[#c89d54]/65 cursor-grab active:cursor-grabbing'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <GripVertical className="w-5 h-5 text-neutral-500 shrink-0" />
                    <span
                      className={`w-8 h-8 rounded-lg border flex items-center justify-center font-mono-code font-bold text-sm shrink-0 ${
                        won
                          ? 'bg-emerald-950 border-emerald-400 text-emerald-300'
                          : 'bg-black/60 border-[#c89d54]/45 text-[#e5b869]'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div>
                      <div className="text-[10px] font-mono-code uppercase tracking-wider text-neutral-400">
                        Exhibit Clue #{idx + 1}
                      </div>
                      <div className="text-sm sm:text-base font-editorial font-semibold text-[#f5f0e6]">
                        {clue}
                      </div>
                    </div>
                  </div>

                  {!won && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveClue(idx, idx - 1)}
                        aria-label={`Move "${clue}" up`}
                        className="p-2 rounded-lg bg-black/55 hover:bg-neutral-800 border border-white/10 disabled:opacity-30 text-neutral-200 cursor-pointer"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === clues.length - 1}
                        onClick={() => moveClue(idx, idx + 1)}
                        aria-label={`Move "${clue}" down`}
                        className="p-2 rounded-lg bg-black/55 hover:bg-neutral-800 border border-white/10 disabled:opacity-30 text-neutral-200 cursor-pointer"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {feedback && (
            <div
              className={`p-3.5 rounded-xl border text-sm animate-fade-up ${
                won
                  ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-100'
                  : 'bg-red-950/60 border-red-500/60 text-red-100'
              }`}
            >
              {feedback}
            </div>
          )}

          {!won ? (
            <button
              type="button"
              disabled={loading || checking}
              onClick={handleVerify}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#c89d54] via-[#e5b869] to-[#b5873d] hover:brightness-110 text-[#0b0a09] font-museum font-extrabold text-sm tracking-[0.12em] transition cursor-pointer"
            >
              {checking ? 'CHECKING SEQUENCE...' : 'VERIFY CLUE ORDER'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                sound.playUnlock();
                onLevelCleared();
              }}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-museum font-extrabold text-sm tracking-wider transition cursor-pointer"
            >
              <ShieldCheck className="w-5 h-5" />
              <span>TAKE KEY & LEARN PYTHON</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Secret Painting Compartment */}
        <div className="lg:col-span-5 game-hud-panel rounded-2xl p-6 flex flex-col items-center justify-center text-center relative overflow-hidden min-h-[290px]">
          {won ? (
            <div className="relative z-10 space-y-4 animate-fade-up">
              <div className="w-24 h-24 mx-auto rounded-2xl bg-emerald-950/65 border-2 border-emerald-400 flex items-center justify-center shadow-[0_0_35px_rgba(34,197,94,0.35)] animate-float">
                <KeyRound className="w-12 h-12 text-[#e5b869]" />
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-museum uppercase tracking-[0.2em] text-emerald-300">
                <Sparkles className="w-4 h-4" />
                Vault Key Discovered!
              </div>
              <p className="text-sm text-neutral-300 max-w-xs mx-auto m-0">
                The gilded portrait hinges open behind the velvet rope, revealing the master key to the Diamond Vault.
              </p>
            </div>
          ) : (
            <div className="relative z-10 space-y-4">
              <div className="w-44 h-52 mx-auto rounded-md border-[5px] border-[#8b6b35] bg-[#141210] p-3 flex flex-col items-center justify-center shadow-2xl">
                <div className="w-full h-full border border-[#c89d54]/35 bg-[#0c0b0a] flex flex-col items-center justify-center gap-2 p-2">
                  <div className="w-12 h-14 rounded-t-full border border-[#c89d54]/30 bg-white/[0.03]" />
                  <span className="font-museum text-[11px] uppercase tracking-[0.16em] text-[#c89d54]">
                    Framed Portrait
                  </span>
                  <span className="text-[10px] text-neutral-500 font-mono-code">[LOCKED]</span>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-neutral-300 max-w-xs mx-auto m-0">
                Arrange the three physical evidence clues in logical order to open the hidden compartment behind this painting.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
