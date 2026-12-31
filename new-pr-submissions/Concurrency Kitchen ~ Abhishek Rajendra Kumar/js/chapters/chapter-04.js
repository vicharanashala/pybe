export default {
  "id": 4,
  "title": "Synchronization & Concurrency Problems",
  "subtitle": "Protect shared resources and avoid deadlocks.",
  "problem": "Suppose two threads both read a bank balance of 100, subtract 10, and write the result. If their operations interleave, one update can overwrite the other. This is a race condition: the result depends on timing.",
  "analogy": "Imagine two people editing the same paper ledger at once. Without a rule for whose turn it is, one person's update can erase the other's. A lock is like giving one person the pen until they finish. A semaphore is like having a limited number of entry passes.",
  "concept": "A race condition occurs when correctness depends on unpredictable timing between operations. A critical section is code that accesses shared state and must be protected. A `threading.Lock` allows one thread at a time to enter a protected section. A semaphore allows up to a configured number of holders. A deadlock can occur when workers wait forever for resources held by each other. Reduce deadlock risk by acquiring locks in a consistent order, keeping critical sections short and avoiding unnecessary nested locks.",
  "simulation": "race",
  "experiment": "Toggle the lock. Without it, the conceptual interleaving can lose an update. With it, each read-modify-write sequence is treated as one protected operation.",
  "python": "import threading\n\nbalance = 100\nlock = threading.Lock()\n\n\ndef withdraw(amount):\n    global balance\n    with lock:\n        if balance >= amount:\n            balance -= amount\n\n\nthreads = [threading.Thread(target=withdraw, args=(10,)) for _ in range(5)]\nfor thread in threads:\n    thread.start()\nfor thread in threads:\n    thread.join()\n\nprint(balance)",
  "output": "50",
  "explain": "The `with lock:` block acquires the lock before checking and changing the balance, then releases it even if the block exits with an exception. The check and update form one critical section.",
  "mistakes": "Protecting only the write but not the read-check-update sequence; forgetting to release a manually acquired lock; acquiring multiple locks in inconsistent orders; assuming the GIL makes multi-step application logic safe.",
  "challenge": "Two threads each add 1 to a shared counter 10,000 times. Make the final result reliable. Then remove the lock and explain why the result may vary.",
  "hint": "Protect the increment operation with `threading.Lock`. A read-modify-write sequence is not one indivisible operation.",
  "solution": "Create `counter = 0` and `lock = threading.Lock()`. In the worker, declare `global counter`, then run `with lock: counter += 1` inside the loop. Start and join both threads. The expected result is 20,000.",
  "recap": [
    "Race conditions depend on timing and shared state.",
    "A critical section protects a multi-step operation.",
    "A lock allows one thread at a time.",
    "A semaphore limits concurrent access to a resource.",
    "Consistent lock ordering helps prevent deadlocks."
  ],
  "interview": [
    [
      "What is a race condition?",
      "A bug where the result depends on the relative timing of concurrent operations."
    ],
    [
      "What is a semaphore?",
      "A synchronization primitive that maintains a count of available permits."
    ],
    [
      "How can deadlocks be reduced?",
      "Use consistent lock ordering, short critical sections and avoid unnecessary nested locks."
    ]
  ]
};
