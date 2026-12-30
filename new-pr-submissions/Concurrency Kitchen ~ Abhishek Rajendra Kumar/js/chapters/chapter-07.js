export default {
  "id": 7,
  "title": "Event Loop & Task Management",
  "subtitle": "Explore scheduling and managing async tasks.",
  "problem": "When you have many coroutines, you need a coordinator that decides which one can run, which one is waiting, and when completed work should be collected. That coordinator is the event loop.",
  "analogy": "A traffic controller does not drive every vehicle. It coordinates which vehicle can proceed and responds when a route becomes clear. Similarly, an event loop drives ready coroutines and waits for I/O or timers. The analogy is simplified: event loops use operating-system readiness mechanisms and internal queues.",
  "concept": "The event loop runs asynchronous tasks and resumes them when awaited operations are ready. A coroutine is a coroutine object; a Task wraps a coroutine and schedules it to run. `asyncio.create_task()` schedules a coroutine to run concurrently with the current task. `asyncio.gather()` waits for multiple awaitables and collects results. `asyncio.TaskGroup` (Python 3.11+) provides structured concurrency: tasks created in the group are awaited when the group exits, and failures are managed as an exception group. Prefer TaskGroup when its failure and lifetime semantics fit your use case.",
  "simulation": "eventloop",
  "experiment": "Create several task cards with different wait times. Step through the ready queue, running task and waiting tasks. Notice that the event loop runs one coroutine segment at a time on its thread.",
  "python": "import asyncio\n\n\nasync def worker(name, delay):\n    await asyncio.sleep(delay)\n    print(f\"{name} done\")\n    return name\n\n\nasync def main():\n    first = asyncio.create_task(worker(\"A\", 1))\n    second = asyncio.create_task(worker(\"B\", 2))\n    results = await asyncio.gather(first, second)\n    print(results)\n\n\nasyncio.run(main())",
  "output": "A done\nB done\n['A', 'B']",
  "explain": "`create_task()` schedules each coroutine so it can run while `main()` continues. `gather()` waits for both tasks and returns their results in the order the awaitables were supplied, even if completion order differs.",
  "mistakes": "Creating tasks and never awaiting or otherwise managing them; losing references to task results or exceptions; assuming create_task starts a new OS thread; using gather and TaskGroup without understanding their different error semantics.",
  "challenge": "Schedule three workers with `create_task()`. Await all of them and collect their return values. Then rewrite the example using `asyncio.TaskGroup` (Python 3.11+).",
  "hint": "A TaskGroup supports `async with asyncio.TaskGroup() as group:` and `group.create_task(...)`.",
  "solution": "Create tasks with `asyncio.create_task()` and pass them to `gather`, or use a TaskGroup and keep references to each created task. After the TaskGroup exits, read each task's `.result()`.",
  "recap": [
    "The event loop drives asynchronous tasks.",
    "A Task schedules and tracks a coroutine.",
    "`create_task()` schedules work to run concurrently.",
    "`gather()` collects results in input order.",
    "`TaskGroup` provides structured task lifetime management (Python 3.11+)."
  ],
  "interview": [
    [
      "What is an asyncio Task?",
      "A wrapper that schedules a coroutine to run on the event loop."
    ],
    [
      "What does `gather()` return?",
      "A list of results in the order of supplied awaitables, when all succeed."
    ],
    [
      "What is structured concurrency?",
      "Managing child tasks within a defined scope so their lifetime and failures are handled together."
    ]
  ]
};
