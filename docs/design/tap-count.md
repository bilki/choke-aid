# Tap count

> **Content pending clinician review.** Counts describe app interaction only, not medical guidance.

Minimal number of user taps from the Start tap to a terminal screen, computed by `countTaps` in `src/data/tapCount.ts` (breadth first search over the real player reducer, so skipped steps and auto answered decisions behave as in the app).

## Definitions

- The Start tap counts 1. Each Next, each decision answer and each exit button counts 1. Reaching a terminal ends the count.
- Steps skipped by `when` (the run's phone answer) and decisions answered by `autoAnswer` (a stored profile's age) cost nothing. With an anonymous age group (no profile) the age decisions are asked and count.
- The CPR cycle loop counts the first pass only.
- Path **CPR**: choking unresolved, then unresponsive, then CPR, ending on a terminal (recovered or help arrives button).
- Path **Out**: the object comes out after the first set of maneuvers (a recovered terminal reached after the back blows node, without CPR). Leaving early because the cough is effective is not counted.
- Profile runs use a representative age: infant 6 months, child 36 months, older 120 months.

## Before (main, 4944899)

Each cell is `CPR / Out`.

| File      | Profile, can call | Profile, cannot call | Anonymous, can call | Anonymous, cannot call |
| --------- | ----------------- | -------------------- | ------------------- | ---------------------- |
| US infant | 14 / 6            | 15 / 6               | 14 / 6              | 15 / 6                 |
| US child  | 14 / 6            | 15 / 6               | 14 / 6              | 15 / 6                 |
| US older  | 11 / 6            | 11 / 6               | 11 / 6              | 11 / 6                 |
| UK infant | 14 / 6            | 15 / 6               | 14 / 6              | 15 / 6                 |
| UK child  | 14 / 6            | 15 / 6               | 14 / 6              | 15 / 6                 |
| UK older  | 14 / 6            | 14 / 6               | 13 / 6              | 13 / 6                 |
| ES infant | 14 / 6            | 15 / 6               | 14 / 6              | 15 / 6                 |
| ES child  | 14 / 6            | 15 / 6               | 14 / 6              | 15 / 6                 |
| ES older  | 14 / 6            | 14 / 6               | 13 / 6              | 13 / 6                 |

Notes: for the older band, the anonymous count is the shortest over all answers to the age question, while a profile fixes the answer (120 months). Regenerate by calling `countTaps` for each file.
