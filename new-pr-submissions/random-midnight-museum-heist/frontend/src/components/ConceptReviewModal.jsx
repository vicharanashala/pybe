import React from 'react';
import { BookOpen, Lock, CheckCircle2, X } from 'lucide-react';
import { LEVEL_LESSONS } from '../data/lessons';
import { CodeHighlighter } from './CodeHighlighter';
import { sound } from '../utils/sound';

export function ConceptReviewModal({ isOpen, onClose, unlockedLevels }) {
  if (!isOpen) return null;

  const levels = [1, 2, 3, 4, 5];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-up">
      <div className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-2xl border border-white/15 bg-[#0c0c0e] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-[#121215]">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-cyan-300" />
            <div>
              <h3 className="text-base sm:text-lg font-museum font-bold text-white m-0">
                NOVA’s Research Notes — Python random Module
              </h3>
              <p className="text-xs text-neutral-400 m-0">
                Completed museum rooms unlock Python research sheets here.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            aria-label="Close concept review"
            className="p-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {levels.map((num) => {
            const lesson = LEVEL_LESSONS[num];
            const unlocked = unlockedLevels.includes(num);
            return (
              <div
                key={num}
                className={`rounded-xl border p-4 transition ${
                  unlocked
                    ? 'border-white/15 bg-[#141417]'
                    : 'border-white/5 bg-[#0e0e10] opacity-70'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono-code px-2.5 py-0.5 rounded bg-black/60 text-[#e5b869] border border-[#c89d54]/35">
                      Level {num}: {lesson.title}
                    </span>
                    <span className="font-mono-code font-bold text-white text-sm sm:text-base">
                      {lesson.conceptName}
                    </span>
                  </div>
                  {unlocked ? (
                    <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Unlocked
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-neutral-500">
                      <Lock className="w-3.5 h-3.5" /> Complete Level {num} to unlock
                    </span>
                  )}
                </div>

                {unlocked ? (
                  <div className="space-y-3">
                    <p className="text-sm text-neutral-300 m-0">{lesson.simpleExplanation}</p>
                    <div className="text-xs font-mono-code text-cyan-200 bg-black/60 border border-cyan-400/25 px-3 py-1.5 rounded-lg inline-block">
                      Syntax: {lesson.syntax}
                    </div>
                    <CodeHighlighter code={lesson.codeExample} compact />
                  </div>
                ) : (
                  <p className="text-xs text-neutral-500 m-0">
                    Classified file. Complete Level {num} ({lesson.title}) to unlock this Python research note.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
