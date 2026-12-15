import React from 'react';
import { Award, BookOpen, CheckCircle2, Code2, RotateCcw, ShieldCheck, Trophy } from 'lucide-react';
import { INTRO_FUNCTIONS } from '../data/lessons';
import { CodeHighlighter } from '../components/CodeHighlighter';
import { CharacterAvatar, NovaPanel } from '../components/Characters';
import { HeartOfTimeDiamond } from '../components/MuseumVisuals';
import { sound } from '../utils/sound';

export function CompletionScreen({
  completedLevels,
  completedExercises,
  introQuizScore,
  introQuizTotal,
  levelQuizCorrectCount,
  onReplay,
  onOpenReview,
}) {
  const levelsCount = completedLevels.length;
  const exercisesCount = completedExercises.length;
  const overallPercent = Math.round(((levelsCount + exercisesCount) / 10) * 100);

  let achievement = 'Shadow Operative';
  if (levelsCount === 5 && exercisesCount === 5 && (introQuizScore ?? 0) >= 4) {
    achievement = 'Grandmaster Python Phantom-Breaker';
  } else if (levelsCount === 5 && exercisesCount >= 3) {
    achievement = 'Elite Midnight Agent';
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-8 animate-fade-up relative z-10">
      {/* Cinematic Victory Showcase */}
      <div className="game-hud-panel rounded-3xl p-7 sm:p-10 text-center border border-emerald-500/40 relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(16,185,129,0.12),transparent_60%)]" />

        <div className="relative z-10 space-y-5">
          <div className="flex flex-wrap items-center justify-center gap-5">
            <CharacterAvatar character="alex" size="md" />
            <HeartOfTimeDiamond size="md" inCase label="Recovered Asset" />
            <CharacterAvatar character="nova" size="md" />
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-emerald-950/75 border border-emerald-500/50 text-emerald-300 text-xs font-museum uppercase tracking-[0.2em]">
            <Trophy className="w-4 h-4" />
            The Phantom Defeated • Midnight Museum Cleared
          </div>

          <h1 className="font-museum text-3xl sm:text-5xl font-black text-white m-0 tracking-wide">
            MISSION ACCOMPLISHED!
          </h1>

          <p className="font-museum text-base sm:text-xl font-bold text-[#e5b869] tracking-wider m-0">
            THE HEART OF TIME HAS BEEN RECOVERED.
          </p>

          <p className="text-sm sm:text-base text-neutral-200 max-w-2xl mx-auto leading-relaxed m-0">
            All 5 security levels cleared, The Phantom’s Memory Challenge (2 Rounds) defeated with 2/2 rounds completed, and all five Python{' '}
            <code className="font-mono-code text-cyan-300 bg-black/50 px-1.5 py-0.5 rounded">random</code> functions mastered!
          </p>
        </div>
      </div>

      <NovaPanel
        message="Outstanding work, Agent Alex! The Heart of Time is safely back under museum protection, and The Phantom’s randomized security grid has been completely decoded. Review your mission stats and Python mastery below!"
        tone="success"
      />

      {/* Final Progress Report */}
      <section className="game-hud-panel rounded-2xl p-6 space-y-4">
        <h2 className="font-museum text-xl font-bold text-white m-0 flex items-center gap-2">
          <Award className="w-5 h-5 text-[#e5b869]" />
          Final Mission & Learning Report
        </h2>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="rounded-xl bg-black/50 border border-white/10 p-4">
            <div className="text-xs text-neutral-400 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Levels Completed
            </div>
            <div className="font-museum text-2xl font-bold text-white mt-1">
              {levelsCount} / 5
            </div>
          </div>

          <div className="rounded-xl bg-black/50 border border-white/10 p-4">
            <div className="text-xs text-neutral-400 flex items-center gap-1.5">
              <Code2 className="w-4 h-4 text-cyan-300" />
              Coding Exercises
            </div>
            <div className="font-museum text-2xl font-bold text-white mt-1">
              {exercisesCount} / 5
            </div>
          </div>

          <div className="rounded-xl bg-black/50 border border-white/10 p-4">
            <div className="text-xs text-neutral-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Memory Challenge: 2 Rounds
            </div>
            <div className="font-museum text-2xl font-bold text-emerald-300 mt-1">
              {levelsCount >= 5 ? '2/2' : '0/2'}
            </div>
            <div className="text-xs text-emerald-200/85 mt-0.5">
              {levelsCount >= 5 ? 'Rounds Completed: 2/2' : 'Rounds Completed: 0/2'}
            </div>
          </div>

          <div className="rounded-xl bg-black/50 border border-white/10 p-4">
            <div className="text-xs text-neutral-400">Overall Progress</div>
            <div className="font-museum text-2xl font-bold text-[#e5b869] mt-1">
              {overallPercent}%
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-black/55 border border-[#c89d54]/35 p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs uppercase tracking-wider text-[#c89d54] font-semibold">
              Final Agent Rank
            </div>
            <div className="text-lg font-museum font-bold text-white">{achievement}</div>
          </div>
          <div className="text-xs text-neutral-300">
            Intro Quiz: <strong className="text-white">{introQuizScore !== null ? `${introQuizScore}/${introQuizTotal}` : `0/${introQuizTotal}`}</strong>
            {' • '}Debrief quiz correct: <strong className="text-white">{levelQuizCorrectCount}</strong>
          </div>
        </div>
      </section>

      {/* Final Learning Summary — All 5 Functions */}
      <section className="space-y-4">
        <div>
          <h2 className="font-museum text-xl sm:text-2xl font-bold text-white m-0">
            Final Python Learning Summary
          </h2>
          <p className="text-sm text-neutral-300 mt-1 mb-0">
            Every function from Python’s <code className="font-mono-code text-cyan-300">random</code> module mastered during the heist:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {INTRO_FUNCTIONS.map((fn, idx) => (
            <div
              key={fn.shortName}
              className="museum-terminal rounded-2xl p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-code font-bold text-[#e5b869] text-base">
                  {idx + 1}. {fn.name}
                </span>
                <span className="text-[11px] font-mono-code px-2 py-0.5 rounded bg-black/60 text-neutral-300 border border-white/10">
                  {fn.syntax}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-neutral-300 m-0 leading-relaxed">
                {fn.explanation}
              </p>
              <CodeHighlighter code={fn.example} compact />
            </div>
          ))}
        </div>
      </section>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onOpenReview();
          }}
          className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#121619] hover:bg-[#1a2126] border border-cyan-400/35 text-cyan-200 font-museum font-bold text-sm tracking-wider transition cursor-pointer"
        >
          <BookOpen className="w-5 h-5" />
          <span>REVIEW PYTHON CONCEPTS</span>
        </button>

        <button
          type="button"
          onClick={() => {
            sound.playUnlock();
            onReplay();
          }}
          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#c89d54] via-[#e5b869] to-[#b5873d] hover:brightness-110 text-[#0b0a09] font-museum font-extrabold text-sm tracking-wider shadow-xl transition cursor-pointer"
        >
          <RotateCcw className="w-5 h-5" />
          <span>PLAY AGAIN</span>
        </button>
      </div>
    </div>
  );
}
