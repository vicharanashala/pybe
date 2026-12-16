# Radha’s First Password: Secret Protocol

## Submission status

New study submitted for review. The original standalone application is preserved in this folder. It has not been promoted to `case-studies/` or registered as an integrated PyBe lesson.

## Concepts

The story introduces secure randomness for password and token generation, with Python examples for `random` and `secrets`. Activities cover random choices and ranges, character selection, numeric codes, secure tokens, and password construction. The examples explain why `random` is suitable for games and simulations while `secrets` is intended for security-sensitive values. The browser uses Web Crypto only to demonstrate random outcomes; it does not execute the displayed Python.

## Story and entry point

Open `index.html`. The authored order is four opening story scenes, followed by four chapters spanning twelve numbered sectors, chapter transitions, the final devices and the vault ending. Learners can use the story controls and sector navigation as authored. The detailed sequence and original run notes are in `ORIGINAL_README.md` and `script.js`.

## Dependencies

- A modern browser with JavaScript and Web Crypto support.
- No package installation, server, third-party libraries, network services or external assets.
- Keep `index.html`, `script.js` and `style.css` together.

## Run

Open `index.html` directly in a browser. If your browser restricts local file behavior, serve this folder with any static HTTP server and open the served `index.html`.

## PyBe integration notes

This intake copy retains its submitted standalone UI and story flow for review. It currently does not use PyBe’s shared Python execution, progress or lesson UI; its displayed Python is explanatory text, not runnable code. Any reviewed integration should preserve the authored sequence and special interactions while using the shared runtime and progress infrastructure. Keep this submission in `new-pr-submissions/` until that review and integration are complete.

## Author credit

Author: Hema Harshini Pydimarri. `ORIGINAL_README.md` preserves the source README as provided.

