// Pure prediction-vs-actual and trace-diff helpers. No DOM, network, or rewards.

function normalizeStringLiteral(text) {
  const quote = text[0];
  if ((quote !== "'" && quote !== '"') || text.length < 2 || text[text.length - 1] !== quote) {
    return null;
  }
  let inner = "";
  let i = 1;
  while (i < text.length - 1) {
    const ch = text[i];
    if (ch === "\\" && i + 1 < text.length - 1) {
      const next = text[i + 1];
      if (next === "'" || next === '"') {
        inner += next;
      } else {
        inner += ch + next;
      }
      i += 2;
      continue;
    }
    if (ch === quote) return null; // Multiple quoted fragments, not one literal.
    inner += ch;
    i += 1;
  }
  return `'${inner.replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`;
}

export function normalizeRepr(raw) {
  const trimmed = String(raw ?? "").trim();
  if (!trimmed) return "";
  const literal = normalizeStringLiteral(trimmed);
  if (literal !== null) return literal;

  // Normalize whitespace around structural punctuation outside quoted strings
  // while keeping string contents, casing (True/False/None), and types intact.
  let out = "";
  let quote = null;
  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];
    if (quote) {
      out += ch;
      if (ch === "\\" && i + 1 < trimmed.length) {
        out += trimmed[++i];
      } else if (ch === quote) {
        quote = null;
      }
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      out += ch;
      continue;
    }
    if (ch === "," || ch === ":") {
      out = out.trimEnd() + ch;
      while (i + 1 < trimmed.length && /\s/.test(trimmed[i + 1])) i++;
      if (i + 1 < trimmed.length && !")]}"
        .includes(trimmed[i + 1])) {
        out += " ";
      }
      continue;
    }
    if (ch === "[" || ch === "(" || ch === "{") {
      out += ch;
      while (i + 1 < trimmed.length && /\s/.test(trimmed[i + 1])) i++;
      continue;
    }
    if (ch === "]" || ch === ")" || ch === "}") {
      out = out.trimEnd() + ch;
      continue;
    }
    out += ch;
  }
  return out.trim();
}

export function valuesMatch(predicted, actual) {
  if (predicted === undefined || predicted === null) return false;
  return normalizeRepr(predicted) === normalizeRepr(actual);
}

export function diffStdout(predicted, actual) {
  const expectedText = String(predicted ?? "").replace(/\r\n/g, "\n").trim();
  const actualText = String(actual ?? "").replace(/\r\n/g, "\n").trim();
  const expectedLines = expectedText === "" ? [] : expectedText.split("\n");
  const actualLines = actualText === "" ? [] : actualText.split("\n");
  const maxLen = Math.max(expectedLines.length, actualLines.length);
  const lines = [];
  let firstDiffLine = null;

  for (let i = 0; i < maxLen; i++) {
    const expLine = i < expectedLines.length ? expectedLines[i] : null;
    const actLine = i < actualLines.length ? actualLines[i] : null;
    const lineMatches = expLine === actLine;
    if (!lineMatches && firstDiffLine === null) firstDiffLine = i + 1;
    lines.push({ index: i + 1, predicted: expLine, actual: actLine, matches: lineMatches });
  }

  return {
    matches: firstDiffLine === null,
    expected: expectedText,
    actual: actualText,
    firstDiffLine,
    lines,
  };
}

export function extractExceptionType(result) {
  const trace = Array.isArray(result?.trace) ? result.trace : [];
  for (let i = trace.length - 1; i >= 0; i--) {
    if (trace[i]?.event === "exception" && trace[i]?.exception?.type) {
      return trace[i].exception.type;
    }
  }
  const errorText = String(result?.error ?? "").trim();
  if (!errorText) return null;
  const lines = errorText.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const lastLine = lines[lines.length - 1] || "";
  const match = lastLine.match(/^([A-Za-z_][\w.]*)(?::|$)/);
  return match ? match[1] : "Error";
}

export function finalVariables(resultOrTrace) {
  if (Array.isArray(resultOrTrace)) {
    const last = resultOrTrace[resultOrTrace.length - 1];
    return last?.variables ? { ...last.variables } : {};
  }
  if (resultOrTrace?.variables && typeof resultOrTrace.variables === "object") {
    return { ...resultOrTrace.variables };
  }
  const trace = Array.isArray(resultOrTrace?.trace) ? resultOrTrace.trace : [];
  const last = trace[trace.length - 1];
  return last?.variables ? { ...last.variables } : {};
}

