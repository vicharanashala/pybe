# Golu Went Home Empty-Handed

An interactive story that teaches beginners how to loop over two lists together with Python's `zip()`.

**Author:** Sartaj Singh ([@kaizen-25](https://github.com/kaizen-25))

## The story

Nani hands out return gifts at her granddaughter's wedding: first guest, first gift, and so on. It works in the morning. In the evening there are five guests but only four gifts. She stops when the gifts run out, and Golu goes home with nothing. Nobody notices.

Python's `zip()` behaves the same way, which makes it both useful and easy to get wrong.

## Concepts

- `zip()`: walk through two lists together
- `zip()` stops at the shorter list without a warning
- `zip(..., strict=True)`: raise an error when the lengths differ
- `enumerate(..., start=1)`: count while looping

Learners should already know lists, `for` loops and `print()`.

## How the lesson goes

| Step | Screen | What the learner does |
|---|---|---|
| 1 | Nani's job | Works out which gift goes to the fourth guest |
| 2 | Hand out the gifts | Matches guests and gifts by position |
| 3 | Golu goes home sad | Hands out gifts until they run out, then finds out why Golu got nothing |
| 4 | Two lists, one walk | Changes the number of guests and gifts and watches the pairs |
| 5 | Say it in Python | Meets `zip()`, runs it and edits it |
| 6 | Number the line | Predicts what `enumerate()` prints, then fixes the starting number |
| 7 | Never miss a guest | Adds `strict=True` and reads the error |
| 8 | Your turn | Completes a loop, which is also tested with a room missing. A "Show answer" button fills in the correct code |

The first four steps have no code. Python appears once the learner has done the job by hand.

## Entry point and how to run

Open `index.html` in a modern browser. There is nothing to install.

## Dependencies

- Internet access to download Pyodide (Python in the browser) from jsDelivr. The first four steps work without it.
- Google Fonts for the typefaces. The page falls back to system fonts.

All drawings are inline SVG made for this story.

## PyBe integration

- **Python:** when PyBe's shared runner (`/learning/python-client.mjs`) is available, `js/python.js` uses it. Otherwise the page starts its own worker with the same Pyodide version.
- **Progress:** finished steps are saved under PyBe's key format, `pybe-learning-v1:zip-wedding-gifts`.
- There are no scores, stars, badges, or AI calls. The garland at the top only shows which steps the learner has finished or moved past with Next.

## Files

```text
zip-wedding-gifts/
├── index.html
├── styles.css
├── js/
│   ├── art.js       drawings of the guests and gifts
│   ├── python.js    runs the learner's Python
│   └── story.js     the eight screens and the checks
└── tests/
    └── check.mjs    runs the lesson's code in real Python
```

To run the check: `node tests/check.mjs` (Node 18+ and Python 3.10+).
