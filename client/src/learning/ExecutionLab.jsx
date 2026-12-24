import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  comparePrediction,
  diffTraceStep,
  findFirstDivergence,
} from "../../../library/learning/trace-diff.mjs";
import {
  readEvidence,
  recordFadingEvidence,
  recordPredictionEvidence,
  recordTraceEvidence,
} from "../../../shared/learning-evidence.mjs";

const FADING_MODES = [
  { id: "worked", label: "1. Worked" },
  { id: "completion", label: "2. Completion" },
  { id: "independent", label: "3. Independent" },
];

const EVIDENCE_MODE_MAP = {
  worked: "worked",
  completion: "faded",
  independent: "blank",
};

const EXCEPTION_OPTIONS = [
  "",
  "none",
  "ZeroDivisionError",
  "ValueError",
  "TypeError",
  "IndexError",
  "KeyError",
  "NameError",
  "RuntimeError",
];

function defaultStorage() {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
}

function hasAnyPrediction(form) {
  return Boolean(
    form.stdout.trim() ||
      (form.varName.trim() && form.varValue.trim()) ||
      (form.aliasA.trim() && form.aliasB.trim() && form.aliasMode !== "skip") ||
      form.exceptionType !== "" ||
      form.customException.trim(),
  );
}

function buildPredictionPayload(form) {
  const payload = {};
  if (form.stdout.trim() !== "") {
    payload.output = form.stdout;
  }
  if (form.varName.trim() && form.varValue.trim()) {
    payload.variables = { [form.varName.trim()]: form.varValue.trim() };
  }
  if (form.aliasA.trim() && form.aliasB.trim() && form.aliasMode !== "skip") {
    payload.aliasPairs = [
      {
        a: form.aliasA.trim(),
        b: form.aliasB.trim(),
        sameObject: form.aliasMode === "same",
      },
    ];
  }
  const chosenExc =
    form.exceptionType === "custom"
      ? form.customException.trim()
      : form.exceptionType;
  if (chosenExc !== "") {
    payload.exceptionType = chosenExc === "none" ? null : chosenExc;
  }
  return payload;
}

function buildFallbackCompletionCode(sourceCode) {
  const lines = String(sourceCode ?? "").split("\n");
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i];
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const indent = line.match(/^\s*/)?.[0] || "";
    if (trimmed.includes("=") && !trimmed.includes("==")) {
      const lhs = trimmed.split("=")[0].trim();
      lines[i] = `${indent}${lhs} = # TODO: fill in the value`;
      return lines.join("\n");
    }
    if (trimmed.startsWith("print(")) {
      lines[i] = `${indent}# TODO: print the expected value`;
      return lines.join("\n");
    }
    if (trimmed.startsWith("return ")) {
      lines[i] = `${indent}return # TODO: fill in the return expression`;
      return lines.join("\n");
    }
  }
  return `${String(sourceCode ?? "").trimEnd()}\n# TODO: complete the final step`;
}

function collectReachableHeapIds(refs, heap, seedNames) {
  const visited = new Set();
  const queue = [];
  for (const name of seedNames) {
    const id = refs?.[name];
    if (id && heap?.[id] && !visited.has(id)) {
      visited.add(id);
      queue.push(id);
    }
  }
  while (queue.length > 0) {
    const id = queue.shift();
    const childRefs = heap?.[id]?.refs;
    if (!childRefs) continue;
    for (const childId of Object.values(childRefs)) {
      if (childId && heap?.[childId] && !visited.has(childId)) {
        visited.add(childId);
        queue.push(childId);
      }
    }
  }
  return visited;
}

function buildIncomingIndex(refs, heap) {
  const incoming = new Map();
  const add = (targetId, source) => {
    if (!targetId || !heap?.[targetId]) return;
    if (!incoming.has(targetId)) {
      incoming.set(targetId, { vars: [], children: [] });
    }
    const bucket = incoming.get(targetId);
    if (source.kind === "var") bucket.vars.push(source.label);
    else bucket.children.push(source.label);
  };
  for (const [name, id] of Object.entries(refs || {})) {
    add(id, { kind: "var", label: name });
  }
  for (const [parentId, entry] of Object.entries(heap || {})) {
    for (const [slot, childId] of Object.entries(entry?.refs || {})) {
      add(childId, { kind: "child", label: `#${parentId}[${slot}]` });
    }
  }
  return incoming;
}

