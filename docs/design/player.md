# Protocol player

> **Content pending clinician review.** Nothing here is verified medical guidance.

Code: `src/modes/protocol/` (`player.ts` reducer, `Player.tsx`, `CprAid.tsx`, `ProtocolView.tsx`) and `src/audio/`.

## UX decisions

- One step per screen, big targets (72 px or more), no scrolling to reach the answer on a phone in portrait for typical steps.
- The emergency call bar is sticky at the top on every step. There is no disclaimer or modal on the way to it. The app's launch disclaimer is skipped for a direct `#/protocol` link. The "content pending clinician review" note stays visible.
- Never block on profile selection: with no profile the age group buttons are shown and Protocol works at once.
- The voice reads the question and waits. There is no timer and no auto advance, because a person doing first aid decides when they are ready.
- The update toast is never shown in Protocol mode (see `src/pwa/updates.ts`), so a new version cannot reload or cover the screen mid emergency.

## State machine

`createPlayer(file)` returns a pure reducer. State is the history of node ids, the profile age in months and the CPR counter. Actions: `answer`, `next`, `back`, `restart`, `setAgeMonths`, `cprBeat`, `cprBreathsDone`. Decisions answered by `autoAnswer` are skipped and never enter the history, so Back skips them.

### Age group recompute rule

The age group comes from the profile's birth month and year and the current date, never from a stored age. `useNow` refreshes the date on `visibilitychange`, `focus`, `pageshow` and at local midnight. At the first step the shown group follows the live group at once. Mid flow it never switches under the user: a banner offers the switch instead. Age questions in a flow are answered from the profile age (`autoAnswer`) only when an age is known.

## Screen

One step per screen. Portrait: animation, text, voice buttons, then the actions pinned to the bottom. Landscape: animation and text side by side. The emergency bar is sticky at the top. Next and decision answers are at least 72 px tall. Back is outlined and labelled. Start over mid flow needs a second tap ("Yes, start over") and never times out. On the last step Start over is a single tap.

## Voice

`src/audio/voice.ts` reuses one `HTMLAudioElement`. The first tap on any protocol button or link unlocks it (a short silent clip). Until then a "Play voice" button is shown and nothing autoplays, so a deep link renders the step at once. After that every step change plays that step's clip. The voice reads the question and waits: there is no auto advance and no timer.

Clips are loaded with `fetch()` into a Blob and played from an object URL. The service worker answers `fetch()` from the precache with a plain 200. Setting `audio.src` to a precached URL makes the browser send Range requests, and iOS Safari fails when a cached response is not a 206 to a range request, so offline playback would break there. If the clip is missing or fetch fails, the screen stays fully usable and shows a small note.

Mute is persisted in `localStorage` key `choke-aid:v1:audio-muted`. Repeat plays the current clip even when muted. There is no speech synthesis.

## CPR rhythm aid

For `cpr` nodes, `CprAid` takes compressions, breaths, rateMin and rateMax from the node. The metronome rate is the midpoint of rateMin and rateMax (110 per minute for 100 to 120). The screen labels it "Beat about 110 per minute (range 100 to 120)", so the derived number is never shown as a sourced rate; the range comes from the node and matches the cited texts. The first beat comes one full period after Start, Resume or "Breaths given, continue", so no compression is counted without a lead-in. The midpoint stays inside the range for any node and avoids drifting toward either end when a tick is late or early. Each tick is a short WebAudio oscillator burst (no files, works offline, the context is resumed on the Start tap). The counter runs 1 to N, then "Give N breaths" with a "Breaths given, continue" button (no timer), then the next cycle. With 0 breaths the next cycle starts at once. Tick mute is separate from voice mute. With reduced motion the pulse circle is not rendered and the number stays.

Beats are scheduled from the start time (not chained from the last timeout) so lateness does not accumulate, and beats missed while the page was frozen are skipped.

## Accessibility

The step text and note sit in an `aria-live="polite"` region. Focus moves to the step heading on a step change (not on first render) without scrolling. The old "Showing" live region was removed so a switch is announced once, by the step.

## Tests

Unit tests cover the reducer, the CPR counter and the voice service. `e2e/a11y.spec.ts` runs axe (wcag2a, wcag2aa, wcag21aa) on Home, Settings, the disclaimer dialog and the Protocol screens (decision and CPR steps, all three countries) in light and dark with reduced motion on and off. `e2e/offline-flow.spec.ts` walks a full infant flow to a CPR step and a terminal step offline for US, UK and ES in portrait and landscape and checks that clips come from the service worker cache and play. `e2e/player.spec.ts` checks the layout and button sizes.
