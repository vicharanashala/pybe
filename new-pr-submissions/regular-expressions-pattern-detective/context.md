# Educational & Technical Context — The Pattern Detective

## Educational Background

Regular expressions are listed among PyBe's proposed pending concepts in the repository README. An existing intake submission (`new-pr-submissions/regex-akbar-birbal-royal-word-hunt/`) covers introductory `re.findall()` and `re.search()` via two royal court stories. **The Pattern Detective** complements that work without duplicating its story, examples, or challenges.

## Concept Progression

1. **Chapter 1 (`r"..."` & escaping):** Fix the unescaped-dot bug using raw strings (`FILE\.`).
2. **Chapter 2 (Character classes):** Restrict matches precisely using `[A-Z]`, `\d`, `\w`, `\s`, `[^...]`, and `\b`.
3. **Chapter 3 (Match scope):** Contrast `re.search()`, `re.match()`, and `re.fullmatch()` on realistic prefix/suffix traps.
4. **Chapter 4 (Quantifiers):** Cover `*`, `+`, `?`, `{n}`, and `{n,m}` with bounded seal-code filtering.
5. **Chapter 5 (Groups & iterators):** Contrast `re.findall()` tuple output with `re.finditer()` `Match` objects.
6. **Chapter 6 (Practical validation):** Validate emails, phones, and IDs while noting RFC 5322 limitations.
7. **Chapter 7 (Synthesis):** Combine raw strings, quantifiers, `re.finditer()`, and `re.fullmatch()` in `analyze_log()`.

## Pedagogical Decisions

- **Honest simulation disclosure:** Because this standalone submission has no embedded Python runtime, every interactive regex scanner and mission panel clearly states that JavaScript `RegExp` simulation and rule-based checking are used—not live Python execution.
- **Test-case transparency:** Every mission displays sample inputs and expected outputs up front so learners can reason about positive and negative edge cases before clicking Check.
- **Progressive hints:** Hints reveal incrementally (nudge first, concrete pattern second) rather than spoiling the answer immediately.
- **Zero gamification clutter:** Follows PyBe's convention of using quiet completion status instead of points, badges, or leaderboards.

## Technical Constraints

- Pure HTML/CSS/JavaScript with zero external dependencies, CDNs, or network calls.
- Compliant with PyBe's local-only policy (`tests/local-only.test.mjs`).
- All work isolated under `new-pr-submissions/regular-expressions-pattern-detective/`.
