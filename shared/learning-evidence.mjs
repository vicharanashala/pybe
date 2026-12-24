// Separate local learning-evidence store (`pybe-workbench-v1`).
// Zero points, XP, stars, badges, ranks, leaderboards, or external transports.

export const WORKBENCH_STORAGE_KEY = "pybe-workbench-v1";
const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const VALID_MODES = new Set(["worked", "faded", "blank"]);

export function evidenceKey(scope) {
  const clean = typeof scope === "string" ? scope.trim() : "";
  return clean ? `${WORKBENCH_STORAGE_KEY}:${clean}` : WORKBENCH_STORAGE_KEY;
}

export function emptyEvidence() {
  return {
    version: 1,
    predictions: {},
    hints: {},
    fading: {},
    debugSessions: {},
    traces: {},
  };
}

function nonNegativeInt(value, max = Number.MAX_SAFE_INTEGER) {
  if (typeof value !== "number" || !Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(max, Math.floor(value)));
}

function safeTimestamp(value) {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, 64) : null;
}

function safeId(itemId) {
  if (typeof itemId !== "string") return null;
  const trimmed = itemId.trim();
  if (!trimmed || FORBIDDEN_KEYS.has(trimmed)) return null;
  return trimmed.slice(0, 200);
}

function sanitizeMap(rawMap, sanitizeEntry) {
  const result = {};
  if (!rawMap || typeof rawMap !== "object" || Array.isArray(rawMap)) return result;
  for (const [key, entry] of Object.entries(rawMap)) {
    const id = safeId(key);
    if (!id || !entry || typeof entry !== "object" || Array.isArray(entry)) continue;
    result[id] = sanitizeEntry(entry);
  }
  return result;
}

export function sanitizeEvidence(raw) {
  const base = emptyEvidence();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return base;

  base.predictions = sanitizeMap(raw.predictions, (e) => ({
    attempts: nonNegativeInt(e.attempts),
    matched: nonNegativeInt(e.matched),
    diverged: nonNegativeInt(e.diverged),
    lastMatched: typeof e.lastMatched === "boolean" ? e.lastMatched : null,
    lastCheckedAt: safeTimestamp(e.lastCheckedAt),
  }));

  base.hints = sanitizeMap(raw.hints, (e) => ({
    requests: nonNegativeInt(e.requests),
    maxTier: nonNegativeInt(e.maxTier, 4),
    lastTier: nonNegativeInt(e.lastTier, 4),
    revealed: e.revealed === true,
  }));

  base.fading = sanitizeMap(raw.fading, (e) => ({
    mode: VALID_MODES.has(e.mode) ? e.mode : "worked",
    completedModes: Array.isArray(e.completedModes)
      ? [...new Set(e.completedModes.filter((m) => VALID_MODES.has(m)))]
      : [],
    lastUpdatedAt: safeTimestamp(e.lastUpdatedAt),
  }));

  base.debugSessions = sanitizeMap(raw.debugSessions, (e) => ({
    stepReached: nonNegativeInt(e.stepReached, 6),
    completed: e.completed === true,
    attempts: nonNegativeInt(e.attempts),
    lastUpdatedAt: safeTimestamp(e.lastUpdatedAt),
  }));

  base.traces = sanitizeMap(raw.traces, (e) => ({
    runs: nonNegativeInt(e.runs),
    stepsInspected: nonNegativeInt(e.stepsInspected),
    lastTruncated: e.lastTruncated === true,
    lastUpdatedAt: safeTimestamp(e.lastUpdatedAt),
  }));

  return base;
}

export function readEvidence(storage, scope) {
  try {
    const raw = storage?.getItem?.(evidenceKey(scope));
    if (!raw) return emptyEvidence();
    return sanitizeEvidence(JSON.parse(raw));
  } catch {
    return emptyEvidence();
  }
}

export function saveEvidence(storage, evidence, scope) {
  try {
    const sanitized = sanitizeEvidence(evidence);
    storage.setItem(evidenceKey(scope), JSON.stringify(sanitized));
    return true;
  } catch {
    return false;
  }
}

function nowIso(provided) {
  if (typeof provided === "string" && provided.trim()) return provided.trim().slice(0, 64);
  return new Date().toISOString();
}

