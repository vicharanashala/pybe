export default {
  "id": 6,
  "title": "Python async & await",
  "subtitle": "See how coroutines pause and resume.",
  "problem": "An async function can look like ordinary Python, but it follows a different execution model. A common beginner surprise is that calling an `async def` function does not immediately execute its body.",
  "analogy": "Think of a bookmark in a book. When a coroutine reaches `await`, it can pause with its place saved. The event loop can run another ready coroutine, then resume the paused one when its awaited operation is ready. The bookmark analogy describes suspension, not the internal implementation details.",
  "concept": "`async def` creates a coroutine function. Calling it returns a coroutine object. `await` can be used inside a coroutine to wait for an awaitable such as another coroutine, task or future. At an actual suspension point, control returns to the event loop. When the awaited operation completes, the coroutine resumes after the `await`. `asyncio.sleep(0)` can yield control, while `asyncio.sleep(seconds)` models an asynchronous timer. A coroutine that performs long CPU work without awaiting can still block the event loop.",
  "simulation": "coroutine",
  "experiment": "Step through two coroutines. Each moves from ready to running, pauses at await, and resumes when its timer is complete. Try changing their wait durations to see why completion order can differ from start order.",
  "python": "import asyncio\n\n\nasync def task(name):\n    print(f\"{name}: before await\")\n    await asyncio.sleep(1)\n    print(f\"{name}: after await\")\n\n\nasync def main():\n    await asyncio.gather(task(\"A\"), task(\"B\"))\n\n\nasyncio.run(main())",
  "output": "A: before await\nB: before await\nA: after await\nB: after await\n(The order of tasks completing at nearly the same time may vary.)",
  "explain": "Both coroutine bodies begin when the event loop drives them. Each prints before the await, then suspends during `asyncio.sleep(1)`. The event loop can drive the other coroutine while the first timer is pending.",
  "mistakes": "Expecting a coroutine to execute when merely called; omitting `await`; putting blocking CPU work in a coroutine; assuming every `await` necessarily causes a long pause (an awaitable may already be ready).",
  "challenge": "Create a coroutine `countdown(label, seconds)` that prints a start message, awaits a delay, then prints a completion message. Run three countdowns together.",
  "hint": "Use a loop to build coroutine calls, then pass them to `asyncio.gather(*calls)`.",
  "solution": "Define `async def countdown(label, seconds)` with `await asyncio.sleep(seconds)`. In `main()`, call `await asyncio.gather(countdown(\"A\", 3), countdown(\"B\", 1), countdown(\"C\", 2))`. The completion order follows the delays, not necessarily the call order.",
  "recap": [
    "`async def` defines a coroutine function.",
    "Calling it returns a coroutine object.",
    "`await` waits for an awaitable and may suspend the coroutine.",
    "The event loop can run other ready tasks during suspension.",
    "Avoid blocking calls in the event-loop thread."
  ],
  "interview": [
    [
      "What is a coroutine object?",
      "The awaitable execution object returned when a coroutine function is called."
    ],
    [
      "Can `await` be used in a normal `def`?",
      "Not directly; `await` is used inside async function bodies."
    ],
    [
      "Does every await switch tasks?",
      "No. If the awaited object is already ready, suspension may not occur."
    ]
  ]
};
