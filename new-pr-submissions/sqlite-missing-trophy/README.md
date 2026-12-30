# The Missing Trophy

**Folder name:** `sqlite-missing-trophy`
**Author:** Parneet Kaur (GitHub: Raavi29)

A detective game that teaches Python's built-in `sqlite3` module. A college trophy has vanished and the only evidence is the hall's door log, a small SQLite file. The learner questions it with real Python until one name is left.

It covers the pending topic **SQLite & databases** (store, query, and update persistent records using SQL).

## The opening story

The study starts with a module that has no code and no technical words. The learner finds the empty shelf, hears three unsure witnesses, then searches a messy paper register by hand and asks a tidy copy of the same page the same question. Only then are the words database and SQLite introduced, with the reasons people need them. The last scene puts each step beside its line of Python and leads into the first chapter.

## Concepts covered

| Chapter | Python and SQL |
|---|---|
| Open the file | `sqlite3.connect`, `execute`, cursors, `fetchall`, `SELECT` |
| Close the gap | `WHERE`, `BETWEEN`, `DISTINCT`, comparing times stored as text |
| Put names to cards | `JOIN`, primary keys |
| Joel's apostrophe | `sqlite3.OperationalError`, `?` placeholders, SQL injection |
| Who never left? | `COUNT`, `GROUP BY`, `HAVING` |
| Name them | `INSERT`, `commit`, the connection as a context manager |

## How the learning flows

After the opening story, each chapter gives a problem from the case, asks for a decision, then hands over code with a gap or a fault in it. The explanation comes after the learner's own code has worked. Two chapters fail on purpose the first time: an f-string breaks on the name D'Souza, and a note disappears because nobody called `commit()`.

Twelve ID cards stay beside the code. The people in the rows a query returns light up, so the learner can see a filter or a join working.

There are no scores, stars or badges.

## Entry point

`index.html`

## Dependencies

- A modern browser.
- Internet access for the first run, to download Pyodide 0.27.7 and its `sqlite3` package from jsDelivr.
- No npm packages, build step, backend, LLM calls or generated images. Fonts are included in `fonts/`.

## How to run

Open `index.html`, or serve the folder:

```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

## Project files

- `js/intro.js`: the opening story
- `js/chapters.js`: case story, decisions, starter code, hints and explanations
- `js/harness.js`: the Python that builds the database, runs the learner's code and checks the rows
- `js/runner.js`: runs that Python in a web worker, with a ten-second limit
- `js/wall.js`: the ID cards
- `js/app.js`: page flow and saved progress
- `tests/check.py`: runs every chapter in ordinary Python

## Checking the lessons

```bash
python3 tests/check.py
```

Every answer must pass, every starter must fail with a useful message, and the story must agree with the data. This needs Python 3 and Node.

## Credits

- Fonts: Anek Latin by Ek Type and Martian Mono by Evil Martians, both under the SIL Open Font License (texts in `fonts/`).
- The college, the people and the events are fictional.
