# Midnight Archive — The Missing Records Mystery

**Submission path:** `new-pr-submissions/midnight-archive-json-csv/`  
**Topic:** Python JSON and CSV Serialization *(proposed pending concept in PyBe — not yet approved or registered in `shared/lesson-registry.json`)*  
**Entry point:** `index.html`

## Project Overview

Midnight Archive is a standalone, offline-first interactive case study built for the PyBe `new-pr-submissions/` intake workflow. Learners investigate a sudden power failure inside Wing B of a digital archive whose live Python records vanished. Across seven progressive chapters, they use Python's standard `json` and `csv` modules to inspect, encode, decode, persist, export, and safely recover structured data.

## Learning Objectives

By completing all seven chapters, learners will be able to:

1. Explain why in-memory Python objects must be serialized into storable text formats such as JSON or CSV.
2. Distinguish between a Python dictionary (`dict`) and JSON-formatted text (`str`).
3. Use `json.loads()` to deserialize JSON strings into Python objects and `json.dumps()` to serialize objects with `indent` and `sort_keys`.
4. Use `json.dump()` and `json.load()` with `with open(...)` context managers, file modes (`"r"`, `"w"`), and `encoding="utf-8"`.
5. Use `csv.reader()` and `csv.writer()` with `newline=""` to read and write tabular records safely (including quoted fields containing commas).
6. Recognize invalid JSON syntax and handle malformed records using `try` / `except json.JSONDecodeError`.
7. Combine defensive JSON parsing, CSV export, and JSON manifest generation in a complete recovery script.

## Chapter Breakdown

| Chapter | Title | Core Concepts | Exercise |
|---|---|---|---|
| 1 | The Missing Catalogue | Serialization, deserialization, JSON vs Python `dict` | Fix a malformed JSON string literal |
| 2 | Decode the Evidence | `json.loads()`, JSON-to-Python type mapping | Deserialize `raw_clue` and print `clue["wing"]` |
| 3 | Seal the Archive | `json.dumps()`, `indent`, `sort_keys` | Serialize `entry` with indentation and sorted keys |
| 4 | Save the Records | `json.dump()`, `json.load()`, file modes, `with open()` | Write and reload `catalogue.json` |
| 5 | The Visitor Register | `csv.reader()`, `csv.writer()`, `newline=""`, quoting | Write header and rows to `visitors.csv` |
| 6 | Corrupted Evidence | `json.JSONDecodeError`, `try` / `except` | Implement `safe_parse(raw_text)` |
| 7 | Final Investigation | End-to-end JSON + CSV + manifest recovery | Parse valid/invalid fragments, export CSV, save JSON manifest |

## Features

- Dark archive visual theme with deep navy/charcoal surfaces and restrained gold accents.
- Responsive desktop and mobile layout with collapsible chapter sidebar on smaller viewports.
- Opening briefing with narrative, learning objectives, chapter grid, and live progress indicator.
- Local single-pass Python syntax highlighter for code examples and reference solutions.
- Interactive inspection labs in Chapters 1–6 (type comparator, formatting preview, `split(",")` vs `csv.reader()`, error diagnostics).
- Deterministic local rule-based exercise validation with actionable feedback, hints, and toggleable reference solutions.
- Persistent chapter completion and code drafts saved in browser `localStorage` (with a Reset button).
- Zero external libraries, zero CDNs, zero remote APIs, and zero gamified scores/stars/badges.

## Technology

- Vanilla HTML5 (`index.html`)
- Vanilla CSS3 (`styles.css`)
- Vanilla JavaScript ES6+ (`app.js`)
- Browser `localStorage` for optional progress persistence

## Local Running Instructions

No build step or package installation is required.

Option 1 — Open directly in a browser:

```powershell
Start-Process "new-pr-submissions/midnight-archive-json-csv/index.html"
```

Option 2 — Serve locally with Node or Python (from the repository root):

```powershell
python -m http.server 8080 --directory new-pr-submissions/midnight-archive-json-csv
```

Then open `http://localhost:8080` in your browser.

## Known Limitations

- **No live Python execution:** This standalone submission does not bundle Pyodide or a backend Python server, and PyBe's integrated lesson runtime (`shared/lesson-registry.json`) is only wired for approved studies promoted to `case-studies/`. Exercise checking uses deterministic local rule-based static inspection (comment stripping, delimiter balancing, `JSON.parse()` for Chapter 1, and pattern checks for Chapters 2–7) and is explicitly labeled as `"Local Rule Check (Not Live Python)"` in the UI.
- **Not yet integrated into the main catalog:** Per PyBe's `new-pr-submissions/` instructions, `shared/lesson-registry.json`, `library/catalog.json`, and existing accepted studies were not modified.
- **Curriculum approval pending:** JSON & CSV serialization is listed as a proposed pending topic in PyBe's README, not an approved syllabus entry.
