# Previous standalone releases (historical test records)

**Archive only:** These notes describe earlier builds, not the current feature set or current test inventory. The unrestricted browser Python mode and its assessment harness were removed in the safety revision. Use `npm run test:all` (or `python -m unittest discover -v` for Python only) from the current study directory. Historical test counts are not current results. See `README.md`, `SECURITY_REVIEW.md` and `REVIEW_STATUS.md` for current instructions.


# Santa's Christmas Mailroom — Master Classroom Edition (npm setup)

An original animated, nine-chapter Python regular-expression learning case study inspired by the progressive learning approach of the supplied Magnetic Fishing reference. All letters are fictional. The application uses authored lesson text and local Python; no LLM APIs or cloud image generation. Decorative star snowfall is not a learning reward.

## Run locally (npm)

Requirements: Node.js 20+ (with npm) and Python 3.10+. No third-party npm or pip packages are required. On Windows, enable Python on PATH or install the Python launcher (`py`).

Extract the ZIP and open the `new-pr-submissions/regex-santas-christmas-mailroom` folder (the folder containing `package.json`) in VS Code. In its terminal:

```sh
npm install
npm run dev
```

Open http://localhost:5174/ and keep the terminal open. Stop with Ctrl+C. To choose a different port, run `npm run dev -- --port 5175` and open http://localhost:5175/. Use `npm test` for the automated Python tests.

The npm commands launch the existing local Python server, which serves both the website and the Regex API on one port; there is no separate backend command or Vite dependency. The browser Python option was later removed; no external Python runtime download is required in the current package. The original `python server.py` (or `py server.py` on Windows) remains available. Do not open index.html directly. Fredoka and Nunito fonts are optional network downloads; fallback fonts work offline.

## Learning sequence

Story → Play → Discover → Learn → chapter-specific coding mission. Each chapter contains a Christmas example and generalized Python code. The Play activities send actual inputs and patterns to Python; SVG results are driven by returned match positions or values. The Code editor evaluates basic Python statements using a restricted AST interpreter with standard-library `re`, not arbitrary Python execution. Learner drafts, resume location and verified coding-mission completion are saved locally. Completion is descriptive, not a score or badge.

| Chapter | Hands-on activity | Learning goal |
| --- | --- | --- |
| 1 | Inspect regional mailbags | Recognize recurring fields across different letters |
| 2 | Search a stack of letters | Literal search, capitalization, mention versus intent |
| 3 | Choose scanner categories | Character escapes and Python match spans |
| 4 | Select tiles, check against Python | Character ranges, preserve non-matches |
| 5 | Construct a postal rule from tokens | Repetition, separators, country-specific formats |
| 6 | Predict and compare two gates | Search versus whole-field matching |
| 7 | Select introductions, extract wish slips | Alternation, capture groups, word boundaries |
| 8 | Choose a paper-repair operation | Substitution and structured list splitting |
| 9 | Process and review five letters | Integrate extraction, validation and review |

Advanced experiment controls remain available on Play for editable inputs and arbitrary learner-supplied regex patterns. The scene-led control and the advanced control both invoke the same Python worker. Discover adds a concept diagram and a transfer example outside Christmas. The local postal dictionary includes ten illustrative formats. No fixed gift catalogue or codes are required.

## Accuracy and accessibility

- Postal rules check simplified formats only. They do not verify a real address, country identity or delivery eligibility. Unknown countries and missing or conflicting fields require review. All extracted wish phrases are candidates, including statements that may not be genuine wishes.
- The original letter is preserved. Only explicitly structured lists should be split into separate items. Use fictional data.
- The snowfall switch persists locally; animation pause and reduced-motion support are available. All core station controls have native keyboard-accessible buttons or inputs. SVG effects are illustrative; actual output is available as text.
- The local HTTP server binds to loopback and runs requests in a two-second subprocess. It limits text and pattern lengths and reports invalid regex errors. The teaching runner supports basic assignments, conditionals, loops, selected built-ins and regular-expression functions; it is not a full Python runtime. Do not expose this prototype as a public code execution service.

## Verification

Run the included standard-library tests:

```sh
python -m unittest -v test_mailroom
```

