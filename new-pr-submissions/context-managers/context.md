# Context: why a time loop

A context manager exists for one promise: **whatever is opened is closed again, on every way out.** The time loop makes that promise the win condition. You cannot reach morning until it holds, and every way it can break (an error, a hidden error, a forgotten finally, a wrong order) is a different way the night repeats.

| In the game | In Python |
|---|---|
| The instruction scroll | your code |
| Tock reading a line | the line Python is executing (highlighted) |
| A struck-out line, "never ran" | code skipped because of an exception |
| The bell alarm, the cat, the smoke | `Alarm`, `FalseAlarm(Alarm)`, `Smoke(Alarm)` exceptions |
| "The town must hear the alarm" | do not swallow exceptions you did not handle |
| The pact | a context manager |
| The way in / the way out | `__enter__` / `__exit__` (or before and after `yield`) |
| Rooms within rooms | several managers in one `with`, exited in reverse |
| The night repeats | the program ends with a resource still open |
| The Keeper's Ledger | the learner's cheat sheet, written as they learn |

## Teaching choices

- **Experience before explanation.** Night 1 cannot be won. The learner sees the bug before they get any tool.
- **Mistakes are content.** All 25 possible scrolls are real Python runs, so a wrong choice shows what Python actually does: a skipped line, a silenced alarm, a real `TypeError`.
- **A constraint creates the need.** The 12-line scroll limit makes repeating try/finally fail on purpose, so `with` arrives as the answer to a felt problem.
- **Prediction.** Night 3 asks what `as` receives. Night 6 asks for the exit order before running.
- **Transfer.** Dawn removes the blanks. The learner writes the pact and real Python judges it.

## Setting

Lanternfall, the Ninth Vault and Tock are invented, so learners need no prior knowledge. The look is chalk drawings on blueprint paper, with a paper scroll for the code, so it reads as a keeper's plan of the vault and not a generic app.
