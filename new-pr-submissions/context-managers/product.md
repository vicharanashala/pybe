# Product: The Night That Repeats

## Problem

Learners type `with open(...)` as a ritual. Few can say what `with` does, when cleanup runs, what happens to an error inside the block, or how to write their own context manager. PyBe lists *Custom context managers* as a proposed topic with no case study yet.

## Misconceptions targeted

1. "The cleanup line after the risky line will run." (Night 1)
2. "`except` and `finally` are interchangeable." (Night 2)
3. "Copy-pasting try/finally everywhere is fine." (Night 2, the line limit)
4. "`as x` gives me the object." In fact it gives whatever `__enter__` returns. (Night 3)
5. "`with` swallows errors", or "it never can." (Night 4)
6. "`@contextmanager` cleans up automatically." (Night 5)
7. "Nested managers close in the order they opened." (Night 6)

## Learner

Knows functions, classes and basic `try / except`, and has used `with open(...)`.

## Core loop

Read a short scene → fill the blanks in the scroll → run the night → watch Tock act out real Python → either the night repeats (with a hint about what Python just did) or dawn comes and a Ledger page is written.

Failure is the main teacher. Every wrong choice is a real, recorded Python run with its own explanation.

## Success

- The learner writes a working context manager from scratch at Dawn, judged by real Python.
- Every on-screen behaviour matches real Python (enforced by tests).

## Scope

In: `with`, `__enter__`, `__exit__` and its arguments, suppression, `contextlib.contextmanager`, several managers in one `with`.

Out (possible follow-ups): `ExitStack`, `contextlib.suppress`, `closing`, `async with`.
