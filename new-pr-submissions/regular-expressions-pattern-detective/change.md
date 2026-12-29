# Change Log — The Pattern Detective Submission

## Summary

Added the complete standalone interactive PyBe case study **The Pattern Detective — The Missing Pattern Mystery** inside `new-pr-submissions/regular-expressions-pattern-detective/`. No unrelated repository files were modified.

## Files Created

1. `index.html` — Semantic shell with header progress bar, landing hero, learning objectives, chapter grid, collapsible sidebar, workspace host, and footer.
2. `styles.css` — Self-contained dark forensics desk theme (slate/charcoal surfaces, amber brass & teal accents, responsive desktop/mobile layout, syntax highlight tokens).
3. `app.js` — Seven progressive regex chapters, original Case #407 narrative, Python syntax highlighter, live simulated regex scanner (`JS RegExp` with zero-length guard), progressive hints, reference solution drawer, editor `Tab`/`Enter` auto-indent, `localStorage` persistence, and honest rule-based + simulated validation.
4. `README.md` — Overview, comparison with *Akbar & Birbal’s Royal Word Hunt*, chapter breakdown, local run steps, and runtime limitations.
5. `product.md` — Product concept, target learners, problem statement, core features, and expected learning outcomes.
6. `context.md` — Educational rationale, progression, pedagogical decisions, and technical constraints.
7. `change.md` — This changelog.

## Validation Performed

- `node --check` syntax verification on `app.js`.
- Local asset reference and zero-external-URL verification across `index.html`, `styles.css`, and `app.js`.
- Automated Node verification harness testing all 7 chapter validators (starter code fails, reference solutions pass, and targeted common mistakes are rejected) plus `renderRegexHighlights()` behavior.
- `git status` and `git diff --stat` checked to confirm no unrelated files were modified.

## Known Limitations

- Live previews and mission checks use JavaScript `RegExp` simulation and deterministic rule inspection—not a live Python interpreter.
- Not registered in `shared/lesson-registry.json` or `library/catalog.json`, pending mentor review.
- Visually verifying responsive layout in a real browser is recommended prior to opening a PR.
