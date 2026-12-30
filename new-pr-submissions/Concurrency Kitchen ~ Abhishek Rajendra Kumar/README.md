# 🍜 Concurrency Kitchen — Rush Hour

**Learn concurrency by running a busy restaurant.** Concurrency Kitchen is a browser-based, real-time simulation that turns ideas from programming—CPU work, I/O waits, scheduling, and asynchronous execution—into a hands-on kitchen challenge.

Instead of only reading definitions, you manage incoming customer orders and decide which station should process each step. Keep the kitchen moving, serve the shift target, and protect your reputation before time runs out.

## ✨ Features

- **Three-step onboarding:** short, animated cards introduce the rules, gameplay, and concurrency concepts before the first shift.
- **Two processing stations:** a single-slot Chef CPU and a two-slot Async oven.
- **Multi-stage customer orders:** each order moves through preparation, baking, and plating/serving.
- **Two ways to dispatch:** select a ticket and use the dispatch buttons, or drag the ticket directly onto its matching station.
- **Real-time challenge:** customer patience, a shift countdown, score, streak bonuses, and reputation hearts.
- **Three progressive shifts:** each shift increases the target and tightens the time/patience constraints.
- **Subtle synthesized sound effects:** feedback for card transitions, clicks, dispatches, completed orders, missed orders, and pause/resume. No external audio files are needed.
- **Live runtime log:** follow ticket arrivals, dispatches, completed stages, and missed orders.
- **Responsive interface:** designed to work on desktop and adapt to smaller screens.

## 🎮 How to Play

1. Open the game and go through the three onboarding cards.
2. Select **Yes, let's play** to start the first shift.
3. Read the selected ticket to see which processing stage it needs next.
4. Send the ticket to the correct station:
   - **Chef CPU:** preparation and plating. It can process one job at a time.
   - **Async oven:** baking and I/O-wait work. It has two available slots.
5. Dispatch the next stage when the previous stage is complete. An order is served after all its stages are finished.
6. Keep an eye on customer patience and the shift timer. A missed order costs one reputation heart; losing all three hearts ends the shift.
7. Serve the required number of orders before time runs out to complete the shift.

### Drag and Drop

During an active shift, drag an order ticket onto its matching station:

- Drop a preparation or plating ticket onto **Chef CPU**.
- Drop a baking / I/O-wait ticket onto **Async oven**.

The station highlights while a ticket is over a valid drop area. The game checks whether the ticket is still active, whether the station matches the next stage, and whether capacity is available. If you prefer, the original select-and-dispatch buttons remain available.

## 🧠 Concepts Demonstrated

| Concept | Kitchen analogy | What it illustrates |
|---|---|---|
| Sequential execution | One chef completes work in order | A task proceeds step by step rather than overlapping with another task on the same worker. |
| CPU-bound work | Chef CPU prepares and plates | Compute work occupies the CPU worker while it is being processed. |
| I/O-bound work | An order waits in the Async oven | Some operations spend time waiting for an external operation to finish. |
| Concurrency | Chef and oven make progress during overlapping periods | Multiple tasks can make progress over the same period, even if they do not execute in parallel. |
| `async` / `await` | A coroutine yields while waiting for baking/I/O | An asynchronous task can pause at an `await`, allowing other ready work to proceed. |

> **Learning note:** This game is a simplified visual model of scheduling and asynchronous work. It does not execute Python code, create real threads, or run actual `asyncio` coroutines. Async programming and parallel execution are not the same thing: asynchronous code can enable concurrency without automatically making operations run in parallel.

## 🚀 Run Locally

No package installation, build step, or framework setup is required. The project uses plain HTML, CSS, and JavaScript.

### Option 1: Python's local web server

1. Download or clone this project.
2. Open a terminal in the project folder (the folder containing `index.html`).
3. Run:

   ```bash
   python -m http.server 5500
   ```

4. Open [http://localhost:5500](http://localhost:5500) in your browser.

### Option 2: Open the file

You can also open `index.html` directly in a modern browser. If you encounter browser restrictions, use the local server method above.

## 🗂️ Project Structure

```text
python-concurrency-playground/
├── index.html          # Game layout, stations, onboarding and result screens
├── css/
│   └── kitchen.css     # Styling, responsive layout and animations
├── js/
│   └── kitchen.js      # Game state, ticket flow, dispatch, drag-and-drop and sounds
└── README.md
```

## 🛠️ Built With

- HTML5
- CSS3
- Vanilla JavaScript
- Web Audio API for synthesized sound effects
- HTML Drag and Drop API for ticket interactions

## 🤝 Contributing

Contributions, bug reports, and suggestions are welcome.

1. Fork the repository.
2. Create a feature branch:

   ```bash
   git checkout -b feature/your-change
   ```

3. Make your changes and test the game in a modern browser.
4. Commit and push your branch:

   ```bash
   git add .
   git commit -m "Describe your change"
   git push origin feature/your-change
   ```

5. Open a Pull Request with a clear description of the change and, where useful, screenshots or a short recording.

Please keep the learning experience clear and the gameplay interactions consistent with the existing station and ticket rules.

## 📄 License

No license has been specified yet. Unless a license is added to the repository, the project's reuse and redistribution terms are not explicitly granted.