export function finalRefs(resultOrTrace) {
  const trace = Array.isArray(resultOrTrace)
    ? resultOrTrace
    : Array.isArray(resultOrTrace?.trace)
      ? resultOrTrace.trace
      : [];
  const last = trace[trace.length - 1];
  return last?.refs && typeof last.refs === "object" ? { ...last.refs } : {};
}

export function findVariableHistory(trace, variableName) {
  if (!Array.isArray(trace) || !variableName) return [];
  const history = [];
  for (let i = 0; i < trace.length; i++) {
    const step = trace[i];
    if (!step || typeof step !== "object") continue;
    const hasVar = Object.prototype.hasOwnProperty.call(step.variables || {}, variableName);
    const wasChanged = Array.isArray(step.changed) && step.changed.includes(variableName);
    if (hasVar && (wasChanged || history.length === 0)) {
      history.push({
        stepIndex: i,
        line: step.line,
        func: step.func ?? "<module>",
        event: step.event ?? "line",
        value: step.variables[variableName],
        ref: step.refs?.[variableName] ?? null,
        changed: wasChanged,
      });
    }
  }
  return history;
}

export function aliasGroups(refs = {}) {
  const byId = new Map();
  for (const [name, id] of Object.entries(refs || {})) {
    if (!id) continue;
    if (!byId.has(id)) byId.set(id, []);
    byId.get(id).push(name);
  }
  const groups = [];
  for (const [id, names] of byId.entries()) {
    if (names.length >= 2) groups.push({ id, names: [...names].sort() });
  }
  return groups;
}

export function refPartitionSignature(refs = {}) {
  const byId = new Map();
  for (const [name, id] of Object.entries(refs || {})) {
    if (!id) continue;
    if (!byId.has(id)) byId.set(id, []);
    byId.get(id).push(name);
  }
  const classes = [...byId.values()].map((names) => names.sort().join(",")).sort();
  return classes.join("|");
}

export function diffTraceStep(previousStep, currentStep) {
  if (!currentStep) {
    return {
      added: [],
      removed: [],
      valueChanged: [],
      rebound: [],
      changed: [],
      aliasedGroups: [],
      stdoutDelta: "",
    };
  }
  const prevVars = previousStep?.variables || {};
  const currVars = currentStep.variables || {};
  const prevRefs = previousStep?.refs || {};
  const currRefs = currentStep.refs || {};

  const added = [];
  const removed = [];
  const valueChanged = [];
  const rebound = [];

  for (const key of Object.keys(currVars)) {
    if (!Object.prototype.hasOwnProperty.call(prevVars, key)) {
      added.push(key);
      continue;
    }
    if (prevVars[key] !== currVars[key]) valueChanged.push(key);
    if ((prevRefs[key] ?? null) !== (currRefs[key] ?? null)) rebound.push(key);
  }
  for (const key of Object.keys(prevVars)) {
    if (!Object.prototype.hasOwnProperty.call(currVars, key)) {
      removed.push(key);
    }
  }

  const changedSet = new Set([
    ...(Array.isArray(currentStep.changed) ? currentStep.changed : []),
    ...added,
    ...valueChanged,
    ...rebound,
  ]);

  return {
    added,
    removed,
    valueChanged,
    rebound,
    changed: [...changedSet],
    aliasedGroups: aliasGroups(currRefs),
    stdoutDelta: typeof currentStep.stdout === "string" ? currentStep.stdout : "",
  };
}

