export default {
  "id": 1,
  "title": "Foundations of Concurrency",
  "subtitle": "Why concurrency exists and when it helps.",
  "problem": "Imagine your Python program needs to download three files. If it waits for the first download to finish before even starting the second, much of the time is spent doing nothing. Concurrency helps a program make progress on other work while one task is waiting.",
  "analogy": "Think of one person preparing three meals. Sequential work means finishing meal A before starting B. Concurrency means starting B while A is in the oven. Parallelism is like having multiple cooks actively preparing different meals at the same moment. The kitchen analogy is useful, but real programs also have scheduling, memory and hardware constraints.",
  "concept": "A task is a unit of work. Sequential execution completes one task before starting the next. Concurrent execution lets multiple tasks make progress during overlapping time periods; they do not have to run at the exact same instant. Parallel execution means work is literally running at the same time on different CPU cores or processors. I/O-bound work spends time waiting for networks, files or databases. CPU-bound work spends most of its time calculating. Threads and asyncio are commonly useful for I/O-bound work; processes can use multiple CPU cores for CPU-bound Python work. In standard CPython builds, the GIL generally prevents multiple threads from executing Python bytecode simultaneously, although threads can still overlap I/O and some native operations release the GIL.",
  "simulation": "timeline",
  "experiment": "Compare three tasks with adjustable durations. Sequential mode adds their durations. Concurrent I/O mode overlaps waiting periods, so the model completes near the longest task duration. This is a conceptual timing model, not a benchmark.",
  "python": "import time\n\n\ndef do_task(name, seconds):\n    print(f\"Starting {name}\")\n    time.sleep(seconds)  # Simulates waiting for I/O\n    print(f\"Finished {name}\")\n\n\nstart = time.perf_counter()\nfor task in [(\"A\", 1), (\"B\", 2), (\"C\", 1)]:\n    do_task(*task)\nprint(f\"Total: {time.perf_counter() - start:.1f}s\")",
  "output": "Starting A\nFinished A\nStarting B\nFinished B\nStarting C\nFinished C\nTotal: about 4.0s",
  "explain": "`time.perf_counter()` measures elapsed time with a high-resolution monotonic clock. The `for` loop calls each task and waits for `time.sleep()` to return before moving on. The sleeps are only stand-ins for I/O; they do not perform useful CPU work.",
  "mistakes": "Confusing concurrency with parallelism; assuming threads always speed up CPU-heavy Python code; choosing a concurrency model before identifying whether the work is I/O-bound or CPU-bound.",
  "challenge": "You have four independent API calls, each taking about 0.8 seconds. Explain why sequential waiting is wasteful and choose a suitable concurrency model. Then change the durations in the simulator and compare the estimated completion times.",
  "hint": "Ask whether the program spends most of its time waiting for a remote response or calculating locally.",
  "solution": "For independent network requests, use an asynchronous HTTP client or threads. With asyncio, each request can suspend while waiting, allowing another request to progress. The exact speed-up depends on server latency, connection limits and overhead.",
  "recap": [
    "Sequential: one task after another.",
    "Concurrent: tasks make progress in overlapping periods.",
    "Parallel: tasks execute at the same instant.",
    "I/O-bound: mostly waiting; CPU-bound: mostly computing.",
    "Choose the model based on the workload, not fashion."
  ],
  "interview": [
    [
      "What is concurrency?",
      "A program structure in which multiple tasks can make progress during overlapping periods."
    ],
    [
      "Does concurrency always mean parallelism?",
      "No. Concurrent tasks may take turns on one execution thread."
    ],
    [
      "When is multiprocessing useful?",
      "Often for CPU-bound work that can be split across processes."
    ]
  ]
};
