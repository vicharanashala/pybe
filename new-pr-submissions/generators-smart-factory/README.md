# The Smart Factory: The Overheating Conveyor 🏭⚙️
### PyBe Interactive Discovery Lab — Python Generators, Iterators & `yield`

[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)](https://python.org)
[![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla%20ES6%2B-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Tests](https://img.shields.io/badge/Unit%20Tests-4%2F4%20Passing-success)](#-automated-testing)
[![Dependencies](https://img.shields.io/badge/Dependencies-Zero%20(Pure%20Local)-brightgreen)](#-how-to-run-locally)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

> **Contributed by:** Vighnesh Bhilare ([@vighneshbhilare2005](https://github.com/vighneshbhilare2005))  
> **Affiliation:** Production Engineering, VJTI Mumbai & Data Analytics, IIT Madras  
> **Platform:** [PyBe (Python by Experience)](https://github.com/vicharanashala/pybe), Vicharanashala, IIT Ropar

---

## 🌟 Executive Overview

**The Smart Factory** is a story-driven, interactive open-source discovery lab created for **PyBe**.

Rather than teaching Python Generators deductively through abstract grammar rules (`yield`, iterator protocol, `__iter__`, `__next__`), this module is designed so that **even a school student or beginner with zero coding background** can understand the real-world purpose of `yield` and `next()`.

Set in the **Precision Motors** plant in Pune, learners discover why piling 500,000 bearings on an inspection table breaks the table (crashing the computer's RAM with an `Out of Memory` error), and how replacing the table with an **automated conveyor belt** lets them process items one by one on demand with almost zero memory.

---

## 🎨 Pedagogical Architecture (6 Interactive Stages)

1. **Stage 1 — The Scenario:** Shift Supervisor Sharma welcomes the learner to Line #4 (High-Speed Bearing Assembly). A plant incident report introduces the mission in a friendly, story-first format.
2. **Stage 2 — The Problem (The Heavy Table Disaster):** An interactive table loading experiment where learners drag a slider to pile boxes on an inspection table until the table visibly collapses with an Out-of-Memory warning.
3. **Stage 3 — The Big Idea (The Conveyor Breakthrough):** Side-by-side visual comparison between "The Piling Way (List)" vs "The Conveyor Way (Yield)" with clear pros and cons.
4. **Stage 4 — Factory Playground (The Live Conveyor Simulator):** A playful, light-themed factory floor simulation. The conveyor belt rotates, bearings advance on demand, an animated laser scanner checks vibration telemetry for surface cracks (good vs defective bearings), and users control the stream via **"Pull Lever: next()"** or auto-mode with subtle audio feedback.
5. **Stage 5 — How Code Does It (The Bridge):** Language-independent conceptual mapping followed by a concise 4-line Python snippet comparing the list accumulator to `yield` and `next()`.
6. **Stage 6 — Knowledge Quiz:** 3 balanced multiple-choice questions (no longest-answer bias), followed by an interactive shift completion card confirming mastery of `yield` and `next()`.

---

## 💡 The Pedagogical Mapping

| Physical Factory Reality | Python Construct | Pedagogical Intuition |
| :--- | :--- | :--- |
| **Warehouse Batch Staging:** Stacking 500,000 bearings on the table before inspecting part #1. The table collapses. | Regular Function returning a `list` (`return [batch]`) | **Eager Evaluation:** Allocates all items in RAM at once ($O(N)$ space complexity). |
| **Automated Conveyor Belt:** Fabricating one bearing, rolling it past the sensor, inspecting it, and packing it immediately. | Python Generator (`yield item`) | **Lazy Evaluation:** Values produced on-demand; only 1 item in RAM ($O(1)$ space complexity). |
| **Conveyor Hand Lever:** The inspector pulling the lever to bring the next bearing into the sensor station. | `next(stream)` | Freezes execution state at `yield`, passes control to caller, resumes upon demand. |
| **Raw Material Hopper Empty:** The factory shift runs out of raw metal blanks. | `StopIteration` Exception | Natural end-of-stream signal handled seamlessly by Python's `for` loops. |
| **Continuous 24/7 Monitoring:** Factory vibration sensor streaming readings indefinitely. | Infinite Generator (`while True: yield`) | Streams that cannot exist as a list because an infinite list requires infinite RAM. |

---

## 📁 Repository Structure

```text
generators-smart-factory/
├── index.html            # Light & attractive 6-stage interactive web discovery lab
├── style.css             # Modern clean light-themed UI styling
├── app.js                # State machine, physics simulator, and Web Audio synthesis
├── simulation.py         # Standalone RAM profiling benchmark companion script
├── test_generators.py    # Automated unit test suite verifying iterator protocol
├── README.md             # Project documentation and pedagogical blueprint
├── context.md            # Educational motivation and cognitive design
└── product.md            # Product specification and learner journey
```

---

## 🚀 How to Run Locally

### 1. Interactive Web Discovery Lab
**Zero setup required.** Open `index.html` directly in any web browser (Chrome, Edge, Firefox, Safari):
* Simply double-click `index.html` in your file manager, OR
* In terminal:
  ```bash
  python -m http.server 8000
  ```
  Visit `http://localhost:8000` in your browser.

### 2. Python Simulation & Memory Benchmark
To run the live factory simulation and memory measurement:
```bash
python simulation.py
```

### 3. Automated Testing
Run the comprehensive test suite verifying the generator mechanics:
```bash
python test_generators.py
```

---

## 🎯 Verification & Quality Gates

* [x] **Zero Dependencies:** Runs locally without npm, node_modules, Docker, or external databases.
* [x] **Local-Only Compliant:** No paid API keys or external LLM connections.
* [x] **Light & Accessible UI:** Modern bright theme with high-contrast text and responsive layout.
* [x] **Cross-Platform:** Tested and passing on Windows, Linux, and macOS.
