# Protocol mode: profile and age group selection

## Decision

Protocol mode never blocks the user with a selection step.

- On entry, the app uses the last-used profile (or the first profile if none is marked) and starts the matching protocol immediately. A stored profile means zero selection taps.
- The age group is **recomputed** from the stored birth month and year and the current date on entry and whenever the page returns (`visibilitychange`, `focus`, `pageshow`) and at local midnight (`src/domain/useNow.ts`). Age is never stored.
- At the first step the player switches to the new group at once. Mid flow it keeps the current flow and shows a banner button "Age group changed to X, switch". It never swaps the protocol silently.
- The top of the screen shows `Showing: <name>, <age group>`.
- Three large age group buttons are always on screen: Baby (under 1), Child (1 to 7), Older child or adult (8+). Tapping one switches the protocol in one tap. This override is not saved and does not change the profile.
- If there is more than one profile, a row of large profile buttons is shown. One tap switches profile and returns to that profile's age group.
- With no profile, the age group buttons are the first screen. One tap picks a group.
- If no protocol exists for the country and age group, a safe fallback message is shown and the emergency call button stays in the sticky bar.

## Why

In an emergency the user should not have to answer questions before seeing help. A wrong or missing profile must be fixable with one tap.

## Notes

- Adults share the "older" group. The app has one protocol file per country and group: infant, child, older.
- Age band thresholds are documented in `docs/METHODOLOGY.md` (age bands), per file in `ageCoverage`.
- Protocol mode shows no disclaimers, only the "content pending clinician review" banner while a file's `reviewStatus` is `pending-clinician-review`. Disclaimers appear once at launch and in Guide mode. The launch modal is never rendered on the `#/protocol` route (a direct open shows the player and the call link at once). It stays pending for Home and Guide.
