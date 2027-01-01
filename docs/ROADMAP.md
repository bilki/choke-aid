# Roadmap

> Phase 2 has written real choking and CPR protocols for the US, UK and Spain from sourced research, but **all medical content is pending clinician review** and has not been verified by a clinician. Do not treat anything in this repository as verified first aid guidance.

Clinician or first aid instructor review is **recommended before any public release** of real content.

## Phase 1: Walking skeleton (done)

- Installable offline PWA under `/choke-aid/`, deployed to GitHub Pages.
- Country (US, UK, Spain) selects language and emergency number.
- Child profiles stored on the device (birth month and year only), backup export and import.
- Guide and Protocol modes, launch disclaimer, always visible emergency call button in Protocol mode.
- Protocol data schema with one thin US infant placeholder file (replaced in Phase 2).
- Offline end to end check.
- Docs skeletons (this folder).

## Phase 2: Research and distilled per-country protocols (content written, pending clinician review)

Done:

- Read and recorded every source that could be reached: [SOURCES.md](SOURCES.md) and the notes in [research/](research/README.md).
- Distilled decision flow protocols for US, UK and Spain, three age bands each (0 to under 1, 1 to under 8, 8 to 18 with adults), in `src/data/protocols/`, with a source reference on every step. Diagrams in [flows/](flows/README.md).
- Protocol mode renders the flow with a visible "content pending clinician review" banner.
- [DIFFERENCES.md](DIFFERENCES.md), [CONFLICTS.md](CONFLICTS.md) and [METHODOLOGY.md](METHODOLOGY.md) written, including age band thresholds (shared by all countries, no override needed).

Still open before Phase 2 can be called finished:

- **Clinician review** of the protocols, answering the open question and confirming the defaults in "Medical questions for the owner and the clinician" in [METHODOLOGY.md](METHODOLOGY.md). Until then every file stays `pending-clinician-review`.

## Phase 3: Protocol UX (done, content still pending clinician review)

- One step per screen player with decisions, Back, Start over (confirmed mid flow) and the age group recompute on date change. [design/player.md](design/player.md).
- Bundled voice guidance with US and UK English and Spanish voices, offline from the precache. [design/voice-audio.md](design/voice-audio.md).
- Static storyboard frames, placeholders pending an illustrator and clinician review (replaced the animations). [design/illustrations.md](design/illustrations.md).
- CPR rhythm aid (metronome and counter) from the node data.
- Dark theme, [palette and contrast](design/palette.md).
- axe accessibility checks and an offline end to end flow for US, UK and ES in CI, plus a precache size budget (`npm run size`).

Spoken wording (content version 0.1.2) is derived from the displayed text and note, so the voice carries every caution. It is new presentation of medical content and needs clinician review along with the text.

Still open: **clinician review** of the content, including the `spoken` strings, and a native speaker check of the Spanish and English voice clips.

## Protocol UX rework (done, content still pending clinician review)

- Content audit and rewrite of all nine protocols: one short instruction per screen, optional safety note, no duplicated cautions, phone branches. Changes per country are in [CONTENT-CHANGES.md](CONTENT-CHANGES.md), the audit in [AUDIT-protocol-ux.md](AUDIT-protocol-ux.md).
- Start screen with the phone question and who needs help (one tap from the last used profile). The run is frozen at Start. [design/protocol-selection.md](design/protocol-selection.md).
- No scroll step layout at phone sizes, landscape and large font scales, checked on every node. [design/layout.md](design/layout.md).
- Voice autoplays after the Start tap, no repeat, mute or play controls. Single CPR counter that starts by itself.
- Disclaimers only at launch and under Settings, About and disclaimer.
- Precache size 4015.4 KiB, down from 4820.7 KiB (3396.4 KiB after the hands free loops).

Only tested in Chromium: iOS Safari autoplay unlock and Range requests, real device font scaling. Check these on a phone.

## Hands free loops (done, content still pending clinician review)

- The choking chain (position, blows, check, thrusts, check) is one **loop screen**: a setup step, then a counted action (back blows, then thrusts), then again, with a big "n of 5" counter, the cycle and the elapsed time. No taps are needed. Only two half screen buttons leave it: "It came out" and "Not responding".
- **CPR runs by itself**: 30 compressions with a tick at 110 a minute, a breath phase, again, with two half screen exits ("breathing" and "help is here"). The question after each cycle is gone. For a lone rescuer without a phone (infant and child files) a plain cue after 1 minute (UK, ES) or 2 minutes (US) reminds them to go for help.
- **Default is to keep going.** Nothing answers a question or switches branch on a timer. No source gives a time or cycle limit (research in [research/time-limits.md](research/time-limits.md), questions M26 to M35 in [METHODOLOGY.md](METHODOLOGY.md)).
- Floating **voice mute** toggle, and tapping the call link mutes the voice (ticks stay). [design/voice-audio.md](design/voice-audio.md).
- **Screen wake lock** for the whole run. [design/wake-lock.md](design/wake-lock.md).
- Fewer taps: the shortest path from Start to the end drops from 14 to 10 (CPR path, infant) and from 6 to 4 (object comes out). Tables in [design/tap-count.md](design/tap-count.md), with a regression test.
- Every changed node per country is listed in [CONTENT-CHANGES.md](CONTENT-CHANGES.md) for clinician review.
- e2e for the loop and CPR (no tap progress, half screen exits, call mutes voice, offline, axe, layout at six viewports and four font scales with a wide font). Precache size 3396.4 KiB (budget 4700, was 4015.4).

Not checked, needs real phones: wake lock on iOS (including the installed app) and Android, audio focus when the dialer opens, whether ticks come back after a call, the iPhone silent switch, iOS Safari autoplay and the voice clips by ear.

## Phase 4: Guide infographic (done, delivered and not verified)

- Illustrated, readable guide for learning before an emergency: age band selector, signs, steps, rhythm, what not to do, country notes, sources. Content derives from the protocol JSON ([design/guide.md](design/guide.md)).
- Lazy route, in the offline precache, light and dark, static storyboard panels, no animation.
- Unit tests tie every string to the protocol data. e2e: axe in light and dark, overflow at five viewports and three font scales, offline load, frames loaded.
- Not verified: real devices, screen readers, clinician review of the wording and drawings.

## Phase 5: Polish

- Accessibility audit.
- QA on real devices (iOS Safari, Android Chrome, installed PWA, offline).
- Final clinician review and sign off before public release.

## Phase 1 follow-ups (fixed)

All four follow-ups left open after Phase 1 are fixed:

- **Silent localStorage save failure.** The app keeps data in memory, shows a dismissible warning on Home and Settings (never in Protocol mode) advising an export, retries on the next change and clears the warning once a save succeeds.
- **Deploy without e2e.** `deploy.yml` calls `ci.yml` (reusable workflow) so deploys run lint, typecheck, unit tests, build and size budget first. e2e was later disabled in every workflow (pull requests and deploys); run it locally with `npm run e2e`.
- **Import confirmation.** Importing a backup validates the file, then asks for confirmation with the current and incoming profile counts and country. Cancel is focused by default.
- **Install hint i18n and html lang.** The install hint is in the dictionary (English and Spanish), and `<html lang>` follows the country (`en`, `en-GB`, `es`).
