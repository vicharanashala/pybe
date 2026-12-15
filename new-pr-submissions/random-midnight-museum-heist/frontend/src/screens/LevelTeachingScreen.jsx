import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Code2,
  Cpu,
  HelpCircle,
  Layers,
  Sparkles,
  Terminal,
  XCircle,
} from 'lucide-react';
import { LEVEL_LESSONS } from '../data/lessons';
import { CodeHighlighter } from '../components/CodeHighlighter';
import { CodeExercise } from '../components/CodeExercise';
import { NovaPanel } from '../components/Characters';
import { RoomPlaque } from '../components/MuseumVisuals';
import { sound } from '../utils/sound';

export function LevelTeachingScreen({
  level,
  exerciseCompleted,
  onExerciseComplete,
  onQuizAnswered,
  onContinue,
}) {
  const lesson = LEVEL_LESSONS[level];
  const [activeLine, setActiveLine] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});

  useEffect(() => {
    setActiveLine(null);
    setQuizAnswers({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [level]);

  const handlePickQuiz = (qId, optIdx, correctIdx) => {
    if (quizAnswers[qId] !== undefined) return;
    const isCorrect = optIdx === correctIdx;
    if (isCorrect) {
      sound.playSuccess();
    } else {
      sound.playError();
    }
    setQuizAnswers((prev) => ({ ...prev, [qId]: optIdx }));
    onQuizAnswered(level, qId, isCorrect);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-7 animate-fade-up relative z-10">
      <RoomPlaque
        wing={`Curator’s Chamber • Level ${level} Debrief`}
        title={
          <>
            Python Concept:{' '}
            <span className="text-[#e5b869] font-mono-code">{lesson.fnName}</span>
          </>
        }
        objective={`Level ${level} Cleared — Research Notes Unlocked`}
        badgeTone="green"
      />

      <NovaPanel
        message={`Mission debrief time, Agent Alex! Now that you experienced Level ${level} (${lesson.title}), let’s study the exact Python code behind it and practice in the live Python terminal.`}
      />

      {/* Investigation Workstation: Story Context + Concept & Syntax */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="game-hud-panel rounded-2xl p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2 text-[#e5b869] font-museum font-bold text-sm uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            1. What Just Happened?
          </div>
          <p className="text-sm sm:text-base text-neutral-200 leading-relaxed m-0">
            {lesson.whatHappened}
          </p>
        </div>

        <div className="game-hud-panel rounded-2xl p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2 text-cyan-300 font-museum font-bold text-sm uppercase tracking-wider">
            <Cpu className="w-4 h-4" />
            2 & 3. Python Concept Used
          </div>
          <div className="font-mono-code text-lg font-bold text-white">{lesson.conceptName}</div>
          <p className="text-sm text-neutral-300 leading-relaxed m-0">{lesson.simpleExplanation}</p>
          <div className="pt-1">
            <span className="text-xs uppercase tracking-wider text-neutral-400 block mb-1">
              4. Syntax
            </span>
            <code className="inline-block font-mono-code text-sm px-3 py-1.5 rounded-lg bg-black/65 border border-[#c89d54]/40 text-[#e5b869]">
              {lesson.syntax}
            </code>
          </div>
        </div>
      </div>

      {/* 5, 6, 7: Museum Security Terminal Code & Line-by-Line Notes */}
      <section className="museum-terminal rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-museum text-lg font-bold text-white m-0 flex items-center gap-2">
            <Code2 className="w-5 h-5 text-[#e5b869]" />
            5 & 6. Code Example & Line-by-Line Walkthrough
          </h3>
          <span className="text-xs text-neutral-400">Click any line to highlight its role</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-6 space-y-3">
            <CodeHighlighter
              code={lesson.codeExample}
              activeLine={activeLine}
              onSelectLine={(ln) => {
                sound.playClick();
                setActiveLine(ln);
              }}
            />

            <div className="rounded-xl bg-black/75 border border-white/10 p-3.5">
              <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-neutral-400 mb-1">
                <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                7. Expected Output (Varies Each Run)
              </div>
              <pre className="font-mono-code text-xs sm:text-sm text-emerald-300 whitespace-pre-wrap m-0">
                {lesson.expectedOutput}
              </pre>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-2.5">
            {lesson.lineByLine.map((item) => {
              const isSelected = activeLine === item.line;
              return (
                <button
                  key={item.line}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setActiveLine(item.line);
                  }}
                  className={`w-full text-left rounded-xl border p-3.5 transition cursor-pointer ${
                    isSelected
                      ? 'bg-cyan-950/45 border-cyan-400 text-white'
                      : 'bg-black/45 border-white/10 hover:border-[#c89d54]/50 text-neutral-300'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[11px] font-mono-code px-2 py-0.5 rounded bg-black/60 text-[#e5b869] border border-white/10">
                      Line {item.line}
                    </span>
                    <code className="font-mono-code text-xs text-cyan-200 truncate">
                      {item.code}
                    </code>
                  </div>
                  <p className="text-xs sm:text-sm m-0 opacity-90 leading-relaxed">
                    {item.explanation}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Supporting Concepts */}
      <section className="game-hud-panel rounded-2xl p-5 sm:p-6 space-y-4">
        <h3 className="font-museum text-lg font-bold text-white m-0 flex items-center gap-2">
          <Layers className="w-5 h-5 text-[#e5b869]" />
          8. Supporting Python Concepts
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {lesson.supportingConcepts.map((sc) => (
            <div
              key={sc.title}
              className="rounded-xl bg-black/45 border border-white/10 p-4 space-y-1.5"
            >
              <div className="text-sm font-museum font-bold text-[#e5b869]">{sc.title}</div>
              <p className="text-xs sm:text-sm text-neutral-300 m-0 leading-relaxed">
                {sc.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 9. Try It Yourself — Coding Exercise */}
      <CodeExercise
        level={level}
        exercise={lesson.exercise}
        completed={exerciseCompleted}
        onComplete={onExerciseComplete}
      />

      {/* 10. Check Your Understanding — Dark Museum Security Clearance Quiz (Green/Red Feedback) */}
      <section className="museum-terminal rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <h3 className="font-museum text-lg font-bold text-white m-0 flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[#e5b869]" />
            10. Check Your Understanding
          </h3>
          <span className="text-xs font-mono-code text-neutral-400">
            Security Clearance Check
          </span>
        </div>
        <div className="space-y-4">
          {lesson.quiz.map((q, idx) => {
            const picked = quizAnswers[q.id];
            const hasPicked = picked !== undefined;
            const isCorrect = picked === q.correctIndex;

            return (
              <div
                key={q.id}
                className="rounded-xl bg-[#0e0e10]/95 border border-white/10 p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono-code uppercase tracking-widest text-[#c89d54]">
                    Verification Check 0{idx + 1}
                  </span>
                  {hasPicked && (
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded border ${
                        isCorrect
                          ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300'
                          : 'bg-red-950/70 border-red-500/60 text-red-300'
                      }`}
                    >
                      {isCorrect ? 'Verified' : 'Incorrect'}
                    </span>
                  )}
                </div>

                <div className="text-sm sm:text-base font-medium text-white">
                  Q{idx + 1}. {q.question}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, optIdx) => {
                    const selected = picked === optIdx;
                    const rightOpt = optIdx === q.correctIndex;
                    let cls =
                      'bg-[#17171a] border-white/12 text-neutral-200 hover:border-[#c89d54]/60 hover:bg-[#1f1e1c]';
                    if (hasPicked) {
                      if (rightOpt) {
                        cls = 'bg-emerald-950/65 border-emerald-500 text-emerald-100 shadow-[0_0_14px_rgba(34,197,94,0.18)]';
                      } else if (selected) {
                        cls = 'bg-red-950/65 border-red-500 text-red-100 shadow-[0_0_14px_rgba(239,68,68,0.18)]';
                      } else {
                        cls = 'bg-[#111113]/60 border-white/5 text-neutral-500';
                      }
                    }
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={hasPicked}
                        onClick={() => handlePickQuiz(q.id, optIdx, q.correctIndex)}
                        className={`text-left px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm flex items-center justify-between gap-2 transition ${cls} ${
                          hasPicked ? 'cursor-default' : 'cursor-pointer'
                        }`}
                      >
                        <span>{opt}</span>
                        {hasPicked && rightOpt && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        )}
                        {hasPicked && selected && !rightOpt && (
                          <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
                {hasPicked && (
                  <div
                    className={`p-3 rounded-lg text-xs sm:text-sm border animate-fade-up ${
                      isCorrect
                        ? 'bg-emerald-950/55 border-emerald-500/55 text-emerald-100'
                        : 'bg-red-950/55 border-red-500/55 text-red-100'
                    }`}
                  >
                    <strong>{isCorrect ? 'Correct! ' : 'Heads up: '}</strong>
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 11. Continue Button */}
      <div className="flex flex-wrap items-center justify-between gap-4 game-hud-panel rounded-2xl p-5">
        <div className="flex items-center gap-3">
          <BookOpenCheck className="w-6 h-6 text-[#e5b869] shrink-0" />
          <div className="text-xs sm:text-sm text-neutral-300">
            {exerciseCompleted
              ? 'Coding exercise verified! Ready for your next museum objective.'
              : 'Tip: Try passing the coding exercise above before advancing (you can also revisit anytime in NOVA Notes).'}
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            sound.playUnlock();
            onContinue();
          }}
          className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#c89d54] via-[#e5b869] to-[#b5873d] hover:brightness-110 text-[#0b0a09] font-museum font-extrabold text-sm tracking-wider shadow-lg transition cursor-pointer"
        >
          <span>{level < 5 ? `CONTINUE TO LEVEL ${level + 1}` : 'VIEW MISSION COMPLETION'}</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
