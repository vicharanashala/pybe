import { test } from "node:test";
import assert from "node:assert/strict";
import {
  normalizeRepr,
  valuesMatch,
  diffStdout,
  comparePrediction,
  diffTraceStep,
  findFirstDivergence,
  aliasGroups,
} from "../library/learning/trace-diff.mjs";
import {
  HINT_TIERS,
  hintTierForAttempt,
  synthesizeHintLadder,
  resolveLadderHint,
  getHintForAttempt,
} from "../shared/hint-ladder.mjs";
import {
  WORKBENCH_STORAGE_KEY,
  evidenceKey,
  emptyEvidence,
  readEvidence,
  saveEvidence,
  recordPredictionEvidence,
  recordHintEvidence,
  recordFadingEvidence,
  recordDebugEvidence,
  recordTraceEvidence,
  summarizeEvidence,
  clearEvidence,
} from "../shared/learning-evidence.mjs";
import { cancelPython, runPython } from "../library/learning/python-client.mjs";
import { THINK_ALOUD_STEPS, localDebugGuide } from "../shared/story-debugging.mjs";
import {
  BUG_HUNTER_STUDY_ID,
  CONCEPT_TO_BUG_TAGS,
  matchBugsForConcept,
} from "../shared/bug-concept-map.mjs";
import { readFile } from "node:fs/promises";
import http from "node:http";

function memoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => {
      map.set(k, String(v));
    },
    removeItem: (k) => {
      map.delete(k);
    },
    raw: (k) => map.get(k),
  };
}

test("trace-diff normalizes Python repr formatting without conflating types or case", () => {
  assert.equal(normalizeRepr('"hello"'), "'hello'");
  assert.equal(normalizeRepr("[1,2,  3]"), "[1, 2, 3]");
  assert.equal(valuesMatch('"hi"', "'hi'"), true);
  assert.equal(valuesMatch("{'a':1,'b':2}", "{'a': 1, 'b': 2}"), true);
  assert.equal(valuesMatch("42", "'42'"), false);
  assert.equal(valuesMatch("true", "True"), false);
  assert.equal(valuesMatch("1", "True"), false);
});

test("diffStdout handles CRLF and reports the exact first diverging line", () => {
  const ok = diffStdout("a\r\nb\r\n", "a\nb\n");
  assert.equal(ok.matches, true);
  assert.equal(ok.firstDiffLine, null);

  const bad = diffStdout("1\n2\n3", "1\n9\n3");
  assert.equal(bad.matches, false);
  assert.equal(bad.firstDiffLine, 2);
  assert.equal(bad.lines[1].predicted, "2");
  assert.equal(bad.lines[1].actual, "9");
});

test("comparePrediction catches variable, alias, exception, and stdout divergences", () => {
  const result = {
    output: "10\n",
    error: null,
    variables: { total: "10", xs: "[1, 2]", ys: "[1, 2]", zs: "[1, 2]" },
    trace: [
      { event: "line", line: 1, func: "<module>", variables: { total: "0" }, refs: {}, changed: ["total"], stdout: "" },
      { event: "line", line: 2, func: "<module>", variables: { total: "10", xs: "[1, 2]" }, refs: { xs: "h1" }, changed: ["total", "xs"], stdout: "" },
      { event: "return", line: 3, func: "<module>", variables: { total: "10", xs: "[1, 2]", ys: "[1, 2]", zs: "[1, 2]" }, refs: { xs: "h1", ys: "h1", zs: "h2" }, changed: ["ys", "zs"], stdout: "10\n" },
    ],
  };

  const matched = comparePrediction(
    {
      output: "10",
      variables: { total: "10", xs: "[1,2]" },
      aliasPairs: [
        { a: "xs", b: "ys", sameObject: true },
        { a: "xs", b: "zs", sameObject: false },
      ],
    },
    result,
  );
  assert.equal(matched.matches, true);
  assert.equal(matched.checkedDimensions, 5);
  assert.equal(matched.firstMismatch, null);

  const diverged = comparePrediction(
    {
      output: "5",
      variables: { total: "5" },
      aliasPairs: [{ a: "xs", b: "zs", sameObject: true }],
    },
    result,
  );
  assert.equal(diverged.matches, false);
  assert.equal(diverged.firstMismatch.kind, "variable");
  assert.equal(diverged.firstMismatch.line, 2);
  assert.equal(diverged.mismatches.length, 3);

  const empty = comparePrediction({}, result);
  assert.equal(empty.checkedDimensions, 0);
  assert.equal(empty.matches, false);

  const crashed = comparePrediction(
    { output: "10" },
    { output: "", error: "Traceback...\nZeroDivisionError: division by zero", variables: {}, trace: [] },
  );
  assert.equal(crashed.matches, false);
  assert.equal(crashed.firstMismatch.kind, "exception");
  assert.equal(crashed.firstMismatch.actual, "ZeroDivisionError");
});

