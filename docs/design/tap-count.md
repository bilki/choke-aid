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

## After (maneuver loops and automatic CPR, schema version 3)

Same definitions as above. The maneuver loop and the automatic CPR have exit buttons only, so loop passes and CPR cycles cost no taps. Each cell is `CPR / Out`. A regression test (`src/data/tapCount.test.ts`) fails if any cell grows or is no longer below the Before number.

| File      | Profile, can call | Profile, cannot call | Anonymous, can call | Anonymous, cannot call |
| --------- | ----------------- | -------------------- | ------------------- | ---------------------- |
| US infant | 10 / 4            | 11 / 4               | 10 / 4              | 11 / 4                 |
| US child  | 10 / 4            | 11 / 4               | 10 / 4              | 11 / 4                 |
| US older  | 8 / 5             | 8 / 5                | 8 / 5               | 8 / 5                  |
| UK infant | 10 / 4            | 11 / 4               | 10 / 4              | 11 / 4                 |
| UK child  | 10 / 4            | 11 / 4               | 10 / 4              | 11 / 4                 |
| UK older  | 10 / 4            | 10 / 4               | 9 / 4               | 9 / 4                  |
| ES infant | 10 / 4            | 11 / 4               | 10 / 4              | 11 / 4                 |
| ES child  | 10 / 4            | 11 / 4               | 10 / 4              | 11 / 4                 |
| ES older  | 11 / 5            | 11 / 5               | 10 / 5              | 10 / 5                 |

Where the taps went:

- **Out path**: Start, the first answer ("No, silent or turning blue"), the call step, then one exit button ("It came out"). The five screens of back blows (position, blows, check) are one loop screen. The US and ES older files add one tap, the which-thrust question, which now comes before the loop (4 + 1 = 5).
- **CPR path**: the pre-CPR steps (lay down, AED, lone rescuer, look in the mouth, airway, 5 breaths, age question) are unchanged. The three screens after the compressions (compressions Next, 2 breaths, check question) are gone: the CPR screen runs by itself and ends on an exit button.
- Without a phone the lone rescuer step `u-alone` stays, which is the one extra tap in the "cannot call" columns.
