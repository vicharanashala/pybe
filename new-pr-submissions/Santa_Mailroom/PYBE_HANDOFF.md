# PyBe handoff — Santa's Christmas Mailroom

This package is a standalone authored case study. The exact PyBe API contracts and shared UI source have not been supplied. Do not register an invented entry point or replace the platform's shared infrastructure blindly.

## Submission layout

Copy the case-study files into `new-pr-submissions/regex-santas-christmas-mailroom/` in an actual checkout. Keep the original study code, art, tests, author credits and README together. Do not modify unrelated studies. The main standalone entry point is `index.html` served by `server.py` on loopback.

## Interfaces to replace with PyBe infrastructure after inspecting the checkout

| Standalone surface | Contract to preserve | Integration work |
|---|---|---|
| `api(payload)` in `src/play-renderer.js` | JSON operation, text, pattern, flags/replacement or extraction patterns; returns match values, Unicode spans and validation results | Run equivalent Python logic in the actual shared Python worker; retain spans and timeout/error handling. |
| `window.runMailroomCode(payload)` in `final.js` | `{op:'code',chapter,code}`; returns `checks`, `values`, `stdout`, `passed` or `error` | Use the platform's shared runner and authored assessment cases. Do not run the standalone server alongside PyBe in the integrated player. |
| `studio.js` progress and drafts | Chapter, stage, drafts and completed missions | Migrate to the existing shared progress system; preserve the authored sequence. |
| `showStage`, `go`, `scene`, `work`, `lesson` | Nine chapter sequence and five stages | Map to the shared lesson player UI while preserving visual interaction and learning content. |
| `styles/`, SVG symbols, `scenes.js`, `art.js`, `enchant.js`, `snow.js`, `final.js` | Local authored artwork, interaction and accessibility preferences | Scope the study styles and remove conflicting platform controls. |

## Acceptance checks before review

1. Verify local standalone tests with `python -m unittest -v test_mailroom test_request_router test_missions`.
2. Inspect the actual shared runtime, lesson registry and contribution requirements. Adapt the interfaces rather than guessing them.
3. Verify all 9 authored story paths, correct and incorrect inputs, alternative valid solutions, invalid patterns, worker cancellation, resume and keyboard operation within the integrated player.
4. Run the repository's documented catalog, tests and real-browser tests where appropriate. Keep new studies in the intake folder until reviewed; register/promote only per maintainers' instructions.
5. Preserve all existing content, avoid AI API calls, local scores, reward stars/badges, and keep visual snowfall explicitly decorative.
6. Ask actual beginner learners to try a new non-Christmas problem before and after the case study; record observations and revise confusing interactions. No actual learner outcomes are claimed here.

The provided `reference_solutions.json` is an educator test fixture, not evidence of an inaccessible or cryptographically hidden grading system. Tests are for formative feedback.

## Premier Classroom adapter (not a PyBe integration)

Both activity and guided coding requests now go through `window.MailroomRuntime.execute(payload)`. The default transport remains local HTTP. An actual platform adapter can define `window.MailroomHost = { execute: async (payload) => ... }` before `runtime-adapter.js` loads; this is an explicit study-side seam, not an assertion about the platform's public API. The host must supply its own execution limits, cancellation and isolation. `regex_core.evaluate` is transport-independent; `code_lab.run` evaluates chapter cases. Map these to the actual shared Python worker after reading the PyBe source, then replace standalone progress and UI as required. The unrestricted browser worker has been removed. `request_router.evaluate_request` dispatches all learner code to the guided AST interpreter; the host must still provide approved isolation and resource limits.

### Master Classroom batch operation

The additional `dispatch_batch` request accepts a list of 1–20 fictional letters and the same extraction-pattern dictionary as `dispatch`. It returns `records`, `formatMatched` and `needsReview`. The same `regex_core.evaluate` function processes each record. The focused review desk checks learner predictions against these results before enabling a fictional practice flight. Map the new operation alongside the other activity operations when adapting to the host runtime.

## Intake candidate update

The submission is now physically packaged at the required intake path. The study-owned adapter requires both execution and progress callbacks in host mode. See `integration/README.md` for the exact contract, authored JSON export, native UI mapping and limitations; this supersedes the earlier execute-only example above. All original design and standalone launch commands are retained. Do not claim native integration based on the contract fixtures.
