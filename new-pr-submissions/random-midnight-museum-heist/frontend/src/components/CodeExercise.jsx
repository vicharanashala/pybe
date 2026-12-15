import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Lightbulb,
  Play,
  RotateCcw,
  Terminal,
  AlertTriangle,
  Cpu,
} from 'lucide-react';
import { api } from '../utils/api';
import { sound } from '../utils/sound';
import { CodeHighlighter } from './CodeHighlighter';

export function CodeExercise({ level, exercise, completed, onComplete }) {
  const [code, setCode] = useState(exercise.starterCode);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setCode(exercise.starterCode);
    setResult(null);
    setShowHint(false);
    setShowSolution(false);
    setErrorMsg('');
  }, [level, exercise.starterCode]);

  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const { selectionStart, selectionEnd } = e.target;
      const updated = code.slice(0, selectionStart) + '    ' + code.slice(selectionEnd);
      setCode(updated);
      requestAnimationFrame(() => {
        e.target.selectionStart = e.target.selectionEnd = selectionStart + 4;
      });
    }
  };

  const handleRun = async (checkMode = true) => {
    setRunning(true);
    setErrorMsg('');
    try {
      const res = await api.executePython(code, checkMode ? level : null, checkMode);
      setResult(res);
      if (checkMode) {
        if (res.passed) {
          sound.playSuccess();
          onComplete(level);
        } else {
          sound.playError();
        }
      } else {
        sound.playClick();
      }
    } catch (err) {
      sound.playError();
      setErrorMsg(err.message || 'Could not reach Python execution server.');
    } finally {
      setRunning(false);
    }
  };

  const handleReset = () => {
    sound.playClick();
    setCode(exercise.starterCode);
    setResult(null);
    setErrorMsg('');
  };

  return (
    <div className="museum-terminal rounded-2xl p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-black/60 border border-white/15 text-[#e5b869]">
            <Terminal className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-base sm:text-lg font-museum font-bold text-white flex items-center gap-2 m-0">
              Restricted Security Computer — Coding Exercise
              {completed && (
                <span className="inline-flex items-center gap-1 text-xs font-sans font-semibold px-2.5 py-0.5 rounded-full bg-emerald-950/75 text-emerald-300 border border-emerald-500/50">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                </span>
              )}
            </h4>
            <p className="text-xs text-neutral-400 flex items-center gap-1.5 m-0 mt-0.5">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              Executes in PyBe’s shared Python 3 browser worker (Pyodide)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setShowHint((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-[#1a1610] hover:bg-[#241e15] text-[#e5b869] border border-[#c89d54]/35 transition cursor-pointer"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            {showHint ? 'Hide Hint' : 'Hint'}
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setShowSolution((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-[#0d1c22] hover:bg-[#132932] text-cyan-200 border border-cyan-400/35 transition cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            {showSolution ? 'Hide Solution' : 'Solution'}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-white/10 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      <p className="text-sm sm:text-base text-neutral-200 mb-4 leading-relaxed bg-black/50 p-3.5 rounded-xl border border-white/10">
        {exercise.prompt}
      </p>

      {showHint && (
        <div className="mb-4 p-3.5 rounded-xl bg-cyan-950/40 border border-cyan-400/35 text-cyan-100 text-sm animate-fade-up">
          <strong className="text-cyan-300">NOVA Hint:</strong> {exercise.hint}
        </div>
      )}

      {showSolution && (
        <div className="mb-4 p-4 rounded-xl bg-[#0a1418] border border-cyan-400/30 animate-fade-up space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono-code uppercase tracking-wider text-cyan-300">
              Reference Solution
            </span>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setCode(exercise.solutionCode);
              }}
              className="text-xs px-2.5 py-1 rounded bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-100 border border-cyan-400/35 transition cursor-pointer"
            >
              Load into Terminal
            </button>
          </div>
          <CodeHighlighter code={exercise.solutionCode} compact />
          <p className="text-xs sm:text-sm text-cyan-100/90 m-0">{exercise.solutionExplanation}</p>
        </div>
      )}

      {/* Editable Python Editor */}
      <div className="rounded-xl overflow-hidden border border-white/15 bg-[#060607] mb-4">
        <div className="flex items-center justify-between px-3.5 py-2 bg-[#111113] border-b border-white/10 text-xs text-neutral-400">
          <span className="font-mono-code text-[#e5b869]">agent_exercise_level_{level}.py</span>
          <span>Tab = 4 spaces</span>
        </div>
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          rows={7}
          aria-label={`Python code editor for Level ${level}`}
          className="w-full p-4 bg-[#060607] text-neutral-100 font-mono-code text-xs sm:text-sm leading-6 focus:outline-none focus:ring-2 focus:ring-cyan-400/40 resize-y"
        />
      </div>

      {/* Run & Submit Controls */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <button
          type="button"
          disabled={running}
          onClick={() => handleRun(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#c89d54] to-[#e5b869] hover:brightness-110 text-[#0b0a09] font-museum font-extrabold text-sm disabled:opacity-50 transition cursor-pointer"
        >
          <Play className="w-4 h-4 fill-current" />
          {running ? 'Running Python...' : 'Run & Check Answer'}
        </button>

        <button
          type="button"
          disabled={running}
          onClick={() => handleRun(false)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-200 font-medium text-sm border border-white/15 disabled:opacity-50 transition cursor-pointer"
        >
          Run Code Only
        </button>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-500/60 text-red-100 text-sm flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {result && (
        <div className="space-y-3 animate-fade-up">
          <div className="rounded-xl border border-white/10 bg-black/75 p-3.5">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-neutral-400 mb-2">
              <span>Python Terminal Output</span>
              <span className="text-cyan-400">
                {result.realPython ? 'Real Python Execution' : 'Checked'}
              </span>
            </div>
            {result.stderr ? (
              <pre className="font-mono-code text-xs sm:text-sm text-red-400 whitespace-pre-wrap m-0">
                {result.stderr}
              </pre>
            ) : (
              <pre className="font-mono-code text-xs sm:text-sm text-emerald-300 whitespace-pre-wrap m-0">
                {result.stdout ? result.stdout : '(No output printed — remember to use print(...))'}
              </pre>
            )}
          </div>

          {result.feedback && (
            <div
              className={`p-3.5 rounded-xl border text-sm flex items-start gap-2.5 ${
                result.passed
                  ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-100'
                  : 'bg-red-950/60 border-red-500/60 text-red-100'
              }`}
            >
              {result.passed ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="font-semibold m-0">
                  {result.passed ? 'Exercise Passed!' : 'Keep Refining'}
                </p>
                <p className="m-0 mt-0.5 opacity-90">{result.feedback}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
