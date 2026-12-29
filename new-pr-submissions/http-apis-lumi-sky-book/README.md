# The Messenger Box: Lumi and the Sky Book

A story-based case study for **HTTP requests and APIs**. A storm separates two friends, and Tara uses a messenger, Lumi (the `requests` library), to ask Arun's Sky Book for help for her dry Valley.

## Concepts

1. Asking and answering: `import requests`, URLs, `requests.get`, `response.text`
2. Status codes: 200 and 404, `response.status_code`, `if` / `else`
3. HTTPS and the parts of a URL
4. APIs and JSON: `response.json()`, dictionary lookup, `try` / `except KeyError`
5. Sending data: `requests.post`, `json=`, 201 Created

## Why this matters for Python learners

HTTP is how Python programs get data from weather, payment, map and many other services. Every scene ends with the learner writing the Python.

## Entry point and how to run

Open `index.html` in a modern browser.

## Dependencies

None. It is a single HTML file and needs no installation or internet connection.

## Limitations

- The Sky Book server is simulated in the page. No real network requests are made.
- Python lines are checked by a small built-in interpreter that supports only what the story needs. It does not yet use PyBe's shared Pyodide runtime.


Author

Naveena Shivagourishetti (GitHub: noo-nine)
