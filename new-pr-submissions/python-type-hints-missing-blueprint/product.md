# Product Specification — The Missing Blueprint

**Folder:** `new-pr-submissions/python-type-hints-missing-blueprint/`  
**Concept:** Python Type Hints  
**Status:** Draft intake submission awaiting mentor review (`Pending · proposed` in `CONCEPT_COVERAGE.md`)

## Product Concept

*The Missing Blueprint — A Python Type Hints Mystery* is an interactive, developer-focused learning experience built around restoring the Civic Grid Python codebase after architect Elena Vasquez disappears. Each chapter pairs a concrete maintenance risk with a targeted type-annotation concept and a hands-on restoration exercise.

## Target Learners

- Beginner-to-intermediate Python learners comfortable with variables, functions, `return`, lists, dictionaries, sets, tuples, and conditionals.
- Learners transitioning from small scripts to readable, maintainable codebases that use type hints and static analysis.

## Problem Statement

New Python learners commonly misunderstand type hints in five ways:
1. Treating annotations as mandatory boilerplate rather than readable contracts for humans and tools.
2. Misplacing default values relative to annotations (`urgent=False: bool` instead of `urgent: bool = False`).
3. Omitting `-> None` on side-effect functions or promising `-> str` when `.get()` can return `None`.
4. Writing bare `list` / `dict` instead of parameterized collections like `dict[str, list[int]]`.
5. Assuming Python enforces type hints at runtime and skipping validation on untrusted input.

## Core Features

- Architectural blueprint landing view with damaged-vs-restored signature preview and 6 learning objectives.
- Seven progressive chapters with Case Briefing, Blueprint Evidence, Concept Breakdown, interactive Before/After tabs, and syntax-highlighted examples.
- Built-in code editor with `Tab`/`Enter` auto-indent, draft autosave, starter reset, progressive hints, and reference solution drawer.
- Honest local rule-based feedback targeting specific mistakes (missing `-> None`, unparameterized generics, `bool` subclassing `int`, etc.).
- `localStorage` completion tracking and progress bar.

## Expected Learning Outcomes

Learners completing all seven chapters can read and write modern Python 3.10+ type annotations for variables, function signatures, return values, nested collections, and union/optional types, and know when to combine static typing with runtime validation.
