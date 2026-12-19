# Integration contract — for PyBe maintainers

Status: **intake candidate; native migration not completed.** The actual shared React player and shared runner files are not available in the working environment. The public repository README and registry were consulted; no upstream registry or catalog is modified. This directory defines study-owned interfaces to reduce migration work, not official PyBe APIs.

## Source of truth

`../src/lesson-content.js` and `../src/mission-content.js` contains the nine lessons, examples, and coding prompts. `../polish.js` contains transfer exercises. `authored-lessons.json` is a deterministic export of those data; the export includes educator reference solutions, so do not present the JSON as a hidden test store. Regenerate with `npm run export:lessons`. The interactive behavior remains in the original JavaScript, SVG, and CSS files; it is not encoded completely by the JSON.

## Python boundary

`shared-python.mjs` exposes `loadSources`, `buildProgram`, and `createExecutor`. Wire the **actual** shared worker through a thin callback that maps the native runner's result to `{stdout: string}`. Pass the authored Python module sources from `loadSources()` (or the host's asset loader). A single request builds a Python program with the four authored modules, calls `request_router.evaluate_request`, and prints one JSON object. It works with both activity operations and code exercises. No private HTTP endpoint or separate browser worker is needed in host mode. This callback must run only in the maintainer-approved isolated shared runner, with cancellation, time and resource limits. The program initializes trusted packaged modules, not learner-provided module text. Learner code is passed as data to the guided AST interpreter, not executed with Python exec. Do not use this adapter as a public server-side execution service. The fixtures use CPython on trusted authored programs only. The actual PyBe runner result format, scope and security boundary must be checked against the checkout.

## Preview-host contract

The standalone interface can be mounted for integration testing with a host object supplied before `runtime-adapter.js`:

```js
window.MailroomHost = {
  execute: executeViaSharedWorker,
  readProgress: readPreloadedStudySnapshot,
  writeProgress: persistStudySnapshot
};
```

These names are study-side placeholders, not imports from PyBe. `readProgress(studyId)` synchronously returns a preloaded plain object whose allowed keys are `mailroomVisited`, `mailroomLastChapter` and `mailroomStudio`, with string values. `writeProgress(studyId, snapshot)` synchronously updates the shared store/cache; durable persistence and error handling belong to the host. `mailroomStudio` contains last chapter, stage, drafts and completed coding missions. The host must validate/normalize persisted learner data and scope it to the current learner/study. With the host object present, no private HTTP calls or private learning-progress storage are used by the adapter. Visual preferences (snow/light) are separate from learning progress. The local aggregate coding-completion label is suppressed in host mode. An incomplete host object is rejected instead of silently falling back to the private runner. Return learner errors as structured `{error: string, passed: false}` results; reject the callback promise for transport/runner unavailability. The study does not retry a failed host request with local Python or emulate a result. A successful coding assessment requires a boolean `passed` and a nonempty array of checks whose boolean `ok` values agree with it.

## Native UI migration

Use the actual shared Story/Play/Discover/Learn/Code player components; map the authored data using the real schemas. Keep the illustrated activity as a study-specific component with an isolated style boundary. Reuse native navigation, coding feedback, progress and cancellation; do not embed the complete standalone header/toolbar as a second player. Keep the original sources here as the contribution record. Do not create a registry entry until review/promotion instructions call for it.

## Verification

Run `npm run test:all` inside this study. It verifies authored source export freshness, all nine missions, invalid regex and Unicode behavior, host-only progress and runtime transport, and standalone compatibility. It does not verify actual PyBe integration. On a real checkout, run upstream `npm run catalog`, `npm test` and `npm run test:browser` following maintainer instructions and add native walkthrough coverage. See `../SUBMISSION_CHECKLIST.md`.

## Review hardening
Saved chapter and stage values, completion IDs and drafts are normalized at the study boundary. In hosted mode the separate sidebar progress count is hidden. The optional synchronous `cancel(studyId)` hook must cancel the underlying shared worker before accepting another execution; without it the adapter keeps the request busy until it settles. Host persistence must be synchronous at this boundary; failures throw and do not commit to the adapter cache. Real asynchronous host stores need their own explicit acknowledgment/error handling. See `../REVIEW_STATUS.md` for verified scope and remaining upstream work.
