# PyBe contribution checklist

Basis: supplied PyBe README and public repository https://github.com/vicharanashala/pybe (main branch). This is a prepared contribution, not a merged PR.

| Requirement | Current evidence |
| --- | --- |
| Lowercase concept-and-story intake path | `new-pr-submissions/regex-santas-christmas-mailroom/` |
| Keep original files together | Standalone sources, visual assets, tests and documentation retained |
| README with concept, entry, dependencies and run commands | `README.md` |
| Preserve author credits | `AUTHORS.md` (submitter must confirm contributor details) |
| No runtime LLM calls or AI image requests | Authored feedback, local SVG, standard Python; optional font downloads only |
| No local learning scores/reward stars/badges | No reward mechanism; snowfall is decorative. Hosted mode suppresses standalone aggregate completion label. |
| Shared execution | Adapter and isolated-runner contract tests prepared; real shared worker binding pending |
| Shared progress | Host snapshot adapter and contract tests prepared; real shared store binding pending |
| Shared UI | Deterministic authored lesson export and migration map prepared; actual native components pending |
| Preserve authored sequence | All nine chapters and five stages retained |
| Keep in intake until review | No registry/catalog or existing case-study modifications included |

## Review feedback addressed

- [x] Split the original app and stylesheet by feature while preserving authored content and load order.
- [x] Reconcile the Node requirement and add a specific AI-assistance disclosure.
- [x] Targeted keyboard-only walkthrough with reproducible browser fixture; fix editor Tab trap and focus navigation.
- [x] Remove unrestricted browser Python execution from intake package and retain guided interpretation for both transports.
- [x] Remove obsolete historical test commands and distinguish retired execution modes from the current package.
- [ ] Obtain maintainer approval of the native runner security boundary and resource policy.
- [x] V5: exposed standard control names and sampled solid-background text contrast checked in Chromium; two contrast issues and non-color feedback fixed.
- [ ] Full keyboard coverage of every station, screen-reader and contrast review on the native player.
- [ ] Real upstream runtime/store/UI integration and native tests.
- [ ] Actual beginner learner sessions.

## Before submitting

- [ ] Confirm author credits and course AI-assistance disclosure requirements.
- [ ] Run `npm install`, `npm run dev` and `npm run test:all` inside the study folder on your machine.
- [ ] Inspect actual upstream player/runtime/progress interfaces. Complete bindings and native UI migration as required by maintainers.
- [ ] Run upstream catalog, tests and real-browser walkthroughs from the actual PyBe checkout; check cancellation, recovery, keyboard interaction and progress restore.
- [ ] Collect beginner learner feedback if feasible and record actual observations only.
- [ ] Check the git diff: only intended contribution paths, no unrelated changes, no generated caches, no secrets.
- [ ] Open a PR for review; no claim of approval or native integration until verified.

## Suggested PR summary (edit before posting)

Adds Santa's Christmas Mailroom, a nine-chapter regular-expression case study, in the new-study intake directory. Learners compare fictional letters, predict Regex results, manipulate illustrated stations, discover Python syntax and solve generalized coding exercises. Includes transfer tasks and a final international-letter review scenario. The original standalone study is retained with a documented shared-runtime/progress boundary and authored lesson export for migration. Local tests and contract fixtures pass; native PyBe bindings and upstream browser tests are outstanding. AI-assisted implementation; review and disclose as required by course policy.

Review hardening: 39 Python and 10 integration contract tests passed; hosted preview browser fixture verified all nine coding missions, saved draft restore, search and progress save. These use a study-owned test host and do not satisfy native integration. See `REVIEW_STATUS.md` and `npm run check:upstream -- <checkout>`.

Latest safety revision: 41 Python and 11 Node tests passed, along with all nine hosted-preview missions and targeted keyboard walkthrough. See `SECURITY_REVIEW.md` for removed functionality and remaining deployment risk. Historical test counts above describe the preceding revision.

V4 documentation cleanup: 41 Python and 12 Node tests passed; browser fixture results above are from the preceding safety revision, not a new browser run.

V5 targeted accessibility revision: see `ACCESSIBILITY_REVIEW.md` for the additional browser fixtures and their limits.