export function comparePrediction(prediction = {}, result = {}) {
  const safePrediction = prediction && typeof prediction === "object" ? prediction : {};
  const trace = Array.isArray(result?.trace) ? result.trace : [];
  const actualVars = finalVariables(result);
  const actualRefs = finalRefs(result);
  const actualException = extractExceptionType(result);

  let checkedDimensions = 0;
  let stdout = null;
  let exception = null;
  const variables = [];
  const aliases = [];
  const mismatches = [];

  if (safePrediction.exceptionType !== undefined) {
    checkedDimensions++;
    const expectedExc =
      safePrediction.exceptionType === null ||
      safePrediction.exceptionType === "" ||
      safePrediction.exceptionType === "none"
        ? null
        : String(safePrediction.exceptionType).trim();
    const matchesExc = expectedExc === actualException;
    exception = { predicted: expectedExc, actual: actualException, matches: matchesExc };
    if (!matchesExc) {
      mismatches.push({
        kind: "exception",
        predicted: expectedExc,
        actual: actualException,
        message: actualException
          ? `Expected ${expectedExc || "no exception"}, but ${actualException} was raised.`
          : `Expected ${expectedExc}, but no exception was raised.`,
      });
    }
  } else if (result?.error) {
    // Unexpected runtime error counts as a divergence even if exception wasn't explicitly predicted.
    mismatches.push({
      kind: "exception",
      predicted: null,
      actual: actualException || "Error",
      message: `Execution stopped with ${actualException || "an error"} before matching your prediction.`,
    });
  }

  if (safePrediction.variables && typeof safePrediction.variables === "object") {
    for (const [name, rawPredicted] of Object.entries(safePrediction.variables)) {
      if (rawPredicted === undefined || rawPredicted === null || String(rawPredicted).trim() === "") {
        continue;
      }
      checkedDimensions++;
      const exists = Object.prototype.hasOwnProperty.call(actualVars, name);
      const actualVal = exists ? actualVars[name] : null;
      const matchesVar = exists && valuesMatch(rawPredicted, actualVal);
      const history = findVariableHistory(trace, name);
      const lastChange = history.length > 0 ? history[history.length - 1] : null;
      const entry = {
        name,
        predicted: String(rawPredicted).trim(),
        actual: actualVal,
        missing: !exists,
        matches: matchesVar,
        lastChange,
      };
      variables.push(entry);
      if (!matchesVar) {
        const where = lastChange ? ` (last changed on line ${lastChange.line} in ${lastChange.func})` : "";
        mismatches.push({
          kind: "variable",
          name,
          predicted: entry.predicted,
          actual: entry.actual,
          line: lastChange?.line ?? null,
          stepIndex: lastChange?.stepIndex ?? null,
          message: exists
            ? `Predicted ${name} = ${entry.predicted}, actual ${name} = ${entry.actual}${where}.`
            : `Predicted ${name} = ${entry.predicted}, but ${name} was not defined at the end of the run.`,
        });
      }
    }
  }

  if (Array.isArray(safePrediction.aliasPairs)) {
    for (const pair of safePrediction.aliasPairs) {
      const nameA = pair?.a ?? pair?.nameA;
      const nameB = pair?.b ?? pair?.nameB;
      const predictedAliased = pair?.sameObject ?? pair?.aliased;
      if (!nameA || !nameB || typeof predictedAliased !== "boolean") continue;
      checkedDimensions++;
      const refA = actualRefs[nameA] ?? null;
      const refB = actualRefs[nameB] ?? null;
      const actualAliased = Boolean(refA && refB && refA === refB);
      const matchesAlias = actualAliased === predictedAliased;
      const entry = { nameA, nameB, predicted: predictedAliased, actual: actualAliased, refA, refB, matches: matchesAlias };
      aliases.push(entry);
      if (!matchesAlias) {
        mismatches.push({
          kind: "alias",
          nameA,
          nameB,
          predicted: predictedAliased,
          actual: actualAliased,
          message: actualAliased
            ? `${nameA} and ${nameB} actually reference the same mutable object (${refA}).`
            : `${nameA} and ${nameB} actually reference different objects (${refA ?? "immutable"} vs ${refB ?? "immutable"}).`,
        });
      }
    }
  }

  if (safePrediction.output !== undefined && safePrediction.output !== null) {
    checkedDimensions++;
    stdout = diffStdout(safePrediction.output, result?.output ?? "");
    if (!stdout.matches) {
      const firstLine = stdout.firstDiffLine;
      const lineDiff = firstLine ? stdout.lines[firstLine - 1] : null;
      mismatches.push({
        kind: "stdout",
        firstDiffLine: firstLine,
        predicted: lineDiff?.predicted ?? stdout.expected,
        actual: lineDiff?.actual ?? stdout.actual,
        message: firstLine
          ? `Output differed on line ${firstLine}: predicted ${JSON.stringify(lineDiff.predicted ?? "(none)")}, got ${JSON.stringify(lineDiff.actual ?? "(none)")}.`
          : `Output differed from your prediction.`,
      });
    }
  }

  const firstMismatch = mismatches[0] || null;
  const matches = checkedDimensions > 0 && mismatches.length === 0;
  let summary;
  if (checkedDimensions === 0) {
    summary = firstMismatch
      ? firstMismatch.message
      : "No prediction values were provided to compare.";
  } else if (matches) {
    summary = "Your prediction matched every checked value.";
  } else {
    summary = firstMismatch.message;
  }

  return {
    matches,
    checkedDimensions,
    stdout,
    variables,
    aliases,
    exception,
    mismatches,
    firstMismatch,
    summary,
  };
}

