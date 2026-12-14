# Akbar & Birbal’s Royal Word Hunt

Author: ARUNADITYA RAGURAMAN

> **Suggested repository / folder name:** `regex-akbar-birbal-royal-word-hunt`

**Akbar & Birbal’s Royal Word Hunt** is a zero-dependency, browser-based interactive learning app that introduces Python regular expressions (`re.findall()` and `re.search()`) through two short stories set in Akbar’s royal court.

## How the Project Works

The app runs entirely in the browser using plain HTML, CSS, and JavaScript—no backend, build tools, or external libraries are needed. Each mission guides the learner through a five-stage flow:

1. **Mission Selection** — Choose between two lessons on the home screen:
   - **Find every match (`re.findall()`)**: Birbal scans a mixed stable list (`Horse 12 · Goat 5 · Horse 7 · Camel 3 · Cow 1 · Horse 31`) and collects every horse seal number.
   - **Find the first match (`re.search()`)**: Birbal checks an ordered palace arrival list (`Arrival list: Asha arrives · Dev arrives · Noor arrives`) and stops as soon as the first messenger is found.
2. **Story & Comprehension Check** — Read the scenario and the royal scroll, then enter the expected answer yourself before seeing any code (comma-separated numbers for the stable list, or the first messenger’s name).
3. **Concept Bridge** — A two-stage progressive reveal that first explains a plain-language Python scanning approach and then introduces the regex pattern (`\d+` or `\w+`) and matching `re` function.
4. **Synchronized Story & Code Walkthrough** — Step forward and backward through a 4-step walkthrough pairing **The Royal Message** (animated token highlights, Akbar & Birbal’s dialogue, and live reported output) with **The Python** (line-by-line highlighted code and plain-English explanations). In the `re.findall()` lesson, Step 3 animates Birbal collecting each horse tag one by one; in the `re.search()` lesson, later arrivals dim out once the first match is found.
5. **Interactive Coding Challenge** — Practice writing the Python function in a built-in `solution.py` editor (with `Tab` 4-space indentation, auto-indent on `Enter`, sample input/output, a collapsible hint, and a **Restore starter code** button):
   - **Mission 1**: Write `find_numbers(text)` using `re.findall(r"\d+", text)` to extract all numbers from a supply note.
   - **Mission 2**: Write `find_first_arrival(text)` using `re.search(r"(\w+) arrives", text)` to return the first messenger’s name, or `None` if nobody has arrived.

> **Note on code checking:** The **Check solution** button runs a focused JavaScript validator tailored to these two exercises—it checks the function signature, `re.findall`/`re.search` usage, `return` statement, and expected regex literal, then evaluates the regex against three built-in test cases. It is not a general Python interpreter.

## How to Use This Project

### 1. Launch the app

- **Open directly (easiest):** Open `index.html` in any modern web browser (Chrome, Edge, Firefox, Safari). No installation or build step is required.
- **Or serve locally:** Run any static server from the project folder, for example:
  ```bash
  python -m http.server 8000
  ```
  Then open `http://localhost:8000` in your browser.

### 2. Complete a lesson

1. On the welcome screen, click **Find every match** or **Find the first match**.
2. Read the story and scroll, type your answer under **Your Turn**, and click **Check my answer**.
3. Think through the prompt, then click **Reveal a Python approach** and **Reveal the regex idea**, followed by **Watch the story and code**.
4. Use **Next step** and **Previous step** to follow how each line of Python maps to Birbal’s actions, then click **Start coding challenge**.
5. Replace `pass` in the `solution.py` editor with your Python solution and click **Check solution** to test it against the 3 example cases.
6. Use **Need a hint?** if you get stuck, **Restore starter code** to reset the editor, or **← Back to stories** in the top bar at any time to switch missions.

## Project Files

- `index.html` — Page layout and containers for the home, story, concept, walkthrough, and coding challenge views.
- `style.css` — Parchment-inspired responsive styling, highlight animations, and code editor layout.
- `script.js` — Lesson content, step-by-step state & animations, editor keybindings, and focused challenge checker.
- `README.md` — Project overview, architecture notes, and usage instructions.