test("diffTraceStep tracks additions, removals, rebinds, and alias groups", () => {
  const prev = {
    variables: { a: "[1]", b: "[1]", old: "9" },
    refs: { a: "h1", b: "h1" },
    changed: [],
    stdout: "",
  };
  const curr = {
    variables: { a: "[1]", b: "[1]", c: "3" },
    refs: { a: "h2", b: "h1" },
    changed: ["a", "c"],
    stdout: "ok\n",
  };
  const diff = diffTraceStep(prev, curr);
  assert.deepEqual(diff.added, ["c"]);
  assert.deepEqual(diff.removed, ["old"]);
  assert.deepEqual(diff.rebound, ["a"]);
  assert.equal(diff.stdoutDelta, "ok\n");
  assert.deepEqual(aliasGroups({ x: "h1", y: "h1", z: "h2" }), [{ id: "h1", names: ["x", "y"] }]);
});

test("findFirstDivergence compares aliasing structurally regardless of synthetic ID labels", () => {
  const expected = [
    { event: "line", line: 1, func: "<module>", variables: { a: "[1]", b: "[1]" }, refs: { a: "h1", b: "h1" }, stdout: "" },
  ];
  const sameStructure = [
    { event: "line", line: 1, func: "<module>", variables: { a: "[1]", b: "[1]" }, refs: { a: "h9", b: "h9" }, stdout: "" },
  ];
  const brokenAlias = [
    { event: "line", line: 1, func: "<module>", variables: { a: "[1]", b: "[1]" }, refs: { a: "h1", b: "h2" }, stdout: "" },
  ];
  assert.equal(findFirstDivergence(expected, sameStructure).matches, true);
  const diff = findFirstDivergence(expected, brokenAlias);
  assert.equal(diff.matches, false);
  assert.equal(diff.index, 0);
  assert.equal(diff.field, "refs");
});

test("hint-ladder escalates deterministically through all four tiers even without authored hints", () => {
  assert.deepEqual(HINT_TIERS, ["concept", "syntax", "example", "explanation"]);
  assert.equal(hintTierForAttempt(0), null);
  assert.equal(hintTierForAttempt(1), "concept");
  assert.equal(hintTierForAttempt(2), "syntax");
  assert.equal(hintTierForAttempt(3), "example");
  assert.equal(hintTierForAttempt(4), "explanation");
  assert.equal(hintTierForAttempt(9), "explanation");

  const token = { value: "for i in range(100)" };
  const ctx = {
    chosenToken: { value: "for i on range(100)", hint: "Python uses `in`, not `on`." },
    codeTemplate: "_____:\n    print('Happy Birthday!')",
    blankIndex: 0,
  };
  assert.equal(getHintForAttempt(token, 0, ctx), "");

  const h1 = resolveLadderHint(token, 1, ctx);
  const h2 = resolveLadderHint(token, 2, ctx);
  const h3 = resolveLadderHint(token, 3, ctx);
  const h4 = resolveLadderHint(token, 4, ctx);

  assert.equal(h1.tier, "concept");
  assert.equal(h1.revealed, false);
  assert.ok(h1.text.includes("Python uses `in`, not `on`."));
  assert.ok(!h1.text.includes("The token is:"));

  assert.equal(h2.tier, "syntax");
  assert.equal(h2.revealed, false);
  assert.ok(!h2.text.includes("for i in range(100)"));

  assert.equal(h3.tier, "example");
  assert.equal(h3.revealed, false);
  assert.ok(!h3.text.includes("for i in range(100)"));

  assert.equal(h4.tier, "explanation");
  assert.equal(h4.revealed, true);
  assert.ok(h4.text.endsWith("The token is: for i in range(100)"));

  // Plain identifier token should not leak before tier 4 either.
  const idToken = { value: "index" };
  const idCtx = {
    chosenToken: { value: "trophy", hint: "You want the position, not the value." },
    codeTemplate: 'print("Found trophy at index:", _____)',
    blankIndex: 0,
  };
  assert.equal(resolveLadderHint(idToken, 1, idCtx).revealed, false);
  assert.equal(resolveLadderHint(idToken, 2, idCtx).revealed, false);
  assert.equal(resolveLadderHint(idToken, 3, idCtx).revealed, false);
  assert.ok(resolveLadderHint(idToken, 4, idCtx).text.includes("The token is: index"));

  // Authored tiers are preserved verbatim.
  const authored = synthesizeHintLadder({
    value: "for",
    hints: { concept: "Custom concept", syntax: "Custom syntax" },
  });
  assert.equal(authored.concept, "Custom concept");
  assert.equal(authored.syntax, "Custom syntax");
  assert.equal(authored.authored.concept, true);
  assert.equal(authored.authored.example, false);
  assert.ok(authored.example.length > 0);
  assert.ok(authored.explanation.length > 0);
});

