# Educational & Technical Context — Midnight Archive

## Educational Background

PyBe teaches Python through story-driven case studies where technical concepts emerge from practical situations rather than isolated syntax drills. In PyBe's repository README, **JSON & CSV serialization** is listed under *Proposed pending concepts* ("Move structured information between files and Python objects") as a suggested backlog item, not yet an approved syllabus entry.

This submission stays strictly within `new-pr-submissions/midnight-archive-json-csv/` so mentors can review the content before any promotion into `case-studies/` or registration in `shared/lesson-registry.json`.

## Concept Coverage

- **Serialization fundamentals:** RAM vs disk persistence, serialization vs deserialization, Python `dict` vs JSON `str`.
- **JSON string APIs:** `json.loads()`, `json.dumps()`, `indent`, `sort_keys`, JSON-to-Python type conversions.
- **JSON file APIs:** `json.dump()`, `json.load()`, file modes (`"r"`, `"w"`, why `"a"` usually breaks JSON), `encoding="utf-8"`, `with open(...)` context managers.
- **CSV workflows:** `csv.reader()`, `csv.writer()`, `writerow()`, `writerows()`, quoted fields with embedded commas, `newline=""` for cross-platform line endings.
- **Defensive parsing:** `json.JSONDecodeError`, `try` / `except`, diagnostic attributes (`msg`, `lineno`, `colno`), avoiding bare `except:`.
- **Integration:** Combining defensive JSON decoding, CSV export, and JSON manifest persistence in a single script.

## Learning Progression

1. **Chapter 1 (Mental Model):** Contrast Python objects and JSON text before introducing functions.
2. **Chapter 2 (Decode):** Read a JSON string into a Python `dict` (`json.loads()`).
3. **Chapter 3 (Encode):** Serialize a Python `dict` into readable JSON text (`json.dumps()`).
4. **Chapter 4 (Persist):** Move from strings to disk files with context managers (`json.dump()`, `json.load()`).
5. **Chapter 5 (Tabular Data):** Switch to CSV for row/column logs (`csv.reader()`, `csv.writer()`, `newline=""`).
6. **Chapter 6 (Resilience):** Handle broken records cleanly (`try` / `except json.JSONDecodeError`).
7. **Chapter 7 (Synthesis):** Combine decoding, exception handling, CSV writing, and JSON manifest saving.

## Pedagogical Decisions

- **Archive mystery framing:** Realistic artifacts (book catalogues, visitor registers, corrupted recovery fragments) keep the tone focused and grounded without distracting clutter.
- **Side-by-side mental models:** Learners explicitly compare Python vs JSON syntax, `dumps` vs `dump`, `loads` vs `load`, and `str.split(",")` vs `csv.reader()`.
- **No false runtime claims:** Because this standalone intake submission has no Python interpreter, every exercise clearly displays a `"Local Rule Check (Not Live Python)"` badge.
- **No gamification clutter:** Follows PyBe's guideline of omitting stars, points, and leaderboards in favor of quiet completion indicators and progress tracking.
- **Specific feedback over generic pass/fail:** Incorrect submissions return concrete checklist items targeting common mistakes (e.g., forgetting `s` in `loads`, passing a filename string to `json.dump()`, omitting `newline=""`, or using bare `except:`).

## Technical Constraints

- Pure HTML/CSS/JavaScript with zero external dependencies, CDNs, fonts, or network calls.
- Must comply with PyBe's local-only policy (`tests/local-only.test.mjs` forbids model endpoints and remote SDKs).
- Must not modify existing accepted case studies, `shared/lesson-registry.json`, build scripts, or catalog files.
- Should degrade gracefully if `localStorage` is unavailable or blocked.
