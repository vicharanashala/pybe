# The Pattern Detective — The Missing Pattern Mystery

**Submission path:** `new-pr-submissions/regular-expressions-pattern-detective/`  
**Topic:** Python Regular Expressions (`re` module) *(proposed pending concept in PyBe — not yet approved or registered in `shared/lesson-registry.json`)*  
**Entry point:** `index.html`

## Project Overview

*The Pattern Detective — The Missing Pattern Mystery* is a standalone, offline-first interactive case study for the PyBe `new-pr-submissions/` workflow. Set at the **Metro Bureau Forensics Lab (Case #407)**, learners investigate tampered dispatch logs, forged locker tags, badge-gate bugs, and corrupted witness sheets across seven progressive chapters using Python's built-in `re` module.

## Relationship to Existing Submissions

Before building this submission, `new-pr-submissions/regex-akbar-birbal-royal-word-hunt/` (*Akbar & Birbal’s Royal Word Hunt*) was inspected to avoid duplication. Whereas Akbar & Birbal focuses on two introductory court stories (`re.findall()` for horse tags and `re.search()` for the first arrival), **The Pattern Detective** uses an original forensics-lab mystery and expands coverage to seven chapters including raw strings, escaping, character classes, `re.fullmatch()`, quantifiers (`*`, `+`, `?`, `{n}`, `{n,m}`), capturing groups with `re.finditer()`, and practical email/phone/ID validation.

## Chapter Breakdown

| Chapter | Title | Core Concepts | Mission |
|---|---|---|---|
| 1 | The Raw Clue | Regex fundamentals, raw strings (`r"..."`), escaping `\.` | `find_stamps(text)` — match literal `FILE.XX` stamps |
| 2 | Evidence Fingerprints | `[A-Z]`, `[0-9]`, `\d`, `\w`, `\s`, `[^...]`, `\b` | `extract_lockers(text)` — standalone `[A-Z]\d\d` codes |
| 3 | First Sight, Start, or Exact | `re.search()`, `re.match()`, `re.fullmatch()` | `is_valid_badge(code)` — strict `DET-XX` validation |
| 4 | How Many Clues? | Quantifiers `*`, `+`, `?`, `{n}`, `{n,m}` | `find_seals(text)` — bounded `SEAL-\d{3,5}` |
| 5 | Extracting the Witnesses | Capturing groups `(...)`, `re.findall()`, `re.finditer()` | `extract_transfers(text)` — `(case, room)` pairs |
| 6 | Verify the Leads | Email, phone, and ID validation patterns | `is_valid_email(email)` — `re.fullmatch()` email check |
| 7 | The Final Case: Case #407 | Combined raw strings, quantifiers, `finditer()`, `fullmatch()` | `analyze_log(log_text)` — full forensic log parser |

## Features

- Dark slate forensics desk theme with warm amber and teal accents (distinct from both *Akbar & Birbal* and *Midnight Archive*).
- Responsive desktop/mobile layout with collapsible chapter sidebar.
- Dedicated **Regex Playground** accessible from the header bar, landing hero, and workspace sidebar:
  - Custom regex pattern input with optional `g` (global), `i` (case-insensitive), and `m` (multiline) flags.
  - Multiline test text editor preloaded with a forensic log example (plus **Reset to Example**, **Clear Pattern**, and **Clear Text** controls).
  - Live highlighted preview, total match count, match table showing values and `start–end` positions, **Copy Matches**, and graceful zero-match handling.
  - Friendly invalid-regex error banner, strict HTML escaping to prevent HTML/XSS injection, and safe cursor advancement for zero-length matches.
- Interactive **Simulated Regex Scanner** in Chapters 1–6 using JavaScript's `RegExp` engine with live match highlighting.
- Sample input/expected output tables in every mission.
- Code editor with `Tab` 4-space indentation, `Enter` auto-indent, `localStorage` draft autosave, starter reset, **two-stage progressive hints**, and reference solution drawer.
- Progress bar and completion badges with zero gamified points/stars.
- Zero external libraries, CDNs, fonts, or APIs.

## Local Running Instructions

No build step or package installation is required.

Option 1 — Open directly in a browser:

```powershell
Start-Process "new-pr-submissions/regular-expressions-pattern-detective/index.html"
```

Option 2 — Serve locally:

```powershell
python -m http.server 8081 --directory new-pr-submissions/regular-expressions-pattern-detective
```

Then open `http://localhost:8081`.

## Honest Runtime & Known Limitations

- **No live Python execution:** This standalone app does not bundle Pyodide or a Python server. Both the **Regex Playground** and chapter live regex previews run JavaScript's `RegExp` engine as a simulation for compatible patterns, and mission checking uses deterministic local rule inspection plus simulated test cases. It is **not** a Python interpreter, and some Python-specific features (such as inline flags like `(?i)`, named groups `(?P<name>...)`, or `\A`/`\Z` anchors) behave differently in JavaScript. The UI explicitly labels this limitation on the home screen, playground, labs, and mission panels.
- **Not yet integrated into PyBe's catalog:** `shared/lesson-registry.json`, `library/catalog.json`, and existing accepted case studies were left untouched per PyBe's submission guidelines.
- **Validation scope:** Chapter 6's email regex is a practical introductory pattern, not a full RFC 5322 parser.
