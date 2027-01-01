# The Missing Blueprint — A Python Type Hints Mystery

**Submission path:** `new-pr-submissions/python-type-hints-missing-blueprint/`  
**Topic:** Python Type Hints *(listed as **Pending · proposed** in `CONCEPT_COVERAGE.md` — awaiting mentor review and not yet registered in `shared/lesson-registry.json`)*  
**Entry point:** `index.html`

## Project Overview

*The Missing Blueprint — A Python Type Hints Mystery* is a standalone, offline-first interactive case study for the PyBe `new-pr-submissions/` workflow. Software architect Elena Vasquez has disappeared, leaving behind a working but damaged Civic Grid Python blueprint whose type annotations were stripped or corrupted. Across seven progressive chapters, learners restore variable hints, parameter types, return contracts, nested collections, union/optional types, and runtime safety guards.

## Learning Objectives

By completing all seven chapters, learners will be able to:

1. Explain what Python type hints are and why annotations improve readability, IDE support, and maintainability.
2. Write basic variable annotations (`name: str`, `sector_count: int`, `load_ratio: float`, `online: bool`).
3. Annotate function parameters, including multiple parameter types and default values (`urgent: bool = False`).
4. Add accurate return type annotations (`-> str`, `-> int`, `-> bool`, `-> None`).
5. Annotate collections (`list[...]`, `dict[...]`, `tuple[...]`, `set[...]`) and nested structures (`dict[str, list[int]]`).
6. Model union and optional types using `|` (Python 3.10+) and recognize `typing.Union` / `typing.Optional` equivalents.
7. Explain why type hints are not enforced at runtime and distinguish static type checking (`mypy`, `pyright`) from runtime `isinstance` validation.

## Chapter Breakdown

| Chapter | Title | Core Concepts | Exercise |
|---|---|---|---|
| 1 | The Unlabelled Blueprint | Variable annotations, readability, annotated vs. unannotated code | Annotate 4 grid config variables |
| 2 | Identify the Inputs | Parameter annotations, defaults (`param: type = val`) | Annotate `schedule_inspection(...)` |
| 3 | Predict the Output | Return annotations (`-> str`, `-> bool`, `-> None`) | Add return types to 3 helper functions |
| 4 | The Collection Registry | `list[...]`, `dict[...]`, `tuple[...]`, `set[...]`, nested types | Annotate `summarize_sensors(...)` |
| 5 | Conflicting Evidence | Union `int \| str`, Optional `str \| None`, `typing` equivalents | Annotate `find_blueprint_note(...)` |
| 6 | The False Safety Signal | Runtime non-enforcement, `isinstance` guard, static checkers | Add runtime `TypeError` guard to `compute_surge` |
| 7 | Restore the Blueprint | Combined capstone repair | Repair 3 damaged signatures (`parse_port`, `index_alerts`, `find_owner`) |

## Features

- **The Architect's Lost Blueprint** visual theme: deep navy/charcoal drafting grid with restrained cyan and electric-blue accents.
- Responsive desktop and mobile layout with collapsible chapter sidebar.
- Interactive Before/After comparison tabs in every chapter.
- Lightweight local Python syntax highlighter with dedicated color tokens for type names (`str`, `int`, `list`, `dict`, `Optional`, `Union`, etc.).
- Code editor with `Tab` 4-space indentation, `Enter` auto-indent, `localStorage` draft autosave, starter reset, **two-stage progressive hints**, and reference solution drawer.
- Specific, actionable validation feedback per requirement.
- Progress bar and completion badges with zero gamified points/stars/badges.
- Zero external libraries, CDNs, fonts, APIs, or model calls.

## Technology Stack

- Vanilla HTML5 (`index.html`)
- Vanilla CSS3 (`styles.css`)
- Vanilla JavaScript ES6+ (`app.js`)
- Browser `localStorage` for optional progress and draft persistence

## Running Instructions

No build step or package installation is required.

Option 1 — Open directly in a browser:

```powershell
Start-Process "new-pr-submissions/python-type-hints-missing-blueprint/index.html"
```

Option 2 — Serve locally:

```powershell
python -m http.server 8082 --directory new-pr-submissions/python-type-hints-missing-blueprint
```

Then open `http://localhost:8082` in your browser.

## Validation Approach

This standalone intake submission does not bundle Pyodide or invoke `mypy` / `pyright` or any backend Python server. PyBe's integrated browser Python worker (`shared/lesson-registry.json`) is used only for approved studies promoted into `case-studies/`. Accordingly, exercise checks run **deterministic local rule-based static inspection** in JavaScript (comment stripping, delimiter balancing, and structural checks for annotations/guards). The UI clearly labels every exercise as **`Local Rule Check (Not Live Python)`**.

## Known Limitations

- **No live Python or static type-checker execution:** JavaScript rules inspect annotation structure and cannot verify arbitrary Python runtime execution or full PEP 484 type inference.
- **Not yet integrated into PyBe's catalog:** `shared/lesson-registry.json`, `library/catalog.json`, `tools/build_catalog.py`, and `tools/submission-folders.json` were left untouched per intake guidelines.
- **Proposed pending topic:** `Type hints` is listed as **Pending · proposed** in `CONCEPT_COVERAGE.md` and requires mentor review/approval before promotion to `case-studies/`.