test("learning-evidence uses separate pybe-workbench-v1 store and strips all reward fields", () => {
  assert.equal(WORKBENCH_STORAGE_KEY, "pybe-workbench-v1");
  assert.equal(evidenceKey(), "pybe-workbench-v1");
  assert.equal(evidenceKey("loops"), "pybe-workbench-v1:loops");

  const storage = memoryStorage();
  storage.setItem(
    WORKBENCH_STORAGE_KEY,
    JSON.stringify({
      version: 1,
      xp: 999,
      points: 500,
      stars: 3,
      badges: ["hero"],
      rank: 1,
      leaderboard: [],
      predictions: {
        l1_c1: { attempts: 2, matched: 1, diverged: 1, lastMatched: false, lastCheckedAt: "2026-12-24T00:00:00Z", points: 100 },
        __proto__: { evil: true },
      },
    }),
  );

  const loaded = readEvidence(storage);
  assert.equal("xp" in loaded, false);
  assert.equal("points" in loaded, false);
  assert.equal("stars" in loaded, false);
  assert.equal("badges" in loaded, false);
  assert.equal("rank" in loaded, false);
  assert.equal("leaderboard" in loaded, false);
  assert.equal("points" in loaded.predictions.l1_c1, false);
  assert.equal(loaded.predictions.l1_c1.attempts, 2);

  recordPredictionEvidence(storage, "l1_c1", { matched: true, now: "2026-12-24T01:00:00Z" });
  recordHintEvidence(storage, "l1_c1", { tier: 2, revealed: false });
  recordHintEvidence(storage, "l1_c1", { tier: 4, revealed: true });
  recordFadingEvidence(storage, "l1_c1", { mode: "faded", completed: true, now: "2026-12-24T01:05:00Z" });
  recordDebugEvidence(storage, "bug-1", { stepReached: 4, incrementAttempt: true, now: "2026-12-24T01:10:00Z" });
  recordDebugEvidence(storage, "bug-1", { stepReached: 6, completed: true, now: "2026-12-24T01:12:00Z" });
  recordTraceEvidence(storage, "l1_c1", { stepsInspected: 12, truncated: false, now: "2026-12-24T01:15:00Z" });

  const persisted = storage.raw(WORKBENCH_STORAGE_KEY);
  for (const forbidden of ["xp", "points", "stars", "badges", "leaderboard", "rank"]) {
    assert.ok(!persisted.includes(forbidden), `unexpected reward field ${forbidden}`);
  }

  const summary = summarizeEvidence(readEvidence(storage));
  assert.deepEqual(summary, {
    predictionsAttempted: 3,
    predictionMatchCount: 2,
    predictionDivergenceCount: 1,
    hintsUsed: 2,
    itemsRevealed: 1,
    fadedCompletions: 1,
    debugCompleted: 1,
    tracesRun: 1,
  });

  // Defensive failure handling when storage throws or contains corrupt JSON.
  const denied = {
    getItem() {
      throw new Error("blocked");
    },
    setItem() {
      throw new Error("blocked");
    },
    removeItem() {
      throw new Error("blocked");
    },
  };
  assert.deepEqual(readEvidence(denied), emptyEvidence());
  assert.equal(saveEvidence(denied, emptyEvidence()), false);
  assert.equal(clearEvidence(denied), false);

  storage.setItem(WORKBENCH_STORAGE_KEY, "{not valid json");
  assert.deepEqual(readEvidence(storage), emptyEvidence());
  assert.equal(clearEvidence(storage), true);
  assert.deepEqual(readEvidence(storage), emptyEvidence());
});

