# The Lunchbox That Never Forgets

**An interactive story about Python's mutable default arguments**

By **Putta Venkata Sai** — PyBe New PR Submission

---

## Concept taught

**Mutable default arguments** — Python evaluates default argument values *once* at function
definition time. If the default is a mutable object (list, dict, set, …), every call that
omits that argument modifies the same shared object, leading to surprising accumulated state.

**The fix:** Use `None` as the default sentinel value and create the mutable object inside
the function body.

---

## Story

Leo writes `def pack_lunch(snack, lunchbox=[])` to auto-create lunchboxes. He discovers that
Monday's apple is still in his lunchbox on Tuesday, and Wednesday too — until head chef Guido
explains the mutable default gotcha and shows the `lunchbox=None` fix.

---

## Tech stack

| Layer    | Tech                                |
|----------|-------------------------------------|
| Frontend | React 18 + Vite (plain JavaScript)  |
| Backend  | Node.js + Express                   |
| Styling  | Plain CSS (no Tailwind, no UI lib)  |
| Port     | Frontend 5741 · Backend 3741        |

---

## Run locally

**Install dependencies:**

```powershell
npm install --prefix server
npm install --prefix client
```

**Run both servers:**

```powershell
npm install         # installs concurrently
npm run dev
```

Then open [http://localhost:5741](http://localhost:5741).

---

## Features

| Tab          | Description                                                        |
|--------------|--------------------------------------------------------------------|
| 📖 Story     | 8-slide two-phase interactive story: Phase 1 tells Leo's lunchbox mystery without any code (Slides 1–5), and Phase 2 reveals the Python code, memory inspector, and `lunchbox=None` fix (Slides 6–8) |
| 🧠 Concept   | Story → Python concept mapping table, code deep-dive, golden rule |
| 📝 Quiz      | 5-question quiz with server-validated answers and score           |

---

## Project layout

```
Putta Venkata Sai/
├── package.json              # root dev runner (concurrently)
├── .gitignore
├── README.md
├── client/                   # React + Vite frontend
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── src/
│       ├── main.jsx
│       ├── App.jsx           # tab navigation shell
│       ├── index.css         # all styles, warm orange theme
│       └── components/
│           ├── CodeBlock.jsx      # syntax-highlighted Python
│           ├── StoryView.jsx      # visual interactive story slides
│           ├── ConceptView.jsx    # concept map + deep explanation
│           └── QuizView.jsx       # 5-question API-backed quiz
└── server/
    ├── package.json
    └── src/
        └── index.js          # Express server with /api/quiz endpoint
```

