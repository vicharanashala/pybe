# Change Log — Midnight Archive Submission

## Summary

Created the complete standalone interactive PyBe case study **Midnight Archive — The Missing Records Mystery** inside `new-pr-submissions/midnight-archive-json-csv/`. No files outside this submission folder were modified.

## Files Added / Populated

All seven required files in `new-pr-submissions/midnight-archive-json-csv/`:

1. `index.html` — Semantic shell with top navigation bar, progress indicator, landing briefing, objectives grid, chapter dossier, workspace sidebar, chapter content host, and footer.
2. `styles.css` — Self-contained dark archive theme (deep navy/charcoal surfaces, restrained gold accents, readable typography, syntax highlight tokens, responsive desktop/mobile breakpoints).
3. `app.js` — Complete seven-chapter curriculum data, lightweight local Python syntax highlighter, comment stripper, delimiter checker, interactive tabbed inspection labs, deterministic local rule-based validators, hints, solution drawer, `localStorage` persistence, and keyboard/accessibility support.
4. `README.md` — Project overview, objectives, chapter breakdown, features, technology stack, local running instructions, and limitations.
5. `product.md` — Product specification, target learners, problem statement, proposed solution, core features, and expected outcomes.
6. `context.md` — Educational context, concept coverage, progression rationale, pedagogical decisions, and technical constraints.
7. `change.md` — This changelog summarizing files, features, validation, and limitations.

## Features Implemented

- Landing view with narrative hook, six learning objectives, chapter cards, Start/Resume controls, and explicit offline validation notice.
- Full 7-chapter interactive flow covering serialization basics, `json.loads()`, `json.dumps()`, `json.dump()` / `json.load()` with `with open()`, `csv.reader()` / `csv.writer()` with `newline=""`, `json.JSONDecodeError` handling with `try`/`except`, and a combined final recovery challenge.
- Tabbed inspection labs in Chapters 1–6.
- Interactive Python exercise editors with Tab indentation, draft autosave, starter reset, hint toggle, reference solution drawer with "Load into Editor", and specific feedback.
- Progress bar and completion badges across landing cards and sidebar navigation.
- Responsive collapsible sidebar menu on mobile viewports.

## Validation Performed

- Syntax check on `app.js` using Node (`node --check`).
- Verification of all HTML/CSS/JS local references inside `index.html`.
- Automated unit checks on Chapter 1–7 exercise validators (verifying both passing reference solutions and representative failing inputs).
- Headless repository test suite (`npm test`) run to confirm existing PyBe checks remain unaffected.
- `git status` and `git diff` checked to confirm no unrelated files were modified.

## Known Limitations

- Exercise checking uses local rule-based static validation rather than a live Python interpreter (clearly disclosed in the UI and documentation).
- Not registered in `shared/lesson-registry.json` or `library/catalog.json`, as required for intake submissions awaiting mentor review.
- Proposed topic (`JSON & CSV serialization`) still requires mentor review/approval before promotion into `case-studies/`.
