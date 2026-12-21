# The Cricket Scorer's Notebook

A story-driven PyBe case study that teaches **Python dataclasses**.

You are the scorer for a school cricket match between class 8B and class 8C. Every batter needs a card, and the cards need to hold facts, describe themselves, and be comparable. You write all of that by hand first, feel how repetitive it gets, and only then meet `@dataclass`.

Contributed by Amrit (GitHub: add your username here)

## Concepts covered

- Why facts that belong together are bundled into a class
- `__init__`, `__repr__` and `__eq__`, written by hand
- `@dataclass` and annotated fields (`name: str`)
- Default values, and why fields with defaults come after fields without
- `field(default_factory=list)` and why a plain `[]` default is refused
- Choosing between a dataclass and a plain class

The learner should already know what a class and a method are. PyBe already has classes studies for that (for example `classes-why-classes-exist`).

## How the lesson goes

| Stage | Title | What happens |
|---|---|---|
| 1 | Match day | No code. Decide what a batter's card should hold. |
| 2 | Drawing the blueprint | Write `__init__` for a `Player` class. |
| 3 | Reading a card aloud | Print a card, see the memory address, then write `__repr__`. |
| 4 | The same player twice | Compare two identical cards, get `False`, then write `__eq__`. |
| 5 | The shortcut | See the hand-written class next to a dataclass, then write the dataclass. |
| 6 | A late arrival | Add defaults, see why `shots: list = []` is refused, then use `default_factory`. |
| 7 | Practice in the nets | Three short rounds: predict an output, fix a missing decorator, fix field order. |
| 8 | The final over | Pick dataclass or plain class for three situations, then write a `Match` dataclass. |

Each stage unlocks once the previous one is finished. Wrong answers get an explanation, code steps list which checks passed and which did not, and there are hints. After three failed runs a worked answer can be shown. There are no scores, stars or badges.

## Entry point

`index.html`

## Dependencies

- A modern browser
- Internet access the first time you run Python. The study downloads Pyodide (Python in the browser) from jsDelivr, and Google Fonts for the typefaces. The page still loads without the fonts.

No build step, no npm packages, no server code, and no calls to any AI or model service.

## How to run

From this folder:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

Learner code runs in a Web Worker, so an endless loop is stopped after 6 seconds instead of freezing the page.

## Files

```
index.html          page shell
css/styles.css      ruled-notebook look
js/lessonData.js    all story text, questions, starter code, answers and Python checks
js/lessonEngine.js  builds the pages from lessonData.js
js/pyRunner.js      loads Pyodide in a worker and runs code plus checks
```

To change the lesson, edit `lessonData.js`. Each code step has a `starter`, a `solution` and a `checks` block. Inside `checks`, `expect(label, test, hint)` is available.

## Notes for reviewers

- The checks were run against every step's solution (all pass) and every starter (none pass), using Pyodide 0.26.4.
- I also tried several likely wrong answers, such as `__repr__` that prints instead of returning, `shots` defaulting to `None`, and a changed default for `overs`. Each one fails with a useful hint.
- When promoting this to `case-studies/`, the Python runner in `pyRunner.js` can be swapped for the shared PyBe worker. `lessonData.js` does not depend on it.
