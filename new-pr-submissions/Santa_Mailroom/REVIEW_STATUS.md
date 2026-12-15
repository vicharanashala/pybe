# Submission review status

## Error-handling revision
- Inspected the V5 Reviewer Summary archive: Pyodide and emulated Python results were already absent. No fallback or new execution capability has been introduced.
- Broken learner snippets now return an explicit `passed: false`; malformed assessment responses are rejected. Transport failure is displayed as Python unavailable.
- Fresh `npm run test:all`: 43 Python and 15 Node tests passed. Hosted-preview Chromium fixture passed syntax, undefined-name and invalid-pattern failures, runner unavailability without completion, all nine correct missions and progress persistence. The targeted keyboard walkthrough also passed. The fixture uses local CPython, not the actual PyBe host.
- No new native integration, manual accessibility, sandbox approval or learner-trial evidence is claimed.

## V5 targeted accessibility revision
- Corrected two sampled low-contrast text colors and added explicit per-envelope match/prediction feedback, mailbag progress announcements, focus restoration for rebuilt mailbag buttons and a stable animation toggle state.
- Chromium checks passed for accessible names of exposed standard controls in 45 chapter/stage views, and sampled opaque solid-background HTML text contrast across those views and welcome. These checks do not cover all controls, SVG, gradients, interaction states or actual assistive technology.
- Targeted keyboard and hosted-preview fixtures passed again. See `ACCESSIBILITY_REVIEW.md` for test scope and remaining manual checks.
- Upstream download retry failed with DNS resolution error. No native integration, security approval, learner evidence or contributor sign-off is claimed.

## V4 documentation cleanup
- Corrected archived runtime descriptions and retired test commands; historical verification records are explicitly marked as historical. Current test entry points use discovery. Added a regression check for documented explicit Python test-module references.
- Fresh `npm run test:all`: 41 Python tests and 12 Node tests passed, including the new documentation check. Browser fixtures were not rerun for this documentation-only revision.
- No runtime, lesson content, contributor approval, learner evidence or native integration changes in this revision.

## Current safety revision
- Removed optional unrestricted browser Python execution, including its worker and arbitrary-code executor. Both transports now use the guided request router. See `SECURITY_REVIEW.md`. This is not sandbox certification.
- Fresh `npm run test:all`: 41 Python tests and 11 Node contract tests passed. Hosted-preview fixture passed all nine coding missions, search and progress restore/save, with no page errors. Targeted keyboard fixture passed welcome, navigation, search, editor focus and execution, final review and flight. These are embedded Chromium fixtures with a local CPython subprocess bridge, not native PyBe tests.
- Contributor confirmation checklist added to `AUTHORS.md`; no confirmation, learner trials, screen-reader audit, or upstream integration is claimed.

## Earlier review response (prior revision)
- Feature-separated JavaScript and stylesheet files; authored export unchanged and verified. Largest former app section is 21.3 KB; largest CSS layer is 16.3 KB. Classic-script dependencies remain.
- README and package.json now agree on Node 20+. Explicit AI-assistance disclosure added; author attribution and course permission still require submitter confirmation.
- Keyboard changes: skip link, heading focus on entry/chapter navigation, visible focus outlines, named gate groups and result announcements. Tab and Shift+Tab now leave the editor; Alt+I indents.
- Fresh keyboard-only Chromium fixture passed welcome/start, chapter/stage selection, search prediction, editor indentation and exit in both directions, keyboard code execution, five-letter review and practice flight. See `scripts/test-keyboard.py`. No screen-reader test or full WCAG audit was performed.
- Fresh `npm run test:all`: 39 Python and 10 Node tests passed; all 9 hosted-preview coding missions passed. `npm install` and direct HTTP requests for nested JS/CSS assets and the Python API passed. Direct Chromium navigation to localhost was blocked by the environment, so UI testing used embedded HTML and a CPython subprocess bridge.

## Previously verified
- 39 Python regression tests and 10 Node integration-contract tests passed.
- Browser hosted-preview fixture: restored saved chapter/stage/draft; all nine trusted coding missions passed; literal letter search passed; shared-store fixture recorded progress; no page errors. Private HTTP and private learning-progress storage are blocked by this fixture. A local CPython subprocess supplies trusted test results, not the upstream worker or Pyodide.
- Added normalization for malformed saved progress and bounded draft lengths, rollback on synchronous host save failure, cancellation and late response rejection with a synchronous host cancellation hook.
- Standalone content, artwork, nine chapters and original activity sequence retained. The hosted preview hides its separate progress count.

## Repeat verification
From the study directory, run `npm install`, `npm run test:all` and `npm run dev`.
Optional browser fixtures: install Python Playwright and its Chromium browser, or set `PYBE_BROWSER_PATH` to installed Chromium; run `python scripts/test-host-preview.py` and `python scripts/test-keyboard.py`. This test uses only bundled reference solutions and fixed activity input. It is not a production runner.

## Actual upstream handoff
The upstream README and registry were inspected from the public repository on 13 December 2026. Direct checkout failed because github.com could not resolve in the execution environment. The current package remains an **intake candidate**, not a native PyBe study. No upstream files were altered. Run `npm run check:upstream -- <path-to-PyBe-checkout>` to confirm expected source directories and scripts and list relevant files. This read-only check is not integration certification.

Required before claiming native compatibility: bind the real shared Python worker (including synchronous cancellation acknowledgment or an appropriate async lifecycle adapter), the actual shared progress store, and native UI components; verify shared-player navigation and authored interactions; run the upstream catalog/tests/browser walkthroughs when maintainers require them. Do not register or promote the study prematurely. Confirm contributor credits and course disclosure requirements. Independent beginner testing and instructor review remain unperformed. No numerical score or acceptance is guaranteed.
