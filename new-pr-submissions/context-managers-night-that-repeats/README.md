# The Night That Repeats: Custom Context Managers

**Contributor:** Shanmukha Sri Saikumar Medisetty ([@editor-shannu](https://github.com/editor-shannu))
**Internship:** VINS Summership 2026, IIT Ropar · Project: PyBe
**Concept:** Custom context managers: `with`, `__enter__`, `__exit__`, suppressing errors, `contextlib.contextmanager`, and nested managers. This is a *Pending · proposed* topic in the PyBe README.

---

## The idea

A time-loop puzzle game. Under the clock tower of the made-up town of **Lanternfall** lies the **Ninth Vault**. One rule: if any door is open when the dawn bell rings, **the night repeats**.

You are the keeper. **Tock**, a small clockwork helper, does exactly what your *instruction scroll* (real Python code) says. Every night something goes wrong: an alarm, a false alarm, smoke. You fix the scroll until the night ends with every door shut and the alarm still heard by the town.

The learner never reads a lecture first. They watch the code fail, form a theory, change the code, and watch it again. Each loop they break writes a page in the **Keeper's Ledger**, which becomes their cheat sheet.

## The six nights and dawn

| Night | What happens | What the learner discovers |
|---|---|---|
| 1. The First Night | The old scroll opens the vault, the alarm rings, and Tock runs. The vault stays open. The night cannot be won. | An exception skips every line after it. The skipped line is struck out: "never ran". |
| 2. The Guard Word | Fill two blanks (`try` / `if True`, and `finally` / `except Alarm` / `else`). Then copy the guard for five doors and blow past the scroll's 12-line limit. | `finally` runs on every way out. `except` silences the alarm. Copying the pattern does not scale. |
| 3. The Sealed Pact | Name two smudged methods on a `Pact` class. | `with` calls `__enter__` and `__exit__`, and `as` receives what `__enter__` returns. Wrong names give Python's real `TypeError`. |
| 4. The False Alarm | Choose what `__exit__` returns so a cat on the bell rope is ignored but real smoke is reported. | `__exit__(kind, err, trace)`, and how returning True suppresses an error. Suppress only what you handled. |
| 5. The Short Pact | Pick the body of an `@contextmanager` pact. The apprentice's version (yield, then shut) still leaves the vault open. | Before yield is the way in, after yield is the way out, and `yield` must sit inside `try / finally`. |
| 6. Rooms Within Rooms | Predict the order three nested doors shut, then watch. | Nested managers exit in reverse order. |
| Dawn | Write `__enter__` and `__exit__` from scratch. Your code runs in **real Python** in the browser and Tock acts it out. | Applying the whole idea unaided. |

## Why the game can be trusted

Nothing Tock does is hand-animated. `tools/build_traces.py` runs **every possible scroll** (all 25 combinations of blanks) in real Python with `sys.settrace`. It records each line Tock reads, each printed line, each exception and every door's state, and writes the result to `src/data/game.json`. The React app only replays those recordings.

At Dawn, the same recorder (`tools/tracer.py`) runs inside the browser with Pyodide on the learner's own code.

## How to run

Needs Node 18+.

```powershell
cd new-pr-submissions/context-managers-night-that-repeats
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

The six nights work offline. Only Dawn downloads Pyodide (v0.26.4, from jsDelivr) the first time it is used.

## Tests

Needs Python 3.

```powershell
npm test
```

- `python tools/build_traces.py --check` re-runs every scroll in real Python and fails if `game.json` is out of date.
- `tests/game.test.mjs` checks that:
  - every combination of blanks has a recording,
  - the scroll shown on screen is exactly the scroll Python ran, line for line,
  - night 1 can never be won and every other night can be,
  - the scene's ending matches Python's ending,
  - the source has no scores and no model calls.

After editing the story or code in `tools/nights.py`, run `npm run traces` to regenerate `game.json`.

## Project structure

```text
context-managers-night-that-repeats/
├── tools/
│   ├── nights.py          story, scrolls, blanks, hints, Ledger pages (single source)
│   ├── tracer.py          records what real Python does, line by line
│   └── build_traces.py    runs every scroll and writes src/data/game.json
├── src/
│   ├── App.jsx            title screen, the six-hour rail, the Ledger drawer
│   ├── App.css            blueprint and chalk theme
│   ├── components/
│   │   ├── Scene.jsx      the vault cross-section (hand-drawn SVG)
│   │   ├── Scroll.jsx     the instruction scroll with blanks
│   │   ├── NightView.jsx  one night: story, scroll, run, repeat or dawn
│   │   ├── DawnView.jsx   the final free-writing task in real Python
│   │   └── Bits.jsx       dialogue, console, questions, Ledger page, line-limit interlude
│   ├── lib/               scroll building, trace playback, Pyodide loader, syntax colours
│   └── data/game.json     generated recordings (do not edit by hand)
├── tests/game.test.mjs
├── product.md
├── context.md
└── index.html             entry point
```

## Rules followed

- New submission under `new-pr-submissions/<concept-story-name>/`.
- All names and places are invented. English only.
- No backend, no LLM calls, no AI images. All art is hand-written SVG.
- No scores, stars or badges. Progress shows which nights are broken, stored in `localStorage` only.