Twelve regression tests passed (including Unicode match spans, literal punctuation, duplicate fields, invalid patterns, whole matching and unsupported imports). The nine reference solutions passed 88 result assertions against varied sample/extra inputs. Embedded Chromium with a bridge to the real Python subprocess verified the scene-led activities through the final batch manifest; the combined run timed out during subsequent code-stage tests. A separate embedded Chromium run passed all nine discovery and code stages, mission completion, snowfall toggle, mobile width and reported no page errors. These are targeted checks, not a comprehensive real-network, visual, security or accessibility audit. The last small result-text styling and feedback improvements were syntax-checked; not every browser path was retested afterward.

## Original PyBe integration (not completed)

The original full PyBe repository and shared runtime files are not present. This is a standalone working prototype, not a merged PR. Place original study assets and documentation under `new-pr-submissions/regex-santas-christmas-mailroom/` when integrating, preserve author credits, adapt the execution and progress interfaces to PyBe's shared worker/UI, and run the repository's checks. The local Python server is a standalone implementation; it must not be represented as the shared PyBe runner. See `EDUCATOR_REVIEW.md` for demonstration and evaluation suggestions.

## Enchanted Mailroom edition

- Optional Magic Lights control adds aurora ribbons, illuminated windows and warm lanterns; the independent Star Snow control remains available. Both are decorative, and motion preferences are respected.
- On wide screens, activate the illustrated station itself to run the selected experiment. At smaller sizes the larger native station controls remain available. Keyboard navigation is supported through real buttons.
- The expandable Python match trace shows returned zero-based Unicode spans, including empty matches. Preview output is capped at 500 matches and the trace shows up to 30 of those returned spans.
- The postal slot preview represents supported exact-length tokens from the **actual learner pattern**, including 1–9 versus 0–9; complex patterns instead show a textual notice. The preview does not decide validation.
- Dispatch requires a single nonblank name, country and postal field plus nonblank candidate wishes. Conflicting and missing fields stay in manual review. All addresses and wish interpretations still need human confirmation. The local postal rules remain simplified educational formats.

### Verification for this edition

All 16 included Python regression tests passed. A targeted embedded Chromium test with a bridge to the actual Python subprocess exercised the eight post-depot station actions and the magic toggle; after the final slot/visual refinements, the combined repeat reached chapter 8 before timing out. A separate final dispatch test checked batch processing, practice sleigh launch and 390px mobile width without page errors. Direct HTTP navigation was blocked in the test environment, so these are not full localhost, animation-quality, or accessibility audits. Prior chapter code challenge tests are documented above; they were not all repeated for this revision. The shared PyBe runtime and independent learner evaluation remain outstanding.

## Winter Finale: historical capabilities and verification

- At that time, the Code stage offered guided Regex execution and an optional full Python browser mode using Pyodide in a Web Worker. The latter was not a hardened sandbox and has since been removed, including its worker, assessment harness and associated tests. It cannot be selected in the current package.
- The sorting conveyor has selectable tiles in the illustration, synchronized with the small-screen controls. Python is authoritative for sorting. The two native routes remain keyboard-accessible.
- Santa and elf vector art now includes layered shading, facial details, blink and arm motions; feet are planted in work scenes. The star snow and magic controls remain independent. These are stylized vectors, not photorealistic or full skeletal character animations.
- The capstone evaluates repeated names, repeated postal fields, blank wishes and missing information, not just a happy-path letter. The first mission also tests non-Christmas library identifiers. Human confirmation is still necessary for all wishes and real addresses.

### Historical verification

The old test command depended on the removed browser assessment suite and is no longer runnable. For the current package use `npm run test:all`.

22 unittest cases passed, including nine reference missions evaluated using both the guided interpreter and the browser execution harness on CPython. There are 114 assertions per executor in the reference missions. The full Pyodide browser download could not be tested here because the CDN was unreachable; the CPython harness tests do not prove WebAssembly compatibility. Embedded Chromium tested all nine coding screens with a bridge to actual local Python subprocesses, direct conveyor selection and Python confirmation, mobile width, progress and snow-toggle state. Browser cancellation wiring was tested with a mock worker. These are targeted tests, not a full network, motion, accessibility or security audit.

### PyBe submission handoff

The original platform repository is not included. See `PYBE_HANDOFF.md` for the files, interface contract and integration checklist. No claim of official faculty approval or a complete merged PR is made.

## Premier Classroom edition (historical)

