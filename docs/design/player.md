# Protocol player

> **Content pending clinician review.** Nothing here is verified medical guidance.

Code: `src/modes/protocol/` (`player.ts` reducer, `Player.tsx`, `Frame.tsx`, `ManeuverScreen.tsx`, `CprScreen.tsx`, `CprAid.tsx`, `MuteToggle.tsx`, `useLoopClock.ts`, `useWakeLock.ts`, `pacing.ts`, `ProtocolView.tsx`) and `src/audio/`.

## UX decisions

- Start screen first (`StartScreen.tsx`): the phone question ("Can you call emergency services from this phone?", Yes preselected, asked per run, never stored) and who needs help. The last used profile is the first button, so one tap starts. Other profiles and the three age groups start directly. More profiles scroll inside their own list only. The Start tap unlocks audio, so the first clip plays at once. Browsers expose no reliable phone or SIM signal, so the app asks.
- A run captures `{group, ageMonths, profileId, canCall}` at Start and never changes it (no profile line, switchers or banners on a step). Start over returns to the start screen, and the next run recomputes the group from the current date.
- One step per screen, no document scroll: a 100dvh column. Emergency bar (one line, 56 px), illustration (shrinks first, hidden when very short), step text and note, answers or Next (72 px or more), then a small Back / Start over row. Landscape phones put illustration, text and the Back row left and the buttons right. The exact rules, the font scale matrix and how it is tested are in [layout.md](layout.md).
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
- The screen shows the part's own note (if any) and, once per loop, the loop `caution`: on the first action screen (not setup), after the note, and voiced after the action clip. Later actions and cycles show only their own note. At most two short lines. It stays in the data (`caution`). The blind-sweep advice is no longer repeated in action notes; it stays in the `u-look` step note.
- A clip that never ends is stopped after `VOICE_WAIT_MAX_MS` (20 s, longer than any real clip), so the loop cannot stall.
- **Back asks first.** On a loop or CPR screen Back opens `BackConfirm` in the Back row: "Leave this step?" with Stay (default focus, primary) and Leave. The screen keeps running underneath (timers, ticks, counters, exits, mute). Stay or Escape closes it and gives the focus back to Back. Only Leave dispatches `back`. The question belongs to the history it was opened on, like the restart question, so it closes on any move. It replaces Back and Start over while open, so the row keeps its height. `role="alertdialog"`, named by the question. Other steps keep one tap Back.

## Automatic CPR

`CprScreen` speaks the instruction, then counts (compressions start when the clip ends, or after `CPR_START_MAX_MS`, 3 s, whichever comes first; if the clip is still playing the ticks are soft and the next phase change replaces it) the node's compressions with one tick each at the midpoint of rateMin and rateMax (110 a minute). The tick after the last compression starts the breath phase: the breath text, "2 breaths" in the counter. It lasts at least `BREATH_PHASE_MS`, longer while its voice still plays, never more than `BREATH_MAX_MS` (10 s). Then the next cycle starts. The voice is silent during compressions and speaks only at the phase changes: the breath text, then once each the `breathCaution` (first breath phase) and the stop rule `caution` (second). The note in the breath phase shows the same texts. For a lone rescuer without a phone (infant and child files) the `cue` is shown and voiced once in the breath phase in which it became due (`cue.afterSeconds` of CPR: 60 in the UK and ES files, 120 in the US files). It starts nothing. The exits are "Breathing or crying" / "Breathing or moving" and "Help is here".

## Clock

`useLoopClock` is a one shot timer the screen plans again after every state change. Each firing is planned from the previous target time, so lateness does not add up, firings missed while the page was frozen are not replayed, and nothing is scheduled while the page is hidden. The elapsed time is measured from `Date.now()` and passed to the reducer with `elapse`. Pacing constants live in `pacing.ts` and are counting aids, not clinical rates (METHODOLOGY M27, M32).

## Voice mute

The floating toggle (`MuteToggle`, 44 px, `aria-pressed`, speaker with waves or with a cross) mutes the voice only. Ticks are never muted. Tapping the `tel:` link in the emergency bar also mutes the voice, in its click handler, before the browser opens the dialer (the click is never prevented). The mute lasts for the rest of the run, also after coming back from the dialer, is not stored, and is off at the next run. The toggle sits in the top right corner of the illustration zone in portrait and of the left column in landscape, out of the flow. When the illustration is hidden the first lines of text wrap around a spacer, so the toggle never covers text or a button.

## Wake lock

The screen stays awake for the whole run and the lock is asked for again after the page was hidden. Details, platform support and the manual check are in [wake-lock.md](wake-lock.md).

## Accessibility

The step text and note sit in an `aria-live="polite"` region. On the loop and CPR screens it changes only with the action or phase, so counts are never announced (the counter is `aria-live="off"`). Focus moves to the step heading on a step change (not on first render) without scrolling.

## Tests

Unit tests cover the reducer, the loop and CPR screens (`HandsFree.test.tsx`), the clock, the wake lock and the voice service. State machine tests prove the default rule: with no action but time passing the loop and CPR never leave their node, and only an exit action does.

End to end (Chromium, `npm run e2e`):

- `e2e/loop.spec.ts` for every protocol file: the loop progresses with no taps (instruction, counter, cycle and time change, the screen stays on the loop), the exit buttons are one half of the action area each and at least 72 px, "Not responding" leads to CPR and CPR alternates compressions and breaths by itself, "It came out" and both CPR exits reach their terminal. Per country: tapping the call link mutes the voice (real clips, spy on `HTMLMediaElement.play`) while the ticks continue (spy on `OscillatorNode.start`). The same file runs both hands free screens through the whole layout matrix on a fake clock (`page.clock`): six viewports, four font scales, phone yes and no, floating mute 44 px and not overlapping or covered, exits equal and at least 72 px, no scroll in the strict tier, with the wide font (see [layout.md](layout.md)).
- `e2e/layout.spec.ts` visits every node of all nine files (loop and CPR nodes through their exit buttons) at the same viewports and scales, with the wide font.
- `e2e/a11y.spec.ts` runs axe (wcag2a, wcag2aa, wcag21aa) on Home, Settings, the disclaimer dialog and the Protocol screens (start, decision, a step with a note, the loop and the CPR screen for all three countries) in light and dark with reduced motion on and off, plus a keyboard only path through the start screen.
- `e2e/offline-flow.spec.ts` walks the infant flow offline for US, UK and ES in portrait and landscape: through the loop (setup clip, counter starts, action clip) and CPR (counting) to a terminal, with every clip served by the service worker and playing.
- `e2e/player.spec.ts` checks button sizes and that the document does not scroll.

Not tested here: iOS Safari autoplay, the silent switch, audio focus and the dialer on real phones, and the wake lock on a real screen (see [voice-audio.md](voice-audio.md#caveats-and-limitations) and [wake-lock.md](wake-lock.md)).
