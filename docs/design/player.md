# Protocol player

> **Content pending clinician review.** Nothing here is verified medical guidance.

Code: `src/modes/protocol/` (`player.ts` reducer, `Player.tsx`, `Frame.tsx`, `ManeuverScreen.tsx`, `CprScreen.tsx`, `CprAid.tsx`, `MuteToggle.tsx`, `useLoopClock.ts`, `useWakeLock.ts`, `pacing.ts`, `ProtocolView.tsx`) and `src/audio/`.

## UX decisions

- Start screen first (`StartScreen.tsx`): the phone question ("Can you call emergency services from this phone?", Yes preselected, asked per run, never stored) and who needs help. The last used profile is the first button, so one tap starts. Other profiles and the three age groups start directly. More profiles scroll inside their own list only. The Start tap unlocks audio, so the first clip plays at once. Browsers expose no reliable phone or SIM signal, so the app asks.
- A run captures `{group, ageMonths, profileId, canCall}` at Start and never changes it (no profile line, switchers or banners on a step). Start over returns to the start screen, and the next run recomputes the group from the current date.
- One step per screen, no document scroll: a 100dvh column. Emergency bar (one line, 56 px), animation (shrinks first, hidden when very short), step text and note, answers or Next (72 px or more), then a small Back / Start over row. Landscape phones put animation, text and the Back row left and the buttons right. The exact rules, the font scale matrix and how it is tested are in [layout.md](layout.md).
- No title, repeat, play, CPR start or pause controls and no disclaimer copy on a step. Disclaimers live in the launch modal and in Settings. The one audio control is the floating voice mute toggle.
- On step and decision screens the voice reads the step and waits. There is no timer and no auto advance.
- The choking loop (`maneuver` node) and CPR (`cpr` node) run hands free. With no taps they keep going for ever. Only their two exit buttons leave them.
- The screen stays awake for the whole run (`useWakeLock`, from the Start tap until the start screen shows again).
- The update toast and install hint are never shown in Protocol mode, so a new version cannot reload or cover the screen mid emergency.

## State machine

`createPlayer(file)` returns a pure reducer. State is the history of node ids, the run's age in months and phone answer, the loop and CPR counters and the time spent on the node. Actions: `answer`, `next`, `back`, `restart`, `loopTick`, `loopAdvance`, `cprTick`, `elapse`, `exit` (and the old `cprBeat`). The reducer has no timers: the screens drive it from `useLoopClock`. Decisions answered by `autoAnswer` and steps whose `when` does not match the phone answer are skipped and never enter the history, so Back skips them.

## Voice

`src/audio/voice.ts` reuses one `HTMLAudioElement`. The Start tap unlocks it with a short silent clip (iOS Safari and Android Chrome allow sound only after a gesture on the element). Every step change then stops the previous clip and plays the new one (`useVoice`). Clips of the current and next steps are preloaded into a small blob cache. Failures are silent: the text is the primary channel. There is no repeat control. The voice can be muted for the run (see below).

Clips are loaded with `fetch()` into a Blob and played from an object URL. The service worker answers `fetch()` from the precache with a plain 200. Setting `audio.src` to a precached URL makes the browser send Range requests, and iOS Safari fails when a cached response is not a 206 to a range request, so offline playback would break there. There is no speech synthesis.

## Choking loop

`ManeuverScreen` shows the current part of the loop: a setup (positioning) step, then the counted action, then the next action, then the first again with the cycle number raised. Under the text is a big counter ("n of 5"), the cycle and the elapsed time ("Cycle 3, 1:20", tabular numerals, no alarm colour) and the two exit buttons, half of the action area each ("It came out", "Not responding", labels from the data).

- A setup step ends when its voice clip ends, or after `SETUP_HOLD_MS` when the voice is muted or the clip is missing.
- Then one soft tick (`tick({ soft: true })`, lower and quieter) and one count every `COUNT_INTERVAL_MS`. The count waits while a clip plays, so the voice and the ticks do not overlap. After the last count the next action starts.
- One note per screen, so it never scrolls: the part's own note, or else the loop `caution`. The caution is voiced once per loop, the first time it shows.
- A clip that never ends is stopped after `VOICE_WAIT_MAX_MS`, so the loop cannot stall.

## Automatic CPR

`CprScreen` speaks the instruction, then counts the node's compressions with one tick each at the midpoint of rateMin and rateMax (110 a minute). The tick after the last compression starts the breath phase: the breath text and animation, "2 breaths" in the counter, a steady ring. It lasts at least `BREATH_PHASE_MS`, longer while its voice still plays, never more than `BREATH_MAX_MS` (10 s). Then the next cycle starts. The voice is silent during compressions and speaks only at the phase changes: the breath text, then once each the `breathCaution` (first breath phase) and the stop rule `caution` (second). The note in the breath phase shows the same texts. For a lone rescuer without a phone (infant and child files) the `cue` is shown and voiced once in the breath phase in which it became due (60 s of CPR). It starts nothing. The exits are "Breathing or crying" / "Breathing or moving" and "Help is here". With reduced motion no pulse is drawn and the counters stay.

## Clock

`useLoopClock` is a one shot timer the screen plans again after every state change. Each firing is planned from the previous target time, so lateness does not add up, firings missed while the page was frozen are not replayed, and nothing is scheduled while the page is hidden. The elapsed time is measured from `Date.now()` and passed to the reducer with `elapse`. Pacing constants live in `pacing.ts` and are counting aids, not clinical rates (METHODOLOGY M27, M32).

## Voice mute

The floating toggle (`MuteToggle`, 44 px, `aria-pressed`, speaker with waves or with a cross) mutes the voice only. Ticks are never muted. Tapping the `tel:` link in the emergency bar also mutes the voice, in its click handler, before the browser opens the dialer (the click is never prevented). The mute lasts for the rest of the run, also after coming back from the dialer, is not stored, and is off at the next run. The toggle sits in the top right corner of the animation zone in portrait and of the left column in landscape, out of the flow. When the animation is hidden the first lines of text wrap around a spacer, so the toggle never covers text or a button.

## Wake lock

`useWakeLock` asks for `navigator.wakeLock.request('screen')` at the Start tap, asks again on `visibilitychange` when the page is visible and the lock was released, and releases it when the run ends. Unsupported browsers and every error are ignored. The Screen Wake Lock API is in Chrome and Edge on Android and in Safari from iOS 16.4. Behaviour in an installed home screen app on iOS and on real devices has not been checked.

## Accessibility

The step text and note sit in an `aria-live="polite"` region. On the loop and CPR screens it changes only with the action or phase, so counts are never announced (the counter is `aria-live="off"`). Focus moves to the step heading on a step change (not on first render) without scrolling.

## Tests

Unit tests cover the reducer, the CPR counter and the voice service. `e2e/a11y.spec.ts` runs axe (wcag2a, wcag2aa, wcag21aa) on Home, Settings, the disclaimer dialog and the Protocol screens (decision and CPR steps, all three countries) in light and dark with reduced motion on and off. `e2e/offline-flow.spec.ts` walks a full infant flow to a CPR step and a terminal step offline for US, UK and ES in portrait and landscape and checks that clips come from the service worker cache and play. `e2e/player.spec.ts` checks button sizes and that the document does not scroll. `e2e/layout.spec.ts` visits every node of all nine files at six viewports and font scales up to 200% and fails on any scroll, clipped or covered control (see [layout.md](layout.md)). The a11y spec also covers a step with a note, the Settings About dialog and a keyboard only path through the start screen.
