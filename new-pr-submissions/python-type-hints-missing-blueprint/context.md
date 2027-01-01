# Educational & Technical Context — The Missing Blueprint

## Repository Inspection Summary

- `CONCEPT_COVERAGE.md` lists **Type hints** under *Special topics* as **`Pending · proposed`** ("Describe the inputs and outputs of Python code with annotations.").
- No existing case study in `case-studies/` or `new-pr-submissions/` is dedicated to Python Type Hints.
- Distinct visual identity chosen to avoid overlap with earlier submissions:
  - *Midnight Archive*: deep navy + gold archive theme (JSON & CSV).
  - *The Pattern Detective*: slate + amber/teal forensics desk theme (Regular Expressions).
  - *The Missing Blueprint*: deep navy drafting grid + cyan & electric-blue architectural blueprint theme (Type Hints).

## Learning Progression

1. **Chapter 1:** Variable annotations (`str`, `int`, `float`, `bool`).
2. **Chapter 2:** Parameter annotations and default value placement.
3. **Chapter 3:** Return type annotations including `-> None`.
4. **Chapter 4:** Built-in generic collections (`list[...]`, `dict[...]`, `tuple[...]`, `set[...]`) and nesting.
5. **Chapter 5:** Union (`|`) and optional (`| None`) types plus `typing.Union` / `typing.Optional` equivalents.
6. **Chapter 6:** Non-enforcement at runtime, `__annotations__`, `isinstance` guards (noting `bool` subclasses `int`), and conceptual introduction to `mypy` / `pyright`.
7. **Chapter 7:** Integrated capstone repairing three incomplete or misleading function signatures.

## Pedagogical Decisions

- **Modern Python 3.10+ syntax first:** Uses lowercase generics (`list[str]`, `dict[str, int]`) and pipe unions (`int | str`, `str | None`) while explicitly bridging to legacy `typing.Union` and `typing.Optional`.
- **Honest validation labeling:** Because PyBe's shared Pyodide worker is only wired for promoted `case-studies/` entries, every exercise explicitly states `Local Rule Check (Not Live Python)`.
- **No false safety:** Chapter 6 directly debunks the misconception that annotations raise runtime `TypeError`s.
- **No gamification clutter:** Follows PyBe's convention of avoiding scores, stars, or badges.

## Technical Constraints

- Pure vanilla HTML/CSS/JavaScript with zero external dependencies, CDNs, fonts, or APIs.
- Compliant with PyBe's local-only policy (`tests/local-only.test.mjs`).
- Fully isolated under `new-pr-submissions/python-type-hints-missing-blueprint/`.
