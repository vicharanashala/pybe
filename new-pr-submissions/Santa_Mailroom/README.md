# Santa's Christmas Mailroom — PyBe intake candidate

## Reviewer summary

**Concept:** Python regular expressions (`re`) · **Intended audience:** beginners who know basic Python · **Submitter:** Rithika R. (credits pending confirmation in `AUTHORS.md`).

**Purpose.** Learners help Santa process fictional international letters while discovering how patterns match, validate and extract text. Nine chapters follow Story → Play → Discover → Learn → Code. Activities progress from literal search and character classes to whole-field validation, capture groups, substitution and a final letter-review challenge. Transfer examples outside Christmas and new-input tests encourage generalization rather than memorization.

**Status:** standalone intake candidate at `new-pr-submissions/regex-santas-christmas-mailroom/`; not a native PyBe study or verified merge-ready contribution. The original scene-led interface and authored lesson data are included, with adapters prepared for migration. Do not register it in the reviewed catalog prematurely.

### Run and verify

Requirements: Node.js 20+, npm and Python 3.10+. From the study folder (the folder containing `package.json`):

```sh
npm install
npm run dev
```

Open http://localhost:5174. To choose a different port, run `npm run dev -- --port 5175`. Stop with Ctrl+C. The npm launcher starts the loopback Python server. No third-party npm or pip dependencies are required for standalone operation; optional web fonts use network downloads.

Run `npm run test:all` for automated regression and study-owned contract checks. The error-handling revision passed 43 Python tests, 15 Node tests, and the hosted-preview browser fixture, including broken-code and unavailable-runner scenarios. The targeted keyboard walkthrough also passed again. Accessible-name checks cover 45 chapter/stage views; sampled HTML text contrast covers welcome and those 45 views. These are not native integration or WCAG conformance tests. Browser checks require Playwright and Chromium (see below).

### Evidence and open requirements

| Area | Evidence / next step |
| --- | --- |
| Learning design | Nine authored lessons, generalized coding tasks and fictional data; see `EDUCATOR_REVIEW.md`. |
| Runtime safety | Restricted AST interpreter; unrestricted browser execution removed. Maintainer isolation and resource-limit approval still needed; see `SECURITY_REVIEW.md`. |
| Native PyBe integration | Adapters and content export prepared; actual worker, progress store and UI bindings and upstream tests pending. |
| Accessibility | Targeted automated and keyboard checks completed; manual screen-reader, zoom, text-spacing and broader WCAG review pending; see `ACCESSIBILITY_REVIEW.md`. |
| Learner outcomes | Trial protocol available in `LEARNER_TRIAL.md`; no learner sessions or effectiveness evidence collected. |
| Attribution | Substantial AI assistance disclosed in `AUTHORS.md`; submitter credits, course permission and disclosure sign-off pending. |

**Suggested demonstration:** predict a letter match in chapter 2, compare `search` and `fullmatch` in chapter 6, then inspect a final dispatch record and explain why uncertain information requires manual review.

**Start here for review:** this README for the overview; `REVIEW_STATUS.md` for dated test scope and open requirements; `SUBMISSION_CHECKLIST.md` for the maintainer handoff. The detailed documents are supporting evidence, not separate approval claims.

---

## Submission files

- `AUTHORS.md`: credits and AI-assistance disclosure.
- `SUBMISSION_CHECKLIST.md`: requirement-by-requirement status and proposed PR description.
- `integration/authored-lessons.json`: nine authored chapters exported for migration; reference solutions included for educators.
- `integration/shared-python.mjs`: reusable program-building adapter for an isolated existing worker.
- `integration/README.md`: precise host contract and native UI migration requirements.
- `scripts/test-integration.mjs`: trusted CPython and host-transport contract tests.

The original standalone scene design is preserved. In host mode, execution and learning progress use the supplied host callbacks. This is not a claim that the actual PyBe shared infrastructure has been wired or tested. See `SUBMISSION_CHECKLIST.md` before opening a PR.

---

## Learning sequence and operation


Story → Play → Discover → Learn → chapter-specific coding mission. Each chapter contains a Christmas example and generalized Python code. The Play activities send actual inputs and patterns to Python; SVG results are driven by returned match positions or values. The Code editor evaluates basic Python statements using a restricted AST interpreter with standard-library `re`, not arbitrary Python execution. Learner drafts, resume location and verified coding-mission completion are saved locally. Completion is descriptive, not a score or badge.

| Chapter | Hands-on activity | Learning goal |
| --- | --- | --- |
| 1 | Inspect regional mailbags | Recognize recurring fields across different letters |
| 2 | Search a stack of letters | Literal search, capitalization, mention versus intent |
| 3 | Choose scanner categories | Character escapes and Python match spans |
| 4 | Select tiles, check against Python | Character ranges, preserve non-matches |
| 5 | Construct a postal rule from tokens | Repetition, separators, country-specific formats |
| 6 | Predict and compare two gates | Search versus whole-field matching |
| 7 | Select introductions, extract wish slips | Alternation, capture groups, word boundaries |
| 8 | Choose a paper-repair operation | Substitution and structured list splitting |
| 9 | Process and review five letters | Integrate extraction, validation and review |

Advanced experiment controls remain available on Play for editable inputs and arbitrary learner-supplied regex patterns. Both controls submit requests to the same guided Python request boundary: the local CPython subprocess in standalone mode, or the supplied host callback in preview mode. No browser Python emulator or fallback is shipped. Discover adds a concept diagram and a transfer example outside Christmas. The local postal dictionary includes ten illustrative formats. No fixed gift catalogue or codes are required.

## Accuracy and accessibility

- Postal rules check simplified formats only. They do not verify a real address, country identity or delivery eligibility. Unknown countries and missing or conflicting fields require review. All extracted wish phrases are candidates, including statements that may not be genuine wishes.
- The original letter is preserved. Only explicitly structured lists should be split into separate items. Use fictional data.
- The snowfall switch persists locally; animation pause and reduced-motion support are available. Core station controls provide native buttons or inputs. A targeted keyboard-only fixture passed; full accessibility coverage and assistive-technology testing remain open. SVG effects are illustrative; actual output is available as text.
- The local HTTP server binds to loopback and runs requests in a two-second subprocess. It limits text and pattern lengths and reports invalid regex errors. The teaching runner supports basic assignments, conditionals, loops, selected built-ins and regular-expression functions; it is not a full Python runtime. The optional unrestricted browser Python mode has been removed in response to review. Both standalone and shared-runner adapter requests use the guided AST interpreter via `request_router.py`. Learner errors are displayed as errors and cannot pass an assessment. If the runtime cannot be reached or returns an invalid assessment response, the editor reports Python unavailable rather than substituting a result. Only a successful response with nonempty, consistent test checks can award completion. This is a reduction in execution capability, not a hardened sandbox or security certification. Do not expose this prototype as a public code execution service. See `SECURITY_REVIEW.md`.

## Reproduce browser checks

With Python Playwright and Chromium installed, run `python scripts/test-host-preview.py` and `python scripts/test-keyboard.py`. Set `PYBE_BROWSER_PATH` if using a separately installed Chromium binary. The fixtures use a local CPython subprocess and embedded HTML; they are not upstream PyBe or full network browser tests. V5 adds `python scripts/test-accessible-names.py` and `python scripts/test-text-contrast.py`. See `ACCESSIBILITY_REVIEW.md` for scope and remaining manual review.

## Source layout

See `SOURCE_MAP.md` for the ordered feature modules and style layers. Earlier release notes are preserved in `DEVELOPMENT_HISTORY.md`. Current verification and open requirements are in `REVIEW_STATUS.md`.