function normalizedScopeMap(variables = {}) {
  const result = {};
  for (const [key, value] of Object.entries(variables || {})) {
    result[key] = normalizeRepr(value);
  }
  return result;
}

export function findFirstDivergence(expectedTrace, actualTrace) {
  const expected = Array.isArray(expectedTrace) ? expectedTrace : [];
  const actual = Array.isArray(actualTrace) ? actualTrace : [];
  const limit = Math.min(expected.length, actual.length);

  for (let i = 0; i < limit; i++) {
    const exp = expected[i] || {};
    const act = actual[i] || {};

    const checks = [
      ["event", exp.event ?? "line", act.event ?? "line"],
      ["func", exp.func ?? "<module>", act.func ?? "<module>"],
      ["line", exp.line ?? null, act.line ?? null],
      ["exception", exp.exception?.type ?? null, act.exception?.type ?? null],
      ["returnValue", exp.returnValue == null ? null : normalizeRepr(exp.returnValue), act.returnValue == null ? null : normalizeRepr(act.returnValue)],
      ["stdout", exp.stdout ?? "", act.stdout ?? ""],
    ];

    for (const [field, expVal, actVal] of checks) {
      if (expVal !== actVal) {
        return {
          matches: false,
          index: i,
          field,
          expected: expVal,
          actual: actVal,
          expectedStep: exp,
          actualStep: act,
          message: `Step ${i + 1} diverged on ${field}: expected ${JSON.stringify(expVal)}, got ${JSON.stringify(actVal)}.`,
        };
      }
    }

    const expVars = normalizedScopeMap(exp.variables);
    const actVars = normalizedScopeMap(act.variables);
    const varNames = new Set([...Object.keys(expVars), ...Object.keys(actVars)]);
    for (const name of [...varNames].sort()) {
      if (expVars[name] !== actVars[name]) {
        return {
          matches: false,
          index: i,
          field: `variables.${name}`,
          expected: expVars[name] ?? null,
          actual: actVars[name] ?? null,
          expectedStep: exp,
          actualStep: act,
          message: `Step ${i + 1} diverged on variable ${name}: expected ${expVars[name] ?? "(unset)"}, got ${actVars[name] ?? "(unset)"}.`,
        };
      }
    }

    if (exp.refs && act.refs) {
      const expSig = refPartitionSignature(exp.refs);
      const actSig = refPartitionSignature(act.refs);
      if (expSig !== actSig) {
        return {
          matches: false,
          index: i,
          field: "refs",
          expected: expSig,
          actual: actSig,
          expectedStep: exp,
          actualStep: act,
          message: `Step ${i + 1} diverged on object aliasing: expected [${expSig}], got [${actSig}].`,
        };
      }
    }
  }

  if (expected.length !== actual.length) {
    return {
      matches: false,
      index: limit,
      field: "length",
      expected: expected.length,
      actual: actual.length,
      expectedStep: expected[limit] ?? null,
      actualStep: actual[limit] ?? null,
      message: `Trace length diverged at step ${limit + 1}: expected ${expected.length} steps, got ${actual.length}.`,
    };
  }

  return {
    matches: true,
    index: -1,
    field: null,
    expected: null,
    actual: null,
    expectedStep: null,
    actualStep: null,
    message: "Traces matched at every step.",
  };
}
