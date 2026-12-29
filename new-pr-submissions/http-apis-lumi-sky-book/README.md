# Lumi and the Sky Book

A story-based case study for **HTTP requests and APIs**. A prosperous valley has lost its rain, and a storm has cut it off from the Keeper of the Sky Book. Tara, a girl from the village, asks him for help through a messenger, Lumi (the `requests` library).

## Concepts

1. Asking and answering: `import requests`, URLs, `requests.get`, `response.text`
2. Status codes: 200 and 404, `response.status_code`, `if` / `else`
3. HTTPS and the parts of a URL
4. APIs and JSON: `response.json()`, dictionary lookup, `try` / `except KeyError`
5. Sending data: `requests.post`, `json=`, 201 Created

## Why this matters for Python learners

HTTP is how Python programs get data from weather, payment, map and many other services. Every scene ends with the learner writing the Python.

## How it plays

One screen with no scrolling. Each step shows one thing: a line of story or a character's thought, then its Python parallel, then a tap-to-build code task. Each scene earns something for the Valley, and a summary closes the story.

## Entry point and how to run

Open `index.html` in a modern browser.

## Dependencies

None. It is a single HTML file and needs no installation or internet connection.

## Limitations

- The Sky Book server is simulated in the page. No real network requests are made.
- Learners build code from tiles. The page checks the order of the tiles and does not execute Python, so it does not use PyBe's shared Pyodide runtime.

## Author

Naveena Shivagourishetti (GitHub: noo-nine)
