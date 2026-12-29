# Ritu Club: is our ritucharya habit working?

Author: Anagha P V

**Folder name:** `serialization-json-csv-ritu-club`

A story-driven browser lesson that teaches Python's **`json` and `csv` modules**. Asha coordinates a college health club whose 200 members log how they try to follow ritucharya (the seasonal regimen). You help her turn their files into an answer she can trust.

## Concepts covered

One idea, serialization: memory vs saved data, nested vs tabular data, what survives a round trip, CSV as text, reading failures, and choosing a format.

## How the learning flows

Every chapter runs: problem, concept, try it (season challenge and activity), build it (drag or tap code pieces), result. A cheat sheet closes the study.

Chapters: The Sunday report; Two shapes of data; Does it come back the same?; Everything is text; The broken upload; The report.

Solving a season challenge lights one ritu on the wheel. There are no scores, points, stars or badges.

## How the Python runs

Real Python runs in the browser through Pyodide (v0.27.7, from jsDelivr), in a web worker with a 10-second limit. Each run starts from the same files. Checks in `js/lessons.js` run after the learner's code.

## Entry point

`index.html`

## Dependencies

* A modern browser.
* Internet access the first time Python runs, to download Pyodide.
* No npm packages, build step, backend, LLM calls or generated images.

## How to run

Serve the folder (`file://` blocks modules and workers):

```bash
cd serialization-json-csv-ritu-club
python3 -m http.server 8000
```

Then open <http://localhost:8000>, or use <https://ritu-serialization-study.vercel.app/>.

## Project files

* `index.html`, `css/style.css`: page shell and theme
* `js/app.js`: routing, cards, activities, code builder
* `js/game.js`: season challenges, ritu wheel, chapter accent colours
* `js/lessons.js`: story, concepts, activities, code pieces, checks, cheat sheet
* `js/runner.js`, `js/python.worker.js`, `js/harness.py`: run the Python
* `data/ritus.json`: the six ritus
* `tools/verify_lessons.py`: checks the answers in CPython (needs Python and Node)

## Checking the lessons

```bash
python3 tools/verify_lessons.py
```

Each answer must pass, and one wrong piece per chapter must be caught.

## Content notes

* Ritu Club, its members and their numbers are fictional.
* Seasonal content is a simplified summary of a talk on ritucharya by Dr Padmavathi Pramod K S (<https://www.youtube.com/watch?v=O8BF1NVsRtE>), which cites the Charaka Samhita.
* The month ranges are **not** from the talk. They use the common two-months-per-season approximation, and traditions differ.
* Educational only, not medical advice.
