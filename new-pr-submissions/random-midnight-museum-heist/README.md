# The Midnight Museum Heist — Python `random` Module Adventure

**Author:** Krisha Sharma (`@krisha1904`)  
**Core Python Concept:** Python `random` module (`randint()`, `choice()`, `shuffle()`, `sample()`, `randrange()`)  
**Target Audience:** Python beginners

## Overview

**The Midnight Museum Heist** is an interactive, story-driven Python learning game set inside a mysterious museum at midnight. Playing as **Agent Alex** alongside holographic AI guide **NOVA**, learners first complete **Operation Zero – The First Signal** (a guided, interactive training mission demonstrating why programs need unpredictability) and then infiltrate five museum security wings to recover the stolen diamond, **The Heart of Time**, from **The Phantom**.

Rather than teaching syntax upfront, each level follows a discovery-first flow:
1. Experience a security challenge driven by Python's `random` module.
2. Solve the interactive mission puzzle.
3. Inspect the exact Python code behind the level line by line.
4. Practice writing real Python in the coding terminal and verify understanding with concept checks.

## Concepts Covered

- **Operation Zero (Introductory Training):** Why programs use randomness (`import random`), live Museum Security Simulation powered by `random.choice()`, interactive Python Lab, and readiness decision.
- **Level 1 — Security Gate:** `random.randint(0, 50)`, variables, loops, `if`/`elif`/`else`, comparisons, `break` (6 attempts with High/Low hints).
- **Level 2 — Guard Patrol:** `random.choice(sequence)` and Python lists across four museum locations.
- **Level 3 — Hidden Clues:** `random.shuffle(list)` and in-place list mutation via drag-and-drop clue reconstruction.
- **Level 4 — Laser Maze:** `random.sample(population, k)` (unique selections without replacement) to disarm vault traps and recover *The Heart of Time*.
- **Level 5 — The Phantom's Memory Trap:** `random.randrange(start, stop)`, half-open ranges, and two interactive memory rounds (Easy: 3 symbols, Medium: 5 symbols) before unlocking the final museum escape.

## PyBe Infrastructure Integration

- **Shared Python Runtime (`library/learning/python-client.mjs`):** All level `random` generation, Operation Zero simulations, and Level 1–5 coding exercise execution + `ast` verification run in PyBe's shared browser Pyodide Web Worker (`runPython()`).
- **Shared Progress Tracking (`shared/story-progress.mjs`):** Level and coding exercise completions persist via `createStoryProgressHook(React)` without local learner scores or agent ranks.
- **Shared Native UI Portal (`client/src/learning/AuthoredStory.jsx`):** Mounted through `<AuthoredStory>` in `frontend/src/main.jsx` with `completionHeading="MISSION ACCOMPLISHED!"` and scoped shadow-DOM styling.

## Entry Points

- **HTML Entry Point:** `frontend/index.html`
- **React / `AuthoredStory` Entry Point:** `frontend/src/main.jsx` -> `frontend/src/App.jsx`

## Project Structure

```text
random-midnight-museum-heist/
├── README.md
└── frontend/
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── vite.config.js          # Resolves PyBe shared runtime & story-elements.css cleanly
    ├── public/assets/          # Local museum scene artwork
    └── src/
        ├── App.jsx             # Integrated with shared/story-progress.mjs
        ├── main.jsx            # Integrated with client/src/learning/AuthoredStory.jsx
        ├── components/         # UI components & CodeExercise terminal
        ├── data/lessons.js     # Curriculum, code walkthroughs, exercises, quizzes
        ├── screens/            # Operation Zero intro, Levels 1-5, debriefs, completion
        ├── styles/theme.css
        └── utils/
            ├── pybeRunner.js   # PyBe shared runPython() + in-Python AST exercise verifier
            ├── gameEngine.js   # Browser Level 1-5 state powered by Python random via runPython()
            ├── api.js
            └── sound.js        # Web Audio API sound effects
```

## Dependencies

- **Node.js 20+** and **npm**
- Frontend packages listed in `frontend/package.json`: `react`, `react-dom`, `lucide-react`, `tailwindcss`, `@tailwindcss/vite`, `@vitejs/plugin-react`, `vite`
- PyBe shared runtime packages at repository root: `library/learning/python-client.mjs`, `shared/story-progress.mjs`, `client/src/learning/AuthoredStory.jsx`

## Local-Only Compliance

This submission operates completely locally with no external LLM APIs, cloud AI SDKs, or remote AI image generation calls. All scene illustrations are stored locally in `frontend/public/assets/`, audio uses the browser Web Audio API, and Python executes in PyBe's isolated browser Pyodide worker.

## How to Run Locally

```bash
cd frontend
npm install
npm run dev
```

Then open `http://localhost:5173` in your browser (note: first Python execution downloads Pyodide once via PyBe's shared worker).

### Production Build Check
```bash
cd frontend
npm run build
```

## Author Credits

Original author & developer: **Krisha Sharma** (`@krisha1904`). Preserved intact per Vicharanashala PyBe contribution guidelines.
