export default {
  "id": 5,
  "title": "Introduction to Asynchronous Programming",
  "subtitle": "Understand non-blocking, cooperative work.",
  "problem": "A server may receive many requests, and each request spends time waiting for a database or network response. If one thread blocks during every wait, the server needs many threads to keep other requests moving. Asynchronous programming lets one event-loop thread switch to another task when the current task reaches an awaitable operation.",
  "analogy": "Imagine a receptionist who submits a request to the storeroom, then helps the next visitor instead of standing at the storeroom door. When the item arrives, the receptionist returns to the first visitor. This is similar to cooperative async scheduling, though real event loops also manage readiness and callbacks.",
  "concept": "Synchronous code normally waits for a call to return before continuing. Blocking operations prevent the current thread from doing other work. Non-blocking asynchronous operations provide an awaitable result so a coroutine can suspend while the operation is pending. A coroutine is a function declared with `async def`; calling it creates a coroutine object. It does not automatically run concurrently. An event loop drives coroutines and resumes them when awaited operations are ready. Asyncio is especially useful for high-concurrency I/O workloads.",
  "simulation": "eventloop",
  "experiment": "Choose a number of I/O tasks and their wait times. Watch each coroutine start, suspend at an await point, and resume when its timer becomes ready. This model assumes each task cooperatively yields during its wait.",
  "python": "import asyncio\n\n\nasync def fetch(name, delay):\n    print(f\"{name}: started\")\n    await asyncio.sleep(delay)\n    print(f\"{name}: finished\")\n\n\nasync def main():\n    await asyncio.gather(fetch(\"A\", 1), fetch(\"B\", 2))\n\n\nasyncio.run(main())",
  "output": "A: started\nB: started\nA: finished\nB: finished",
  "explain": "`async def` defines a coroutine function. `asyncio.sleep()` is an asynchronous wait that suspends the current coroutine without blocking the event-loop thread. `gather()` schedules the supplied awaitables and waits for all results. `asyncio.run()` creates and manages an event loop for the top-level coroutine.",
  "mistakes": "Calling an async function without awaiting or scheduling it; using blocking `time.sleep()` inside an async function; believing `async` makes CPU-bound work parallel; forgetting that async libraries are needed for genuinely non-blocking I/O.",
  "challenge": "Write two coroutines that wait for different durations. Run them together and print a final message only after both have completed.",
  "hint": "Use `asyncio.gather()` inside a `main()` coroutine and call `asyncio.run(main())` once.",
  "solution": "Define each worker with `async def`, use `await asyncio.sleep(delay)` for the simulated wait, then `await asyncio.gather(worker_a(), worker_b())` in `main()`.",
  "recap": [
    "Coroutines are declared with `async def`.",
    "Calling a coroutine function creates a coroutine object; it does not run it to completion.",
    "`await` suspends a coroutine while an awaitable is pending.",
    "Asyncio uses cooperative scheduling on an event loop.",
    "Use async-compatible libraries for non-blocking I/O."
  ],
  "interview": [
    [
      "Does async mean parallel?",
      "No. Asyncio usually interleaves coroutines on one event-loop thread."
    ],
    [
      "What does `await` do?",
      "It suspends the current coroutine until the awaited object produces a result."
    ],
    [
      "Can `time.sleep()` be used inside async code?",
      "It blocks the event-loop thread; use `await asyncio.sleep()` for an async delay."
    ]
  ]
};
