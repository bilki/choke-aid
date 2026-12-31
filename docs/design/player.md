# Protocol player

> **Content pending clinician review.** Nothing here is verified medical guidance.

Code: `src/modes/protocol/` (`player.ts` reducer, `Player.tsx`, `CprAid.tsx`, `ProtocolView.tsx`) and `src/audio/`.

## UX decisions

- Start screen first (`StartScreen.tsx`): the phone question ("Can you call emergency services from this phone?", Yes preselected, asked per run, never stored) and who needs help. The last used profile is the first button, so one tap starts. Other profiles and the three age groups start directly. More profiles scroll inside their own list only. The Start tap unlocks audio, so the first clip plays at once. Browsers expose no reliable phone or SIM signal, so the app asks.
- A run captures `{group, ageMonths, profileId, canCall}` at Start and never changes it (no profile line, switchers or banners on a step). Start over returns to the start screen, and the next run recomputes the group from the current date.
- One step per screen, no document scroll: a 100dvh column. Emergency bar (one line, 56 px), animation (shrinks first, hidden when very short), step text and note, answers or Next (72 px or more), then a small Back / Start over row. Landscape phones put animation, text and the Back row left and the buttons right. The exact rules, the font scale matrix and how it is tested are in [layout.md](layout.md).
- No title, repeat, mute, play, CPR start or pause controls and no disclaimer copy on a step. Disclaimers live in the launch modal and in Settings.
- The voice reads each step by itself and waits. There is no timer and no auto advance.
- The update toast and install hint are never shown in Protocol mode, so a new version cannot reload or cover the screen mid emergency.

## State machine

`createPlayer(file)` returns a pure reducer. State is the history of node ids, the run's age in months and phone answer, and the CPR counter. Actions: `answer`, `next`, `back`, `restart`, `cprBeat`. Decisions answered by `autoAnswer` and steps whose `when` does not match the phone answer are skipped and never enter the history, so Back skips them.

## Voice

`src/audio/voice.ts` reuses one `HTMLAudioElement`. The Start tap unlocks it with a short silent clip (iOS Safari and Android Chrome allow sound only after a gesture on the element). Every step change then stops the previous clip and plays the new one (`useVoice`). Clips of the current and next steps are preloaded into a small blob cache. Failures are silent: the text is the primary channel. There is no mute or repeat control.

Clips are loaded with `fetch()` into a Blob and played from an object URL. The service worker answers `fetch()` from the precache with a plain 200. Setting `audio.src` to a precached URL makes the browser send Range requests, and iOS Safari fails when a cached response is not a 206 to a range request, so offline playback would break there. There is no speech synthesis.

## CPR rhythm aid

For `cpr` nodes `CprAid` shows one counter ("n of 30") in one pulse. The beat starts when the step shows, at the midpoint of the node's rateMin and rateMax, with a WebAudio tick (the context is resumed on the Start tap). It stops at the node's compression count and the primary Next button moves on. Depth and rate are in the node note, not repeated. Beats are scheduled from the start time so lateness does not accumulate, and beats missed while the page was frozen are skipped. With reduced motion the pulse is not drawn and the counter stays.

## Accessibility

The step text and note sit in an `aria-live="polite"` region. Focus moves to the step heading on a step change (not on first render) without scrolling.

## Tests

Unit tests cover the reducer, the CPR counter and the voice service. `e2e/a11y.spec.ts` runs axe (wcag2a, wcag2aa, wcag21aa) on Home, Settings, the disclaimer dialog and the Protocol screens (decision and CPR steps, all three countries) in light and dark with reduced motion on and off. `e2e/offline-flow.spec.ts` walks a full infant flow to a CPR step and a terminal step offline for US, UK and ES in portrait and landscape and checks that clips come from the service worker cache and play. `e2e/player.spec.ts` checks button sizes and that the document does not scroll. `e2e/layout.spec.ts` visits every node of all nine files at six viewports and font scales up to 200% and fails on any scroll, clipped or covered control (see [layout.md](layout.md)). The a11y spec also covers a step with a note, the Settings About dialog and a keyboard only path through the start screen.
