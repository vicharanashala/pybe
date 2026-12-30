export default {
  "id": 3,
  "title": "Multiprocessing",
  "subtitle": "Use multiple processes for parallel work.",
  "problem": "A CPU-heavy Python calculation can keep one core busy. Adding threads may not make pure Python bytecode execute in parallel in standard CPython because of the GIL. Separate processes have separate Python interpreters and can run on separate CPU cores.",
  "analogy": "Think of opening separate workshops. Each workshop has its own tools and workspace. Workers in one workshop share its local equipment, but exchanging information between workshops takes deliberate communication. Processes have separate memory, unlike threads.",
  "concept": "A process is an operating-system resource with its own memory space and interpreter state. Python's `multiprocessing` module can create worker processes. `Pool.map()` distributes inputs across workers and collects results. Communication often uses queues, pipes or shared-memory primitives. Process startup, serialization and data transfer have costs, so multiprocessing is most useful when the work is large enough to outweigh those costs. On platforms using spawn, process creation must be protected by the `if __name__ == \"__main__\":` guard.",
  "simulation": "workers",
  "experiment": "Change task count and process count. The conceptual model distributes CPU jobs among process lanes; tasks in separate lanes can run simultaneously. It does not model OS scheduling overhead.",
  "python": "from multiprocessing import Pool\n\n\ndef square(number):\n    return number * number\n\n\nif __name__ == \"__main__\":\n    numbers = [1, 2, 3, 4, 5]\n    with Pool(processes=2) as pool:\n        results = pool.map(square, numbers)\n    print(results)",
  "output": "[1, 4, 9, 16, 25]",
  "explain": "`Pool` manages a group of worker processes. `map()` sends each input to a worker and returns results in input order. The context manager closes and joins the pool when the block exits. The main guard is important for portable process startup, especially on Windows and macOS.",
  "mistakes": "Forgetting the main guard; sending huge objects between processes without considering serialization; assuming process startup is free; trying to mutate a normal global variable and expecting other processes to see the change.",
  "challenge": "Use a process pool to calculate cubes for a list of integers. Keep the input order in the output and make the script safe on spawn-based platforms.",
  "hint": "Use `Pool.map()` with a top-level function and put pool creation inside the main guard.",
  "solution": "Define `cube(n)` at module level. Under `if __name__ == \"__main__\":`, create `Pool(processes=2)` and call `pool.map(cube, values)`. Print the returned list.",
  "recap": [
    "A process has its own memory space.",
    "Multiprocessing can execute Python work on multiple CPU cores.",
    "Use pools to manage worker processes.",
    "Use queues, pipes or shared memory for communication.",
    "Account for startup and serialization overhead."
  ],
  "interview": [
    [
      "Thread vs process?",
      "Threads share one process memory; processes have separate memory spaces."
    ],
    [
      "Why use the main guard?",
      "It prevents child processes from recursively rerunning process-startup code on spawn platforms."
    ],
    [
      "What does `Pool.map()` return?",
      "A list of results in the same order as the input iterable."
    ]
  ]
};