test("python-client forwards clamped maxSteps and includes truncated: false on fallbacks", async () => {
  const previous = globalThis.Worker;
  const posted = [];
  const workers = [];
  globalThis.Worker = class {
    constructor() {
      workers.push(this);
    }
    postMessage(message) {
      posted.push(message);
      this.message = message;
      queueMicrotask(() =>
        this.onmessage({ data: { id: message.id, status: "ready" } }),
      );
    }
    terminate() {
      this.terminated = true;
    }
  };
  try {
    const defaultRun = runPython("x = 1", { inspect: true });
    assert.equal(posted.at(-1).maxSteps, 250);
    const concurrent = await runPython("x = 2");
    assert.equal(concurrent.truncated, false);
    cancelPython();
    assert.equal((await defaultRun).truncated, false);

    const lowRun = runPython("x = 1", { inspect: true, maxSteps: 0 });
    assert.equal(posted.at(-1).maxSteps, 1);
    workers.at(-1).onmessage({
      data: {
        id: workers.at(-1).message.id,
        result: { output: "", error: null, variables: {}, trace: [], truncated: true },
      },
    });
    assert.equal((await lowRun).truncated, true);

    const highRun = runPython("x = 1", { inspect: true, maxSteps: 99999 });
    assert.equal(posted.at(-1).maxSteps, 2000);
    workers.at(-1).onerror({ message: "boom" });
    assert.equal((await highRun).truncated, false);

    const boolRun = runPython("x = 1", { inspect: true, maxSteps: true, timeoutMs: 10 });
    assert.equal(posted.at(-1).maxSteps, 250);
    assert.equal((await boolRun).truncated, false);
  } finally {
    cancelPython();
    globalThis.Worker = previous;
  }
});

test("localDebugGuide returns a backward-compatible 6-step Think-Aloud debugging stepper", async () => {
  assert.equal(THINK_ALOUD_STEPS.length, 6);
  const challenge = {
    title: "Count Down",
    concepts: ["loops"],
    hints: ["Check whether the counter moves toward 0."],
    expectedLogic: "Print numbers from 3 down to 1.",
  };
  const guide = await localDebugGuide(
    challenge,
    "n = 3\nwhile n > 0:\n    print(n)\n",
    "Why does the loop never stop?",
  );
  assert.equal(guide.solved, false);
  assert.equal(guide.activeStep, 4);
  assert.equal(guide.steps.length, 6);
  assert.match(guide.message, /Local debugging guide for Count Down/);
  assert.match(guide.message, /loop condition/);

  const whyFailGuide = await localDebugGuide(
    challenge,
    "xs = [1]\nprint(xs[2])",
    "Why does the list index fail?",
  );
  assert.equal(whyFailGuide.activeStep, 4);
  assert.match(whyFailGuide.message, /Check the collection length/);

  const crashGuide = await localDebugGuide(
    challenge,
    "xs = [1]\nprint(xs[2])",
    "",
    { debugResult: { failedCase: { index: 1, type: "crash", rawError: "IndexError: list index out of range" } } },
  );
  assert.equal(crashGuide.activeStep, 2);
  assert.match(crashGuide.steps[1].guidance, /index that is out of range/);

  const passedGuide = await localDebugGuide(
    challenge,
    "print(1)",
    "",
    { debugResult: { success: true } },
  );
  assert.equal(passedGuide.activeStep, 6);
});

test("bug-concept-map covers all 54 verified bugs and /api/bugs returns matching entries", async () => {
  const db = JSON.parse(
    await readFile(
      new URL(
        "../case-studies/debugging-find-and-squash-the-bug/server/src/data/db.json",
        import.meta.url,
      ),
      "utf8",
    ),
  );
  const corrections = JSON.parse(
    await readFile(
      new URL(
        "../case-studies/debugging-find-and-squash-the-bug/client/src/debug-corrections.json",
        import.meta.url,
      ),
      "utf8",
    ),
  );
  const bank = db.debugChallenges.map((c, i) => ({ ...c, ...corrections[i] }));
  assert.equal(bank.length, 54);

  const reachableIds = new Set();
  for (const conceptId of Object.keys(CONCEPT_TO_BUG_TAGS)) {
    const matches = matchBugsForConcept(conceptId, bank);
    assert.ok(matches.length > 0, `expected bugs for concept ${conceptId}`);
    for (const bug of matches) reachableIds.add(bug.id);
  }
  assert.equal(reachableIds.size, 54, "every bug in the 54-bug bank should be reachable from a concept page");
  assert.deepEqual(matchBugsForConcept("threads", bank), []);
  assert.deepEqual(matchBugsForConcept("unknown", bank), []);

  const { server } = await import("../server.mjs");
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const port = server.address().port;
    const response = await new Promise((resolve, reject) => {
      http
        .get(`http://127.0.0.1:${port}/api/bugs?concept=lists`, (res) => {
          let body = "";
          res.setEncoding("utf8");
          res.on("data", (chunk) => (body += chunk));
          res.on("end", () => resolve({ status: res.statusCode, body }));
        })
        .on("error", reject);
    });
    assert.equal(response.status, 200);
    const payload = JSON.parse(response.body);
    assert.equal(payload.studyId, BUG_HUNTER_STUDY_ID);
    assert.equal(payload.concept, "lists");
    assert.equal(payload.bugs.length, 7);
    assert.ok(payload.bugs.every((b) => b.id && b.title && b.concepts.includes("lists")));
  } finally {
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(resolve));
  }
});