export function recordPredictionEvidence(storage, itemId, { matched = false, now } = {}, scope) {
  const current = readEvidence(storage, scope);
  const id = safeId(itemId);
  if (!id) return current;
  const prev = current.predictions[id] || {
    attempts: 0,
    matched: 0,
    diverged: 0,
    lastMatched: null,
    lastCheckedAt: null,
  };
  current.predictions[id] = {
    attempts: prev.attempts + 1,
    matched: prev.matched + (matched ? 1 : 0),
    diverged: prev.diverged + (matched ? 0 : 1),
    lastMatched: Boolean(matched),
    lastCheckedAt: nowIso(now),
  };
  saveEvidence(storage, current, scope);
  return current;
}

export function recordHintEvidence(storage, itemId, { tier = 1, revealed = false } = {}, scope) {
  const current = readEvidence(storage, scope);
  const id = safeId(itemId);
  if (!id) return current;
  const prev = current.hints[id] || {
    requests: 0,
    maxTier: 0,
    lastTier: 0,
    revealed: false,
  };
  const safeTier = nonNegativeInt(tier, 4);
  current.hints[id] = {
    requests: prev.requests + 1,
    maxTier: Math.max(prev.maxTier, safeTier),
    lastTier: safeTier,
    revealed: prev.revealed || revealed === true || safeTier >= 4,
  };
  saveEvidence(storage, current, scope);
  return current;
}

export function recordFadingEvidence(storage, itemId, { mode = "worked", completed = false, now } = {}, scope) {
  const current = readEvidence(storage, scope);
  const id = safeId(itemId);
  if (!id) return current;
  const safeMode = VALID_MODES.has(mode) ? mode : "worked";
  const prev = current.fading[id] || {
    mode: "worked",
    completedModes: [],
    lastUpdatedAt: null,
  };
  const completedModes = new Set(prev.completedModes);
  if (completed) completedModes.add(safeMode);
  current.fading[id] = {
    mode: safeMode,
    completedModes: [...completedModes],
    lastUpdatedAt: nowIso(now),
  };
  saveEvidence(storage, current, scope);
  return current;
}

export function recordDebugEvidence(
  storage,
  itemId,
  { stepReached = 0, completed = false, incrementAttempt = false, now } = {},
  scope,
) {
  const current = readEvidence(storage, scope);
  const id = safeId(itemId);
  if (!id) return current;
  const prev = current.debugSessions[id] || {
    stepReached: 0,
    completed: false,
    attempts: 0,
    lastUpdatedAt: null,
  };
  current.debugSessions[id] = {
    stepReached: Math.max(prev.stepReached, nonNegativeInt(stepReached, 6)),
    completed: prev.completed || completed === true,
    attempts: prev.attempts + (incrementAttempt ? 1 : 0),
    lastUpdatedAt: nowIso(now),
  };
  saveEvidence(storage, current, scope);
  return current;
}

export function recordTraceEvidence(
  storage,
  itemId,
  { stepsInspected = 0, truncated = false, now } = {},
  scope,
) {
  const current = readEvidence(storage, scope);
  const id = safeId(itemId);
  if (!id) return current;
  const prev = current.traces[id] || {
    runs: 0,
    stepsInspected: 0,
    lastTruncated: false,
    lastUpdatedAt: null,
  };
  current.traces[id] = {
    runs: prev.runs + 1,
    stepsInspected: Math.max(prev.stepsInspected, nonNegativeInt(stepsInspected)),
    lastTruncated: truncated === true,
    lastUpdatedAt: nowIso(now),
  };
  saveEvidence(storage, current, scope);
  return current;
}

export function summarizeEvidence(evidence) {
  const clean = sanitizeEvidence(evidence);
  const predictions = Object.values(clean.predictions);
  const hints = Object.values(clean.hints);
  const fading = Object.values(clean.fading);
  const debugSessions = Object.values(clean.debugSessions);
  const traces = Object.values(clean.traces);

  return {
    predictionsAttempted: predictions.reduce((sum, p) => sum + p.attempts, 0),
    predictionMatchCount: predictions.reduce((sum, p) => sum + p.matched, 0),
    predictionDivergenceCount: predictions.reduce((sum, p) => sum + p.diverged, 0),
    hintsUsed: hints.reduce((sum, h) => sum + h.requests, 0),
    itemsRevealed: hints.filter((h) => h.revealed).length,
    fadedCompletions: fading.filter((f) => f.completedModes.includes("faded") || f.completedModes.includes("blank")).length,
    debugCompleted: debugSessions.filter((d) => d.completed).length,
    tracesRun: traces.reduce((sum, t) => sum + t.runs, 0),
  };
}

export function clearEvidence(storage, scope) {
  try {
    storage?.removeItem?.(evidenceKey(scope));
    return true;
  } catch {
    return false;
  }
}
