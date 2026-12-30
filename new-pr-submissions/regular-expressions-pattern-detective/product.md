# Product Specification — The Pattern Detective

**Folder:** `new-pr-submissions/regular-expressions-pattern-detective/`  
**Concept:** Python Regular Expressions (`re` module)  
**Status:** Draft submission awaiting mentor review

## Product Concept

*The Pattern Detective — The Missing Pattern Mystery* teaches Python regular expressions through a seven-chapter forensics investigation at the Metro Bureau (Case #407). Learners move step by step from escaping a single literal dot to building a multi-step forensic log parser.

## Target Learners

- Beginners who know Python strings, functions, booleans, lists, and loops and are ready to learn pattern matching.
- Learners who have tried basic `re.findall()` / `re.search()` examples (such as *Akbar & Birbal’s Royal Word Hunt*) and want a deeper progression covering `fullmatch()`, quantifiers, capturing groups, `finditer()`, and practical validation.

## Problem Statement

Learners frequently struggle with regular expressions because:
1. Unescaped dots and non-raw strings cause subtle, silent bugs.
2. `re.match()` is commonly mistaken for an exact full-string match.
3. Unbounded or missing word boundaries produce partial matches inside longer tokens.
4. `re.findall()` changes its return shape (strings vs. tuples) when multiple capturing groups are present.
5. Tutorials often show email/phone patterns without explaining validation trade-offs or testing negative cases.

## Core Features

- Seven progressive, self-contained chapters with unique forensics artifacts.
- Live simulated regex scanner in every chapter (explicitly labeled as JavaScript `RegExp` simulation).
- Mission tables showing sample inputs and expected outputs before coding.
- Two-stage progressive hints, reference solution drawer, draft autosave, and `Tab` / `Enter` auto-indentation in the editor.
- Honest, clearly disclosed simulated validation with actionable error messages.
- Persistent completion tracking via `localStorage` with a Reset control.

## Expected Learning Outcomes

By the end of Case #407, learners can write raw regex literals, escape metacharacters, choose appropriately between `search()`, `match()`, and `fullmatch()`, apply quantifiers and word boundaries accurately, extract structured fields using capturing groups and `finditer()`, and validate common ID/email/phone formats with realistic test cases.
