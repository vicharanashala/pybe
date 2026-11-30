# Product Document: The Smart Factory Assembly Line

## 1. Problem Statement
Learners who understand loops and functions frequently struggle to understand *lazy evaluation* and *generators*. They know the keyword `yield` exists, but cannot explain how it differs from `return`, why it remembers internal variables, or when to choose a generator over a list.

## 2. Target Audience
* School students and beginner programmers with zero prior coding knowledge.
* Engineering and Data Analytics students transitioning to data-heavy or memory-constrained workloads.

## 3. Product Architecture & User Journey

The module is structured as a guided 6-phase discovery journey in a clean, light, and attractive aesthetic:

```text
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│ 1. The Scenario │ ──> │ 2. The Problem  │ ──> │ 3. The Big Idea │
│ (Factory Story) │     │ (Table Crash)   │     │ (Conveyor Belt) │
└─────────────────┘     └─────────────────┘     └─────────────────┘
                                                         │
                                                         ▼
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│ 6. Knowledge Q  │ <── │ 5. Code Bridge  │ <── │ 4. Factory      │
│ (Shift Done 🎉) │     │ (Short Snippet) │     │    Playground   │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

### Stage 1: The Scenario (Welcome to Line #4)
* **Setting:** Shift Supervisor Sharma welcomes the learner to Precision Motors in Pune.
* **Story:** Line #4 manufactures high-speed roller bearings. 500,000 bearings need vibration testing, but the plant terminal crashed with an alarm.
* **Goal:** A friendly, jargon-free hook establishing the industrial context.

### Stage 2: The Problem (The Heavy Table Disaster)
* **Interactive Experiment:** Learners slide a box-loading slider from 10,000 to 500,000 boxes.
* **Visual Cause & Effect:** As boxes pile on the table, RAM fills up, the table strains and shakes, and finally collapses under 500,000 boxes with a visual crash overlay.
* **Intuition:** The inspector only has two hands to check one part at a time. Why pile 500,000 on the table?

### Stage 3: The Big Idea (The Conveyor Breakthrough)
* **Conceptual Contrast:** Piling boxes on a table (List = $O(N)$ RAM) vs. An automated conveyor belt (Generator = $O(1)$ RAM).
* **Takeaway:** A conveyor belt delivers one part, pauses, and only moves when asked.

### Stage 4: Factory Playground (Interactive Conveyor Simulator)
* **Simulation Mechanics:** 
  * Rotating conveyor belt with moving track stripes and roller wheels.
  * Parts hopper feeding bearing blanks into the stream.
  * Laser scanner arm illuminating bearings and computing vibration telemetry.
  * Defect detection: healthy bearings pass with a green glow (120 Hz); defective bearings shake with a red alert (135 Hz surface crack).
  * Interactive controls: **"Pull Lever: next()"**, Continuous Auto-Stream, Speed Toggles, and subtle audio feedback via the Web Audio API.
  * **Strictly zero code on this page** to keep learners focused on the physical intuition.

### Stage 5: How Code Does It (The Bridge)
* **Conceptual Mapping:** Translating "Pause & Give" to `yield`, and "Conveyor Lever" to `next()`.
* **Short Code Snippet:** A clean 4-line comparison showing the list accumulator versus the generator stream.

### Stage 6: Knowledge Quiz & Mastery Completion
* **3 Balanced MCQs:** Tested to eliminate "longest answer is correct" bias.
* **Completion Card:** Upon correctly solving all 3 questions, displays a celebratory mastery card summarizing the core distinction between list allocation and lazy evaluation.

## 4. Technical Specifications
* **Frontend:** Zero-dependency Vanilla HTML5, CSS3, and ES6 JavaScript.
* **Theme:** High-contrast, friendly light theme with responsive cards.
* **Audio:** Minimalist Web Audio API sound synthesis (100% offline, zero external audio files).
* **Platform Standards:** 100% local-only compliant with PyBe repository standards.
