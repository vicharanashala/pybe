# Product Specification — Midnight Archive

**Folder:** `new-pr-submissions/midnight-archive-json-csv/`  
**Concept:** Python JSON and CSV Serialization  
**Status:** Draft submission awaiting mentor review

## Product Concept

*Midnight Archive — The Missing Records Mystery* is a narrative-driven, browser-based Python case study. Learners step into the role of an archivist investigating a midnight outage in Wing B of a digital archive. Every chapter introduces a concrete record-recovery obstacle, explains the underlying Python serialization concept, demonstrates clean idiomatic code, and asks the learner to solve a targeted exercise.

## Target Learners

- Beginner-to-intermediate Python learners familiar with variables, dictionaries, lists, loops, functions, and basic string syntax.
- Learners transitioning from in-memory scripts to persistent storage, configuration files, and tabular data interchange.
- Self-paced learners and classroom cohorts using PyBe offline or in a local browser.

## Problem Statement

Learners commonly stumble on Python serialization because:

1. JSON syntax looks almost identical to Python dictionary syntax, leading to confusion between `dict` vs `str`, single vs double quotes, `True`/`False`/`None` vs `true`/`false`/`null`, and trailing commas.
2. `json.loads()` / `json.load()` and `json.dumps()` / `json.dump()` differ by a single letter (`s` for string), causing frequent `AttributeError` and `TypeError` bugs.
3. Learners often parse CSV lines with `str.split(",")`, which silently corrupts fields containing embedded commas.
4. Omitting `newline=""` when writing CSV files on Windows introduces unexpected blank rows.
5. Tutorials frequently omit error handling for malformed JSON (`json.JSONDecodeError`), leaving learners unprepared for real-world corrupted input.

## Proposed Solution

A seven-chapter interactive investigation that pairs concise archival storytelling with side-by-side comparisons, syntax-highlighted Python examples, interactive inspection tabs, and progressive coding exercises with specific, actionable feedback.

## Core Features

- **Structured Opening Briefing:** Narrative hook, six clear learning objectives, full chapter dossier, and explicit offline validation disclosure.
- **Seven Progressive Chapters:** From conceptual serialization basics to a combined JSON + CSV + manifest recovery pipeline.
- **Interactive Inspection Labs:** Tabbed comparison panels demonstrating JSON literals, `json.loads()` type mapping, `json.dumps()` formatting options, file modes, CSV quoting/newline behavior, and `JSONDecodeError` diagnostics.
- **Honest Exercise Validation:** Local deterministic rule checking with targeted error feedback, optional hints, starter reset, and reference solutions.
- **Progress Tracking & Revisiting:** Visual progress bar in the header, completed indicators in the sidebar and landing grid, and `localStorage` persistence for both completion state and code drafts.
- **Accessible Responsive UI:** Keyboard-focusable controls, Tab indentation in the editor, ARIA labels/live regions, and a collapsible sidebar on mobile screens.

## Expected Learning Outcomes

After completing the study, learners should be able to choose between JSON and CSV for a given data shape, correctly apply all four core `json` functions, write clean CSV files with proper newline handling, catch `json.JSONDecodeError` without bare `except:` blocks, and assemble a small fault-tolerant recovery script.
