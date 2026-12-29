# Read the Reply

A PyBe case study on HTTP requests and APIs for learners with basic Python knowledge. No prior networking experience is required.

The neighbourhood has raised enough money to build a reading room. The municipal office has issued a receipt. Can the builders start tomorrow?

Learners file the application and look up the decision before seeing any HTTP terminology. When they repeat the exchange online, they can see why a successful request can return a record that still says `pending`.

## How to run

Open [index.html](index.html) in a modern browser with JavaScript enabled. Start with **At the counter**. Completing each chapter unlocks the next one. **Findings** collects the concepts covered so far.

All styles, scripts and illustrations are embedded in the HTML. No build, server, package installation, Python interpreter or curl executable is required.

## What learners practise

| Chapters | Activity | Concepts |
| --- | --- | --- |
| 1–2 | File a plan and find it in the ledger | Acknowledgement, approval and unique identifiers |
| 3–5 | Submit the plan online and investigate a lost reply | Requests, responses, statelessness, timeouts and safe retries |
| 6–7 | Look up a runway and submit a flight strip | URL paths and queries, GET, POST, headers and JSON bodies |
| 8–10 | Test a spell, arrange a study room and interpret an enchanted sheet | API contracts, input and response validation, and the five HTTP status families |
| 11–12 | Request a private file and consult the status reference | HTTPS, authentication, authorization and handling errors |
| 13 | Retrieve one task and filter a collection by owner | Reading individual objects, lists and missing-resource responses |

Most chapters follow **Reason → Concept → Experiment**. Learners work through a situation, inspect a short technical example, then test their understanding. Each curl lab includes a handbook with a worked solution.

## Offline and live requests

The embedded terminal simulates curl in the browser. All required activities work offline. The final lab also includes request examples in Python and Postman.

In chapters 10 and 13, learners can optionally send live GET requests to [JSONPlaceholder](https://jsonplaceholder.typicode.com/). These require internet access and use public practice data. If the service is unavailable, the built-in examples still support completion. Use only the fictional credentials supplied in the lesson.

The browser saves completed chapters in local storage when available. If storage is unavailable, progress lasts for the current visit.

## Credits

Case study design and authoring by Vishruth Hegde (**hegdev13**) for PyBe.
