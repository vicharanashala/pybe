export default {
  "id": 8,
  "title": "Advanced Asyncio",
  "subtitle": "Handle cancellation, errors, queues and timeouts.",
  "problem": "Real async applications need more than starting tasks. Requests time out, users cancel work, services fail, and producers can create data faster than consumers process it. Reliable programs need a plan for each situation.",
  "analogy": "Think of a busy café. Orders can be cancelled, a kitchen station can fail, and incoming orders can pile up. A ticket queue organizes work; a time limit prevents one order from waiting forever; clear cleanup rules keep the kitchen safe.",
  "concept": "Cancellation is a cooperative request to stop a task; it is delivered as `asyncio.CancelledError` at a cancellation point. Cleanup should generally happen in `finally`, and cancellation should normally be re-raised after cleanup. `asyncio.timeout()` (Python 3.11+) applies a deadline to a block. Async context managers use `async with` to acquire and release resources. Async iterators are consumed with `async for`. `asyncio.Queue` coordinates producers and consumers and can apply backpressure with a maximum size. Handle expected exceptions close to the operation that can raise them.",
  "simulation": "queue",
  "experiment": "Adjust producer and consumer counts and the queue capacity. Watch items wait when the queue is full and consumers remove items. The model illustrates backpressure, not real asyncio scheduling.",
  "python": "import asyncio\n\n\nasync def worker():\n    try:\n        await asyncio.sleep(10)\n    finally:\n        print(\"Cleaning up worker resources\")\n\n\nasync def main():\n    task = asyncio.create_task(worker())\n    await asyncio.sleep(0.1)\n    task.cancel()\n    try:\n        await task\n    except asyncio.CancelledError:\n        print(\"Worker was cancelled\")\n\n\nasyncio.run(main())",
  "output": "Cleaning up worker resources\nWorker was cancelled",
  "explain": "`cancel()` requests cancellation; it does not instantly kill the coroutine. When the coroutine receives `CancelledError`, its `finally` block runs. Awaiting the task lets the caller observe the cancellation. The `CancelledError` is caught here only to demonstrate the outcome.",
  "mistakes": "Swallowing cancellation accidentally; failing to clean up resources; creating unbounded queues without considering memory; using a timeout but not handling the timeout exception; assuming async iteration makes a blocking source non-blocking.",
  "challenge": "Build a producer-consumer example with `asyncio.Queue(maxsize=2)`. The producer should add five numbers and a sentinel; the consumer should process each item until it sees the sentinel.",
  "hint": "Use `await queue.put(item)` and `await queue.get()`. A bounded queue makes the producer wait when capacity is full.",
  "solution": "Create a bounded queue. The producer awaits `put()` for each item, then puts a sentinel such as `None`. The consumer loops on `get()`, calls `task_done()` when appropriate, and exits on the sentinel. Await both producer and consumer tasks.",
  "recap": [
    "Cancellation is cooperative; clean up in `finally`.",
    "Use timeouts to bound waiting.",
    "`async with` manages asynchronous resources.",
    "`async for` consumes asynchronous iterators.",
    "A bounded `asyncio.Queue` provides backpressure."
  ],
  "interview": [
    [
      "Does `task.cancel()` immediately stop a task?",
      "No. It requests cancellation, which is delivered cooperatively."
    ],
    [
      "What is backpressure?",
      "A way to slow producers when downstream consumers cannot keep up."
    ],
    [
      "What does `async with` require?",
      "An asynchronous context manager implementing `__aenter__` and `__aexit__`."
    ]
  ]
};
