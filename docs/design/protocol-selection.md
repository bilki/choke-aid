# Protocol mode: start screen

## Decision

Protocol mode opens on a start screen that asks two things and starts at once.

- Phone: "Can you call emergency services from this phone?" with Yes preselected. The answer lasts for the run and is not stored. Browsers give no reliable way to detect cellular calling.
- Who: the last-used profile (or the first profile) is the first button, `Start: <name>, <age group>`. One tap starts the run. Other profiles and the three age groups (Baby (under 1), Child (1 to 7), Older child or adult (8+)) are buttons that start directly. With no profile the age groups are the choices.
- The age group is computed from the stored birth month and year and the date when the start screen is shown (`src/domain/useNow.ts`). Age is never stored.
- The run keeps its group and age until it ends. A month rollover mid run changes nothing and shows no banner. The next run uses the new group.
- Why not detect: `navigator.connection` describes the data network only, `tel:` support cannot be probed, and a device may be Wi-Fi only or a tablet. A wrong guess in an emergency is worse than one extra tap, so the app asks.
- If no protocol exists for the country and age group, a safe fallback message is shown and the emergency call button stays in the bar.

## Why

One tap from the last-used profile is the fast path. The phone answer decides whether the flow says "call" or "shout for help", and the profile age answers age questions (`autoAnswer`) so they are not asked.

## Notes

- Adults share the "older" group. The app has one protocol file per country and group: infant, child, older.
- Age band thresholds are documented in `docs/METHODOLOGY.md` (age bands), per file in `ageCoverage`.
- Disclaimers appear once at launch (modal, never on the `#/protocol` route) and behind "Show the disclaimer" in Settings, which also says content is pending clinician review. Protocol steps, Home and Guide show none.
