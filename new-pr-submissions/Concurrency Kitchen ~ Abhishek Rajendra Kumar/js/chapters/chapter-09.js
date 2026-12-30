export default {
  "id": 9,
  "title": "Real-World Concurrency",
  "subtitle": "Apply concurrency patterns to real applications.",
  "problem": "A backend endpoint may need data from several independent services and a database. Doing every wait sequentially increases response time. But making everything concurrent without limits can overload services and databases.",
  "analogy": "Imagine collecting information from several departments. You can send requests to each department at once, but you still need a coordinator, a limit on how many requests are active, and a plan for a department that does not respond.",
  "concept": "For network APIs, use an async HTTP client and await requests concurrently. For database work, use a driver that supports async I/O and respect connection-pool limits. A producer-consumer pipeline separates fetching from processing with a queue. Use threads to integrate blocking I/O libraries, processes for CPU-heavy work, and asyncio for high-concurrency I/O. Avoid blocking the event loop with synchronous network or database calls. Add timeouts, retries with limits, rate limiting and observability in production systems.",
  "simulation": "pipeline",
  "experiment": "Set the number of source tasks and processor workers. Observe items move from a producer stage into a queue and then through consumers. Change the queue capacity to see how it limits in-flight work.",
  "python": "import asyncio\n\n\nasync def get_record(record_id):\n    # Replace this delay with an async HTTP/database call in a real app.\n    await asyncio.sleep(0.5)\n    return {\"id\": record_id, \"status\": \"ok\"}\n\n\nasync def main():\n    ids = [101, 102, 103, 104]\n    records = await asyncio.gather(*(get_record(i) for i in ids))\n    for record in records:\n        print(record)\n\n\nasyncio.run(main())",
  "output": "{'id': 101, 'status': 'ok'}\n{'id': 102, 'status': 'ok'}\n{'id': 103, 'status': 'ok'}\n{'id': 104, 'status': 'ok'}",
  "explain": "The generator expression creates one coroutine per record ID. `gather()` schedules them and waits for all. The delay stands in for asynchronous network or database I/O; a production implementation should use a real async client, configure connection limits and handle failures.",
  "mistakes": "Using synchronous clients inside async endpoints; creating unbounded fan-out; ignoring rate limits; retrying forever; assuming database connections can be shared without pool limits; failing to set timeouts.",
  "challenge": "Design a collector that fetches records from five endpoints with no more than two requests active at once. Explain where you would put timeouts and how you would handle a failed endpoint.",
  "hint": "Use `asyncio.Semaphore(2)` around the request operation. Put a timeout around each request and handle expected request exceptions.",
  "solution": "Create a semaphore with a limit of two. Each fetch coroutine enters `async with semaphore:` before making the request. Apply `asyncio.timeout()` or the HTTP client's timeout option. Catch expected request errors per endpoint and return a structured success/error result.",
  "recap": [
    "Use async-compatible clients for async network and database operations.",
    "Limit concurrency to protect downstream services.",
    "Queues separate producers from consumers.",
    "Use threads for blocking I/O and processes for CPU-heavy Python work.",
    "Production systems need timeouts, bounded retries and observability."
  ],
  "interview": [
    [
      "How do you limit concurrent requests?",
      "Use a semaphore or a client connection pool with an appropriate limit."
    ],
    [
      "Why avoid blocking I/O in an async endpoint?",
      "It blocks the event-loop thread and prevents other tasks from progressing."
    ],
    [
      "What is producer-consumer?",
      "A pattern where producers place work in a queue and consumers process it independently."
    ]
  ]
};
