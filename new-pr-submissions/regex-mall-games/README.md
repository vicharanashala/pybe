# Mall Story Chapters

An interactive, story-based introduction to regular expressions in python. The project uses a mall adventure to teach learners how to search text, compare `match` and `search`, extract patterns, and count results.

## Chapters

### Chapter 1 — Finding a shop in mall

The mall explorers search a directory of shop names and learn the difference between `re.match()` and `re.search()`.

The chapter demonstrates:

- `re.match()` for checking the beginning of text
- `re.search()` for looking anywhere in text
- Building Python code with drag-and-drop blocks
- Automatically reading dialogue with browser speech synthesis when supported

### Chapter 2 — Who Is Smart?

Ram and his friends inspect parking records to find the slots containing Jaguars.

The chapter demonstrates:

- `re.search()` for finding a word in text
- `re.findall()` for extracting parking-slot patterns
- Counting matching records
- Completing a drag-and-drop code puzzle
- Checking understanding with a short quiz

The correct Jaguar slots are `C3, D1, E3, E4, F3`, for a total of `5`.

## Run the Project

No package installation or build step is required. Open `index.html` directly in a modern browser, or serve the folder locally:

```bash
cd pybe-main/new-pr-submissions/regex-mall-games
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Project Files

| File | Purpose |
| --- | --- |
| `index.html` | Chapter-selection landing page |
| `chapter1.html` | Jaguar parking-record lesson |
| `chapter2.html` | Mall directory and `match`/`search` lesson |
| `script.js` | Interactive lesson behavior |
| `style.css` | Shared layout and component styles |
| `mall-opening.jpg` | Chapter artwork |
| `match-animation.gif` | `re.match()` animation |
| `search-animation.gif` | `re.search()` animation |

## Browser Requirements

Use a current version of Chrome, Edge, Firefox, or another modern browser. Drag-and-drop, keyboard block placement, and the Web Speech API are supported; available voices and speech behavior may vary by browser and operating system.
