export default {
  "id": 2,
  "title": "Multithreading",
  "subtitle": "Let multiple threads work within one process.",
  "problem": "A program that handles several slow file or network operations can feel unresponsive if it waits for each operation in turn. Threads let a process have multiple flows of execution, so one thread can wait while another does useful work.",
  "analogy": "Imagine a restaurant with one kitchen and several staff members. They share the kitchen, ingredients and equipment, but each person can work on a different order. Shared equipment needs coordination. In a process, threads share the same address space, which makes sharing data convenient but creates safety risks.",
  "concept": "A thread is an execution path inside a process. Python's `threading.Thread` starts a function in another thread. `start()` schedules the thread; `join()` waits for it to finish. Threads share process memory, including objects and globals. In standard CPython, the GIL means only one thread at a time generally executes Python bytecode, so threads are usually most useful for I/O-bound work rather than pure Python CPU-bound work. Thread scheduling is managed by the operating system and is not deterministic.",
  "simulation": "workers",
  "experiment": "Change the number of workers and tasks. The model assigns the next available task to a free worker. It represents I/O waiting overlap, not actual OS threads.",
  "python": "import threading\nimport time\n\n\ndef fetch(name, delay):\n    print(f\"{name}: started\")\n    time.sleep(delay)\n    print(f\"{name}: finished\")\n\n\nthreads = [\n    threading.Thread(target=fetch, args=(\"A\", 1)),\n    threading.Thread(target=fetch, args=(\"B\", 2)),\n]\n\nfor thread in threads:\n    thread.start()\nfor thread in threads:\n    thread.join()\nprint(\"All downloads finished\")",
  "output": "A: started\nB: started\nA: finished\nB: finished\nAll downloads finished\n(The exact ordering of the first two lines can vary.)",
  "explain": "Each `Thread` receives a target function and its positional arguments. Calling `start()` begins execution in a new thread. The second loop calls `join()` so the main thread does not print the final message until both workers finish.",
  "mistakes": "Calling `run()` instead of `start()`; forgetting `join()`; assuming thread output order is fixed; sharing mutable objects without synchronization; using many threads for CPU-heavy Python loops expecting linear speed-up.",
  "challenge": "Create three worker threads that simulate independent downloads. Start all threads before joining any of them. Print a final message only after every worker completes.",
  "hint": "Keep the thread objects in a list. Use one loop to call `start()` and another loop to call `join()`.",
  "solution": "Create a list of `threading.Thread(target=download, args=(url,))` objects. Start each thread in a loop, then join each thread in a second loop. This allows the downloads to overlap while ensuring the main thread waits for completion.",
  "recap": [
    "Threads are execution paths inside one process.",
    "Threads share the process address space.",
    "Use `Thread(...).start()` to begin and `join()` to wait.",
    "Threads are a practical fit for many blocking I/O tasks.",
    "Use locks when multiple threads mutate shared state."
  ],
  "interview": [
    [
      "What does `join()` do?",
      "It blocks the calling thread until the target thread terminates."
    ],
    [
      "Do Python threads share memory?",
      "Yes, threads in one process share the same address space."
    ],
    [
      "Are threads ideal for CPU-bound Python code?",
      "Usually not in standard GIL-enabled CPython; consider processes."
    ]
  ]
};
