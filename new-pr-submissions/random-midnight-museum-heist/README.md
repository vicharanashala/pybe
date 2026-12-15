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
4. Practice writing real Python in the sandboxed coding terminal and verify understanding with concept checks.

## Concepts Covered

- **Operation Zero (Introductory Training):** Why programs use randomness (`import random`), live Museum Security Simulation, interactive `random.choice()` Python Lab, and readiness check.
- **Level 1 — Security Gate:** `random.randint(0, 50)`, variables, loops, `if`/`elif`/`else`, comparisons, `break` (6 attempts with High/Low hints).
- **Level 2 — Guard Patrol:** `random.choice(sequence)` and Python lists across four museum locations.
- **Level 3 — Hidden Clues:** `random.shuffle(list)` and in-place list mutation via drag-and-drop clue reconstruction.
- **Level 4 — Laser Maze:** `random.sample(population, k)` (unique selections without replacement) to disarm vault traps and recover *The Heart of Time*.
- **Level 5 — The Phantom's Memory Trap:** `random.randrange(start, stop)`, half-open ranges, and two interactive memory rounds (Easy: 3 symbols, Medium: 5 symbols) before unlocking the final museum escape.

## Entry Points

- **Backend Entry Point (API + Built App Server):** `backend/app.py`
- **Frontend Entry Point (Vite / React):** `frontend/index.html` -> `frontend/src/main.jsx`

## Project Structure

```text
random-midnight-museum-heist/
├── README.md
├── backend/
│   ├── app.py              # Flask API + static production server
│   ├── game_engine.py      # Level 1-5 mechanics using Python's random module
│   ├── python_sandbox.py   # AST-validated isolated Python 3 runner & exercise grader
│   ├── requirements.txt    # flask, flask-cors, pytest
│   └── test_app.py         # Automated backend & sandbox tests
└── frontend/
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── vite.config.js
    ├── public/assets/      # Local museum scene artwork
    └── src/                # React UI, Operation Zero intro, Levels 1-5, and debriefs
```

## Dependencies

- **Python 3.10+** with packages in `backend/requirements.txt`:
  - `flask`
  - `flask-cors`
  - `pytest` (for running automated tests)
- **Node.js 20+** and **npm** (packages listed in `frontend/package.json`):
  - `react`, `react-dom`, `lucide-react`, `tailwindcss`, `@tailwindcss/vite`, `@vitejs/plugin-react`, `vite`

## Local-Only Compliance

This submission operates completely locally with no external LLM APIs, cloud AI SDKs, or remote AI image generation calls. All scene illustrations are stored locally in `frontend/public/assets/`, audio uses the browser Web Audio API, and student Python exercises run in an isolated local Python subprocess sandbox (`backend/python_sandbox.py`).

## How to Run Locally

### 1. Install Backend Dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 2. Build Frontend & Run Combined App (Recommended)
```bash
cd frontend
npm install
npm run build
cd ../backend
python app.py
```
Then open `http://127.0.0.1:5000` in your browser.

### 3. Development Mode (Separate Frontend + Backend)
Terminal 1 (Backend on port `5000`):
```bash
cd backend
python app.py
```
Terminal 2 (Frontend Vite dev server on port `5173`, proxying `/api` to `5000`):
```bash
cd frontend
npm install
npm run dev
```

### 4. Run Automated Tests
```bash
cd backend
pytest -v test_app.py
```

## Author Credits

Original author & developer: **Krisha Sharma** (`@krisha1904`). Preserved intact per Vicharanashala PyBe contribution guidelines.