function findLatestFrameVariables(trace, upToIndex, funcName) {
  for (let i = upToIndex - 1; i >= 0; i--) {
    if (trace[i]?.func === funcName) {
      return trace[i].variables || {};
    }
  }
  return null;
}

function defaultPredictionForm() {
  return {
    stdout: "",
    varName: "",
    varValue: "",
    aliasA: "",
    aliasB: "",
    aliasMode: "skip",
    exceptionType: "",
    customException: "",
  };
}

export function ExecutionLab({
  code = "",
  result = null,
  referenceTrace = null,
  itemId = "execution-lab",
  storage = null,
  evidenceScope = "",
  requirePrediction = false,
  showFading = false,
  fading = null,
  onRun = null,
  running = false,
  maxSteps = 250,
  onReflectionChange = null,
  title = "Execution Lab",
}) {
  const activeStorage = storage ?? defaultStorage();
  const trace = Array.isArray(result?.trace) ? result.trace : [];
  const hasTrace = trace.length > 0;
  const sourceLines = useMemo(() => String(code ?? "").split("\n"), [code]);

  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [changedOnly, setChangedOnly] = useState(false);
  const [expandedFrames, setExpandedFrames] = useState({});
  const [predictionOpen, setPredictionOpen] = useState(requirePrediction);
  const [predictionForm, setPredictionForm] = useState(defaultPredictionForm);
  const [predictionChecked, setPredictionChecked] = useState(null);
  const [predictionNotice, setPredictionNotice] = useState("");
  const [reflection, setReflection] = useState("");
  const [fadingMode, setFadingMode] = useState("worked");
  const [completedFadingModes, setCompletedFadingModes] = useState([]);
  const [drafts, setDrafts] = useState({
    completion: "",
    independent: "",
  });

  const lastRecordedResultRef = useRef(null);
  const lastRecordedPredictionRef = useRef(null);
  const playTimerRef = useRef(null);

  const fadingEnabled = Boolean(showFading || fading);
  const workedCode = fading?.worked ?? code;
  const completionCode = useMemo(
    () => fading?.completion ?? buildFallbackCompletionCode(workedCode),
    [fading, workedCode],
  );
  const independentCode = fading?.independent ?? "# Write your Python solution from scratch.\n";

  useEffect(() => {
    setDrafts({
      completion: completionCode,
      independent: independentCode,
    });
  }, [completionCode, independentCode]);

  useEffect(() => {
    if (!itemId || !activeStorage) return;
    const saved = readEvidence(activeStorage, evidenceScope);
    const entry = saved.fading?.[itemId];
    if (!entry) return;
    const reverseMap = { worked: "worked", faded: "completion", blank: "independent" };
    if (fadingEnabled && reverseMap[entry.mode]) {
      setFadingMode(reverseMap[entry.mode]);
    }
    setCompletedFadingModes(
      (entry.completedModes || []).map((m) => reverseMap[m]).filter(Boolean),
    );
  }, [itemId, evidenceScope, fadingEnabled]);

  useEffect(() => {
    setStepIndex(0);
    setPlaying(false);
    setExpandedFrames({});
    setPredictionChecked(null);
    setPredictionNotice("");
    if (result && hasTrace && itemId && activeStorage && lastRecordedResultRef.current !== result) {
      lastRecordedResultRef.current = result;
      recordTraceEvidence(
        activeStorage,
        itemId,
        { stepsInspected: trace.length, truncated: Boolean(result.truncated) },
        evidenceScope,
      );
    }
  }, [result, hasTrace, trace.length, itemId, evidenceScope]);

  // If the learner filled a prediction before clicking Run, evaluate it once a result arrives.
  useEffect(() => {
    if (!result || !hasAnyPrediction(predictionForm)) return;
    if (lastRecordedPredictionRef.current === result) return;
    const comparison = comparePrediction(buildPredictionPayload(predictionForm), result);
    if (comparison.checkedDimensions === 0 && !result.error) return;
    lastRecordedPredictionRef.current = result;
    setPredictionChecked(comparison);
    if (itemId && activeStorage) {
      recordPredictionEvidence(
        activeStorage,
        itemId,
        { matched: comparison.matches },
        evidenceScope,
      );
    }
  }, [result]);

  useEffect(() => {
    if (!playing || !hasTrace) return undefined;
    if (stepIndex >= trace.length - 1) {
      setPlaying(false);
      return undefined;
    }
    playTimerRef.current = setTimeout(() => {
      setStepIndex((prev) => Math.min(trace.length - 1, prev + 1));
    }, 650);
    return () => {
      if (playTimerRef.current) {
        clearTimeout(playTimerRef.current);
        playTimerRef.current = null;
      }
    };
  }, [playing, stepIndex, hasTrace, trace.length]);

  useEffect(() => () => {
    if (playTimerRef.current) clearTimeout(playTimerRef.current);
  }, []);

  const clampedIndex = hasTrace ? Math.min(stepIndex, trace.length - 1) : 0;
  const currentStep = hasTrace ? trace[clampedIndex] : null;
  const previousStep = hasTrace && clampedIndex > 0 ? trace[clampedIndex - 1] : null;

  const stepDiff = useMemo(
    () => diffTraceStep(previousStep, currentStep),
    [previousStep, currentStep],
  );

  const visitedCounts = useMemo(() => {
    const counts = {};
    if (!hasTrace) return counts;
    for (let i = 0; i <= clampedIndex; i++) {
      const s = trace[i];
      if (!s || typeof s.line !== "number") continue;
      if (s.visitCount > (counts[s.line] || 0)) counts[s.line] = s.visitCount;
      else if (s.event === "line" && !counts[s.line]) counts[s.line] = 1;
    }
    return counts;
  }, [trace, clampedIndex, hasTrace]);

  const cumulativeStdout = useMemo(() => {
    if (!hasTrace) return "";
    let out = "";
    for (let i = 0; i <= clampedIndex; i++) {
      if (typeof trace[i]?.stdout === "string") out += trace[i].stdout;
    }
    return out;
  }, [trace, clampedIndex, hasTrace]);

  const traceDivergence = useMemo(() => {
    if (!Array.isArray(referenceTrace) || referenceTrace.length === 0 || !hasTrace) {
      return null;
    }
    return findFirstDivergence(referenceTrace, trace);
  }, [referenceTrace, trace, hasTrace]);

  const vars = currentStep?.variables || {};
  const refs = currentStep?.refs || {};
  const heap = currentStep?.heap || {};
  const incomingIndex = useMemo(() => buildIncomingIndex(refs, heap), [refs, heap]);
  const changedSet = useMemo(() => new Set(stepDiff.changed || []), [stepDiff]);
  const reboundSet = useMemo(() => new Set(stepDiff.rebound || []), [stepDiff]);

  const visibleVarNames = useMemo(() => {
    const names = Object.keys(vars);
    if (!changedOnly) return names;
    return names.filter((name) => changedSet.has(name));
  }, [vars, changedOnly, changedSet]);

  const visibleHeapIds = useMemo(() => {
    const allIds = Object.keys(heap);
    if (!changedOnly) return allIds;
    const reachable = collectReachableHeapIds(refs, heap, visibleVarNames);
    return allIds.filter((id) => reachable.has(id));
  }, [heap, refs, changedOnly, visibleVarNames]);

  const stack = Array.isArray(currentStep?.stack) ? currentStep.stack : [];

  const updatePredictionField = (field, value) => {
    setPredictionForm((prev) => ({ ...prev, [field]: value }));
    setPredictionNotice("");
  };

  const handleCheckPrediction = () => {
    if (!hasAnyPrediction(predictionForm)) {
      setPredictionNotice("Enter at least one prediction (output, variable, alias pair, or exception) to compare.");
      return;
    }
    if (!result) {
      setPredictionNotice("Prediction saved. Run Python to compare your prediction against the actual trace.");
      return;
    }
    const comparison = comparePrediction(buildPredictionPayload(predictionForm), result);
    setPredictionChecked(comparison);
    setPredictionNotice("");
    lastRecordedPredictionRef.current = result;
    if (itemId && activeStorage) {
      recordPredictionEvidence(
        activeStorage,
        itemId,
        { matched: comparison.matches },
        evidenceScope,
      );
    }
  };

  const handleFadingSelect = (modeId) => {
    setFadingMode(modeId);
    if (itemId && activeStorage) {
      recordFadingEvidence(
        activeStorage,
        itemId,
        { mode: EVIDENCE_MODE_MAP[modeId] || "worked", completed: false },
        evidenceScope,
      );
    }
  };

  const handleFadingRun = async () => {
    if (!onRun) return;
    if (requirePrediction && !hasAnyPrediction(predictionForm)) {
      setPredictionOpen(true);
      setPredictionNotice("Before running in this lab, enter at least one prediction above.");
      return;
    }
    const codeToRun =
      fadingMode === "worked"
        ? workedCode
        : fadingMode === "completion"
          ? drafts.completion
          : drafts.independent;
    setPredictionNotice("");
    const runResult = await onRun(codeToRun, { inspect: true, maxSteps });
    if (runResult && !runResult.error && itemId && activeStorage) {
      recordFadingEvidence(
        activeStorage,
        itemId,
        { mode: EVIDENCE_MODE_MAP[fadingMode] || "worked", completed: true },
        evidenceScope,
      );
      setCompletedFadingModes((prev) =>
        prev.includes(fadingMode) ? prev : [...prev, fadingMode],
      );
    }
  };

  const handleStepKeyDown = (event) => {
    if (!hasTrace) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      setPlaying(false);
      setStepIndex((prev) => Math.max(0, prev - 1));
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      setPlaying(false);
      setStepIndex((prev) => Math.min(trace.length - 1, prev + 1));
    }
  };

  const toggleFrame = (frameKey) => {
    setExpandedFrames((prev) => ({ ...prev, [frameKey]: !prev[frameKey] }));
  };

  const displayedCode =
    fadingEnabled && fadingMode !== "worked" ? drafts[fadingMode] : workedCode;
  const displayedLines = useMemo(
    () => String(displayedCode ?? "").split("\n"),
    [displayedCode],
  );

  const eventLabel = currentStep?.event || "line";
  const showReflection =
    Boolean(predictionChecked && !predictionChecked.matches) ||
    Boolean(traceDivergence && !traceDivergence.matches);

  return (
    <section className="exec-lab" aria-label={title}>
      <div className="exec-lab-head">
        <div>
          <span className="exec-lab-eyebrow">Live Execution Lab</span>
          <h4>{title}</h4>
        </div>
        {hasTrace && (
          <label className="exec-lab-toggle">
            <input
              type="checkbox"
              checked={changedOnly}
              onChange={(e) => setChangedOnly(e.target.checked)}
            />
            <span>Changed on this step only</span>
          </label>
        )}
      </div>

      {fadingEnabled && (
        <div className="exec-lab-fading" aria-label="Worked-example fading mode">
          <div className="exec-lab-segmented" role="tablist" aria-label="Practice scaffold">
            {FADING_MODES.map((mode) => {
              const active = fadingMode === mode.id;
              const done = completedFadingModes.includes(mode.id);
              return (
                <button
                  key={mode.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`exec-lab-tab${active ? " active" : ""}`}
                  onClick={() => handleFadingSelect(mode.id)}
                >
                  {mode.label}
                  {done ? " ✓" : ""}
                </button>
              );
            })}
          </div>
          <p className="exec-lab-caption">
            {fadingMode === "worked" &&
              "Study the complete worked example step by step before fading support."}
            {fadingMode === "completion" &&
              "Complete the faded TODO line(s), then run to inspect the resulting trace."}
            {fadingMode === "independent" &&
              "Build your own solution without template blanks and compare its execution."}
          </p>
          {fadingMode !== "worked" && (
            <label className="exec-lab-draft">
              <span>
                {fadingMode === "completion"
                  ? "Completion code"
                  : "Independent Python code"}
              </span>
              <textarea
                aria-label={
                  fadingMode === "completion"
                    ? "Completion Python code"
                    : "Independent Python code"
                }
                spellCheck="false"
                value={drafts[fadingMode]}
                onChange={(e) =>
                  setDrafts((prev) => ({
                    ...prev,
                    [fadingMode]: e.target.value,
                  }))
                }
              />
            </label>
          )}
          {onRun && (
            <div className="exec-lab-actions">
              <button
                type="button"
                className="button primary"
                disabled={running}
                onClick={handleFadingRun}
              >
                {running ? "Running trace…" : "Run and trace"}
              </button>
            </div>
          )}
        </div>
      )}

      <details
        className="exec-lab-predict"
        open={requirePrediction ? true : predictionOpen}
        onToggle={(e) => {
          if (!requirePrediction) setPredictionOpen(e.currentTarget.open);
        }}
      >
        <summary>
          {requirePrediction
            ? "Predict before running (required for this lab)"
            : "Predict before running (optional)"}
        </summary>
        <div className="exec-lab-predict-body">
          <div className="exec-lab-predict-grid">
            <label>
              <span>Predicted stdout</span>
              <textarea
                rows={2}
                placeholder="e.g. 20"
                value={predictionForm.stdout}
                onChange={(e) => updatePredictionField("stdout", e.target.value)}
              />
            </label>
            <div className="exec-lab-pair">
              <label>
                <span>Variable name</span>
                <input
                  type="text"
                  placeholder="e.g. total"
                  value={predictionForm.varName}
                  onChange={(e) => updatePredictionField("varName", e.target.value)}
                />
              </label>
              <label>
                <span>Predicted value</span>
                <input
                  type="text"
                  placeholder="e.g. 20 or [1, 2]"
                  value={predictionForm.varValue}
                  onChange={(e) => updatePredictionField("varValue", e.target.value)}
                />
              </label>
            </div>
            <div className="exec-lab-pair exec-lab-pair-3">
              <label>
                <span>Alias check: A</span>
                <input
                  type="text"
                  placeholder="e.g. xs"
                  value={predictionForm.aliasA}
                  onChange={(e) => updatePredictionField("aliasA", e.target.value)}
                />
              </label>
              <label>
                <span>Alias check: B</span>
                <input
                  type="text"
                  placeholder="e.g. alias"
                  value={predictionForm.aliasB}
                  onChange={(e) => updatePredictionField("aliasB", e.target.value)}
                />
              </label>
              <label>
                <span>Relation</span>
                <select
                  value={predictionForm.aliasMode}
                  onChange={(e) => updatePredictionField("aliasMode", e.target.value)}
                >
                  <option value="skip">Skip</option>
                  <option value="same">Same object (aliased)</option>
                  <option value="different">Different objects</option>
                </select>
              </label>
            </div>
            <div className="exec-lab-pair">
              <label>
                <span>Exception prediction</span>
                <select
                  value={predictionForm.exceptionType}
                  onChange={(e) =>
                    updatePredictionField("exceptionType", e.target.value)
                  }
                >
                  {EXCEPTION_OPTIONS.map((option) => (
                    <option key={option || "skip"} value={option}>
                      {option === ""
                        ? "Skip"
                        : option === "none"
                          ? "No exception"
                          : option}
                    </option>
                  ))}
                  <option value="custom">Custom exception…</option>
                </select>
              </label>
              {predictionForm.exceptionType === "custom" && (
                <label>
                  <span>Exception class name</span>
                  <input
                    type="text"
                    placeholder="e.g. BetrayalError"
                    value={predictionForm.customException}
                    onChange={(e) =>
                      updatePredictionField("customException", e.target.value)
                    }
                  />
                </label>
              )}
            </div>
          </div>
          <div className="exec-lab-actions">
            <button
              type="button"
              className="button secondary"
              onClick={handleCheckPrediction}
            >
              Compare prediction
            </button>
            {onRun && !fadingEnabled && (
              <button
                type="button"
                className="button primary"
                disabled={running}
                onClick={() => {
                  if (requirePrediction && !hasAnyPrediction(predictionForm)) {
                    setPredictionNotice(
                      "Enter at least one prediction before running this lab.",
                    );
                    return;
                  }
                  setPredictionNotice("");
                  onRun(code, { inspect: true, maxSteps });
                }}
              >
                {running ? "Running trace…" : "Run with trace"}
              </button>
            )}
          </div>
          {predictionNotice && (
            <p className="exec-lab-note" role="status">
              {predictionNotice}
            </p>
          )}
          {predictionChecked && (
            <div
              className={`exec-lab-outcome ${predictionChecked.matches ? "match" : "mismatch"}`}
              role="status"
              aria-live="polite"
            >
              <p>
                <strong>
                  {predictionChecked.matches
                    ? "Prediction matched"
                    : "Prediction differed"}
                </strong>
                {" — "}
                {predictionChecked.summary}
              </p>
              {predictionChecked.firstMismatch?.stepIndex != null && hasTrace && (
                <button
                  type="button"
                  className="exec-lab-jump"
                  onClick={() => {
                    setPlaying(false);
                    setStepIndex(predictionChecked.firstMismatch.stepIndex);
                  }}
                >
                  Jump to step {predictionChecked.firstMismatch.stepIndex + 1}
                </button>
              )}
            </div>
          )}
        </div>
      </details>

      {traceDivergence && !traceDivergence.matches && (
        <div className="exec-lab-outcome mismatch" role="status">
          <p>
            <strong>First trace divergence:</strong> {traceDivergence.message}
          </p>
          {traceDivergence.index >= 0 && traceDivergence.index < trace.length && (
            <button
              type="button"
              className="exec-lab-jump"
              onClick={() => {
                setPlaying(false);
                setStepIndex(traceDivergence.index);
              }}
            >
              Jump to step {traceDivergence.index + 1}
            </button>
          )}
        </div>
      )}

      {showReflection && (
        <label className="exec-lab-reflection">
          <span>Why did it differ? (1-line reflection)</span>
          <input
            type="text"
            placeholder="Note the rule or mental model update in one line…"
            value={reflection}
            onChange={(e) => {
              setReflection(e.target.value);
              if (onReflectionChange) onReflectionChange(e.target.value);
            }}
          />
        </label>
      )}

      {result?.truncated && (
        <p className="exec-lab-note exec-lab-truncated" role="status">
          Showing the first {trace.length} execution steps (trace cap reached); program output below reflects the full run.
        </p>
      )}

      {hasTrace ? (
        <>
          <div
            className="exec-lab-stepper"
            onKeyDown={handleStepKeyDown}
            aria-label="Execution step controls"
          >
            <div className="exec-lab-step-buttons">
              <button
                type="button"
                className="button secondary"
                disabled={clampedIndex === 0}
                onClick={() => {
                  setPlaying(false);
                  setStepIndex(0);
                }}
                aria-label="First step"
              >
                |‹
              </button>
              <button
                type="button"
                className="button secondary"
                disabled={clampedIndex === 0}
                onClick={() => {
                  setPlaying(false);
                  setStepIndex((prev) => Math.max(0, prev - 1));
                }}
                aria-label="Previous step"
              >
                ‹ Prev
              </button>
              <button
                type="button"
                className="button secondary"
                onClick={() => {
                  if (clampedIndex >= trace.length - 1) {
                    setStepIndex(0);
                    setPlaying(true);
                  } else {
                    setPlaying((prev) => !prev);
                  }
                }}
              >
                {playing ? "Pause" : clampedIndex >= trace.length - 1 ? "Replay" : "Play"}
              </button>
              <button
                type="button"
                className="button secondary"
                disabled={clampedIndex >= trace.length - 1}
                onClick={() => {
                  setPlaying(false);
                  setStepIndex((prev) => Math.min(trace.length - 1, prev + 1));
                }}
                aria-label="Next step"
              >
                Next ›
              </button>
              <button
                type="button"
                className="button secondary"
                disabled={clampedIndex >= trace.length - 1}
                onClick={() => {
                  setPlaying(false);
                  setStepIndex(trace.length - 1);
                }}
                aria-label="Last step"
              >
                ›|
              </button>
            </div>
            <label className="exec-lab-scrubber">
              <span aria-live="polite">
                Step <strong>{clampedIndex + 1}</strong> of {trace.length}
                {" · "}
                <span className={`exec-lab-event event-${eventLabel}`}>{eventLabel}</span>
                {" · "}
                <code>{currentStep.func || "<module>"}</code>:L{currentStep.line}
                {" · "}depth {currentStep.depth ?? 0}
                {currentStep.visitCount > 0 ? ` · ×${currentStep.visitCount}` : ""}
              </span>
              <input
                type="range"
                min={0}
                max={Math.max(0, trace.length - 1)}
                value={clampedIndex}
                aria-label="Execution step slider"
                onChange={(e) => {
                  setPlaying(false);
                  setStepIndex(Number(e.target.value));
                }}
              />
            </label>
          </div>

          {currentStep.event === "return" && (
            <div className="exec-lab-banner return" role="status">
              Returned <code>{currentStep.returnValue ?? "None"}</code> from{" "}
              <code>{currentStep.func || "<module>"}</code>
            </div>
          )}
          {currentStep.event === "exception" && currentStep.exception && (
            <div className="exec-lab-banner exception" role="alert">
              Raised <strong>{currentStep.exception.type}</strong>
              {currentStep.exception.message ? `: ${currentStep.exception.message}` : ""}
            </div>
          )}

          <div className="exec-lab-grid">
            <div className="exec-lab-panel exec-lab-code-panel">
              <h5>Synchronized code</h5>
              <div className="exec-lab-code" role="region" aria-label="Source code with active line highlight">
                {(fadingEnabled && fadingMode !== "worked" ? displayedLines : sourceLines).map(
                  (lineText, idx) => {
                    const lineNo = idx + 1;
                    const active = lineNo === currentStep.line;
                    const visits = visitedCounts[lineNo] || 0;
                    return (
                      <div
                        key={lineNo}
                        className={`exec-lab-line${active ? ` active event-${eventLabel}` : ""}`}
                        aria-current={active ? "step" : undefined}
                      >
                        <span className="exec-lab-lineno">{lineNo}</span>
                        <span className="exec-lab-linetext">{lineText || " "}</span>
                        {visits > 0 && (
                          <span
                            className={`exec-lab-visits${active ? " active" : ""}`}
                            title={`Visited ${visits} time${visits === 1 ? "" : "s"}`}
                          >
                            ×{visits}
                          </span>
                        )}
                      </div>
                    );
                  },
                )}
              </div>
            </div>

            <div className="exec-lab-panel">
              <h5>Call stack</h5>
              {stack.length === 0 ? (
                <p className="exec-lab-empty">No active frames recorded.</p>
              ) : (
                <ol className="exec-lab-stack">
                  {[...stack].reverse().map((frame, revIdx) => {
                    const stackPos = stack.length - 1 - revIdx;
                    const isActive = revIdx === 0;
                    const frameKey = `${stackPos}:${frame.func}`;
                    const isExpanded = isActive || Boolean(expandedFrames[frameKey]);
                    const frameVars = isActive
                      ? vars
                      : findLatestFrameVariables(trace, clampedIndex, frame.func);
                    return (
                      <li
                        key={frameKey}
                        className={`exec-lab-frame${isActive ? " active" : " collapsed"}`}
                      >
                        <div className="exec-lab-frame-head">
                          <span>
                            <code>{frame.func || "<module>"}</code> · line {frame.line}
                            {isActive ? " (active)" : ""}
                          </span>
                          {!isActive && (
                            <button
                              type="button"
                              className="exec-lab-mini-btn"
                              aria-expanded={isExpanded}
                              onClick={() => toggleFrame(frameKey)}
                            >
                              {isExpanded ? "Hide" : "Inspect"}
                            </button>
                          )}
                        </div>
                        {isExpanded && frameVars && (
                          <div className="exec-lab-frame-vars">
                            {Object.keys(frameVars).length === 0 ? (
                              <span className="exec-lab-empty">No local variables yet.</span>
                            ) : (
                              Object.entries(frameVars).map(([name, val]) => (
                                <div key={name} className="exec-lab-frame-var">
                                  <code>{name}</code>
                                  <span>=</span>
                                  <code>{val}</code>
                                </div>
                              ))
                            )}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          </div>

          <div className="exec-lab-grid">
            <div className="exec-lab-panel">
              <h5>Names ({currentStep.func || "<module>"})</h5>
              {visibleVarNames.length === 0 ? (
                <p className="exec-lab-empty">
                  {changedOnly
                    ? "No variables changed on this step."
                    : "No visible variables in this frame yet."}
                </p>
              ) : (
                <dl className="exec-lab-vars">
                  {visibleVarNames.map((name) => {
                    const refId = refs[name];
                    const isChanged = changedSet.has(name);
                    const isRebound = reboundSet.has(name);
                    return (
                      <div
                        key={name}
                        className={`exec-lab-var${isChanged ? " changed" : ""}`}
                      >
                        <dt>
                          <code>{name}</code>
                          {isRebound ? (
                            <span className="exec-lab-badge rebound">rebound</span>
                          ) : isChanged ? (
                            <span className="exec-lab-badge changed">changed</span>
                          ) : null}
                        </dt>
                        <dd>
                          {refId ? (
                            <span className="exec-lab-ref-pill">
                              → <code>#{refId}</code>
                            </span>
                          ) : (
                            <code>{vars[name]}</code>
                          )}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              )}
            </div>

            <div className="exec-lab-panel">
              <h5>Heap objects &amp; aliasing</h5>
              {stepDiff.aliasedGroups.length > 0 && (
                <p className="exec-lab-alias-summary">
                  Aliased:{" "}
                  {stepDiff.aliasedGroups
                    .map((g) => `${g.names.join(", ")} → #${g.id}`)
                    .join(" · ")}
                </p>
              )}
              {visibleHeapIds.length === 0 ? (
                <p className="exec-lab-empty">
                  {changedOnly
                    ? "No heap objects touched by variables changed on this step."
                    : "No mutable containers or instances in scope."}
                </p>
              ) : (
                <div className="exec-lab-heap">
                  {visibleHeapIds.map((hid) => {
                    const entry = heap[hid];
                    const inc = incomingIndex.get(hid) || { vars: [], children: [] };
                    const totalLinks = inc.vars.length + inc.children.length;
                    const isAliased = totalLinks >= 2;
                    const childEntries = Object.entries(entry?.refs || {});
                    return (
                      <article
                        key={hid}
                        className={`exec-lab-heap-card${isAliased ? " aliased" : ""}`}
                      >
                        <header>
                          <span className="exec-lab-heap-id">#{hid}</span>
                          <span className="exec-lab-heap-type">{entry?.type}</span>
                          {isAliased && (
                            <span className="exec-lab-badge alias">
                              {inc.children.length > 0 && inc.vars.length === 0
                                ? "shared child"
                                : "aliased"}
                            </span>
                          )}
                        </header>
                        <pre className="exec-lab-heap-repr">{entry?.repr}</pre>
                        {totalLinks > 0 && (
                          <div className="exec-lab-heap-links">
                            {inc.vars.map((v) => (
                              <span key={`v:${v}`} className="exec-lab-link-chip">
                                {v}
                              </span>
                            ))}
                            {inc.children.map((c) => (
                              <span key={`c:${c}`} className="exec-lab-link-chip child">
                                {c}
                              </span>
                            ))}
                          </div>
                        )}
                        {childEntries.length > 0 && (
                          <ul className="exec-lab-child-refs">
                            {childEntries.map(([slot, targetId]) => {
                              const targetInc = incomingIndex.get(targetId);
                              const targetShared =
                                targetInc &&
                                targetInc.vars.length + targetInc.children.length >= 2;
                              return (
                                <li key={slot}>
                                  <code>{slot}</code>
                                  <span aria-hidden="true"> → </span>
                                  <span
                                    className={`exec-lab-ref-pill${targetShared ? " shared" : ""}`}
                                  >
                                    #{targetId}
                                    {targetId === hid ? " (self cycle)" : ""}
                                    {targetShared && targetId !== hid ? " · shared" : ""}
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="exec-lab-grid">
            <div className="exec-lab-panel">
              <h5>Output delta (this step)</h5>
              <pre className={`exec-lab-stdout${stepDiff.stdoutDelta ? " has-output" : ""}`}>
                {stepDiff.stdoutDelta || "(no new output on this step)"}
              </pre>
            </div>
            <div className="exec-lab-panel">
              <h5>Output so far</h5>
              <pre className="exec-lab-stdout">
                {cumulativeStdout || "(nothing printed yet)"}
              </pre>
            </div>
          </div>
        </>
      ) : (
        <div className="exec-lab-empty-box">
          {result?.error ? (
            <p>No execution steps were captured before the error occurred.</p>
          ) : (
            <p>Run Python with inspection enabled to step through lines, memory references, and output deltas.</p>
          )}
          {result?.variables && Object.keys(result.variables).length > 0 && (
            <dl className="exec-lab-vars">
              {Object.entries(result.variables).map(([name, value]) => (
                <div key={name} className="exec-lab-var">
                  <dt>
                    <code>{name}</code>
                  </dt>
                  <dd>
                    <code>{value}</code>
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      )}
    </section>
  );
}

export default ExecutionLab;