- The capstone now receives the **whole postal rule dictionary**, not a preselected pattern. Learners extract the country, look up its rule, handle unknown countries, normalize whitespace and casing, and reject repeated or empty fields. The assessed records cover 19 cases, including contradictory country/format pairs and Unicode lookalike characters. `postal_rules.py` shares the illustrative rule data with `regex_core.py` and the assessment. The UI reference is synchronized with this table in this release.
- The international sorting conveyor supports mouse drag-and-drop into either tray, plus existing click, keyboard and small-screen controls. Python still determines the correct result. Each Discover stage adds a brief non-Christmas transfer prediction with explanatory feedback.
- The depot scene stages a one-way van arrival followed by Santa leaving the cabin and walking towards the mailbags. Reduced-motion users see the settled scene. The SVG motion is stylized; it is not full character rigging.
- The dispatch worker reports specific reasons for manual format review. A matched format is never proof that an address or gift request is correct.
- `runtime-adapter.js` provides one explicit, transport-independent interface for both simulations and coding. A future host may inject `window.MailroomHost.execute(payload)` before scripts load. No actual PyBe API is assumed and no integration is claimed. `regex_core.py` is independent of HTTP.

### Verification for Premier Classroom

At that release, all 28 unittest cases passed. The old command included the subsequently removed browser assessment suite; use current test discovery instead. The nine reference solutions passed 174 result assertions per executor (local guided interpreter and browser assessment harness on CPython). The loopback HTTP API passed a direct standard-library client smoke test. All JavaScript files passed Node syntax checks. Embedded Chromium with the real Python subprocess bridge verified all nine coding missions, all nine transfer questions, drag-and-drop sorting, the five-letter batch review, browser cancellation wiring via a mock worker, mobile width, completion tracking and snowfall toggle; no page errors were detected on those paths. Direct browser navigation to localhost remains blocked by the environment. The last small driver-visibility CSS change is separately visually checked in the settled scene; full animation playback is not an independent quality audit. Full Pyodide download/execution, actual shared PyBe integration and independent learner trials remain unverified.

## Atelier revision

The literal search activity now asks learners to predict matching envelopes before comparing with Python, including case changes and literal metacharacters such as C++. The verification activity compares predictions for partial and full matching. The final dispatch includes a per-letter inspection decision and requires human confirmation rather than suggesting that a matching format approves an address. The new `test_atelier.py` covers seven search regression scenarios. At that revision, all 35 tests discovered by unittest passed locally, and all JavaScript files passed `node --check`. The final revision has not received a complete independent browser, Pyodide, accessibility, or learner evaluation. Actual PyBe integration remains pending.

## Master Classroom edition

- All nine Play scenes now use the full learning canvas on desktop rather than a narrow left column; controls follow the scene. Search predictions use a compact two-column desk on wide screens and a single column on phones.
- The final dispatch opens one fictional letter at a time, with previous/next controls, independent review predictions, and a batch check powered by Python. The practice sleigh remains disabled until all predictions agree with Python's format-only checks. Changing a prediction clears the old result and locks the launch again. The complete returned batch record is inspectable under Python output; it never confirms a real delivery.
- A replay control restarts the depot arrival without changing learner data. The sleigh follows an accelerating upward arc, rotates slightly, and shrinks with distance. Reindeer have separately animated limbs, shaded bodies, antlers and harnesses. The star snowfall and magic toggles remain independent. Reduced-motion behavior stays available.
- `dispatch_batch` is a reusable bounded Python operation. `test_batch.py` verifies mixed formats, equivalence with individual dispatch, invalid patterns and input limits. At that revision, unittest discovery found 39 tests.
- The desktop and mobile browser test uses an embedded Chromium document with an actual Python subprocess bridge. The final all-nine coding missions, letter predictions, C++ literal search, country-switching gate predictions and review/launch gating passed. Node syntax checks passed. Direct loopback HTTP requests could not be completed in this environment (connection refused); full Pyodide execution and actual shared PyBe integration remain unverified. Character art is original stylized SVG, not full skeletal animation. No independent learner trial or faculty assessment has been performed.

### Submission verification update
See `REVIEW_STATUS.md` for verified checks and remaining work. `npm run check:upstream -- <path-to-PyBe-checkout>` performs a read-only structural preflight. It does not register the study or imply native compatibility. The optional hosted-preview browser fixture is `scripts/test-host-preview.py`.
