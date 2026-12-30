export default {
  "id": 10,
  "title": "Performance & Practical Project",
  "subtitle": "Benchmark and build a concurrent data collector.",
  "problem": "Concurrency is not automatically faster. A program can become slower because of scheduling overhead, process startup, too many requests, contention or remote-service limits. You need measurements and a reasoned choice of execution model.",
  "analogy": "A bigger team is not always faster. If everyone needs the same small tool, people spend time waiting for one another. Measure the workflow, find the bottleneck, and add workers only where they help.",
  "concept": "Benchmark with `time.perf_counter()` and compare equivalent workloads. Keep input, output and error handling consistent between implementations. Sequential execution is simplest for small tasks. Asyncio is a strong fit for many concurrent I/O waits. Threads help when integrating blocking I/O. Multiprocessing can help CPU-bound work when tasks are sufficiently large. A concurrent web data collector should use bounded concurrency, timeouts, clear error reporting and deterministic result handling. Do not infer production performance from toy sleep benchmarks.",
  "simulation": "benchmark",
  "experiment": "Compare sequential, thread-style I/O overlap, and async-style I/O overlap using adjustable task counts and durations. Results are estimates based on the model assumptions, not measured Python runtimes.",
  "python": "import asyncio\nimport httpx\n\n\nURLS = [\n    \"https://jsonplaceholder.typicode.com/posts/1\",\n    \"https://jsonplaceholder.typicode.com/posts/2\",\n    \"https://jsonplaceholder.typicode.com/posts/3\",\n    \"https://jsonplaceholder.typicode.com/posts/4\",\n    \"https://jsonplaceholder.typicode.com/posts/5\",\n]\n\n\nasync def fetch(client, url, semaphore):\n    async with semaphore:\n        try:\n            response = await client.get(url)\n            response.raise_for_status()\n            return {\"url\": url, \"ok\": True, \"data\": response.json()}\n        except (httpx.HTTPError, ValueError) as error:\n            return {\"url\": url, \"ok\": False, \"error\": str(error)}\n\n\nasync def main():\n    semaphore = asyncio.Semaphore(3)\n    timeout = httpx.Timeout(8.0)\n\n    async with httpx.AsyncClient(timeout=timeout) as client:\n        results = await asyncio.gather(\n            *(fetch(client, url, semaphore) for url in URLS)\n        )\n\n    for result in results:\n        if result[\"ok\"]:\n            print(f\"SUCCESS {result['url']} -> post {result['data']['id']}\")\n        else:\n            print(f\"FAILED  {result['url']} -> {result['error']}\")\n\n\nif __name__ == \"__main__\":\n    asyncio.run(main())",
  "output": "SUCCESS https://jsonplaceholder.typicode.com/posts/1 -> post 1\nSUCCESS https://jsonplaceholder.typicode.com/posts/2 -> post 2\nSUCCESS https://jsonplaceholder.typicode.com/posts/3 -> post 3\nSUCCESS https://jsonplaceholder.typicode.com/posts/4 -> post 4\nSUCCESS https://jsonplaceholder.typicode.com/posts/5 -> post 5\n(Output assumes the public demo API is reachable; request failures are reported instead.)",
  "explain": "Install the one external Python package with `python -m pip install httpx`. One shared `AsyncClient` reuses connections and is closed by `async with`. The semaphore limits active requests to three. Each request has a timeout, checks the HTTP status, parses JSON, and returns a success or failure record. `gather()` waits for all five workers, so one failed URL does not discard the other workers' returned error records.",
  "mistakes": "Creating a new HTTP client for every URL; omitting timeouts; launching unlimited requests; assuming every response is successful; catching every exception so broadly that programming errors are hidden; forgetting to close the client.",
  "challenge": "Extend the collector: read URLs from a text file, keep at most three requests active, apply a timeout, save successful JSON responses to a local file, and report failed URLs separately.",
  "hint": "Keep the shared AsyncClient and Semaphore. Read the URL list before starting tasks. After gather returns, split successful results from failures and write the successful data with the standard `json` module.",
  "solution": "Read and strip non-empty lines from `urls.txt`. Create one `AsyncClient` and one `Semaphore(3)`. Gather one `fetch()` coroutine per URL. Build a list from results where `ok` is true and write it with `json.dump(..., indent=2)` to `results.json`. Write failed URL/error pairs to `failures.txt`. Keep timeouts and response status checks in `fetch()`.",
  "recap": [
    "Measure before optimizing.",
    "Use `perf_counter()` for elapsed-time benchmarks.",
    "Asyncio suits many I/O waits; processes suit CPU-heavy work.",
    "Bound concurrency and configure timeouts.",
    "A concurrent collector needs bounded requests, timeouts, error reporting and resource cleanup."
  ],
  "interview": [
    [
      "How should you benchmark concurrency?",
      "Compare equivalent workloads with a monotonic high-resolution timer and repeat measurements."
    ],
    [
      "What determines the right concurrency model?",
      "Whether the bottleneck is I/O, CPU, shared-state contention or external limits."
    ],
    [
      "Why cap concurrent requests?",
      "To control resource use and avoid overwhelming remote services or local connection pools."
    ]
  ]
};
