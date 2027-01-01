# Voice audio

> **Content pending clinician review.** Nothing here is verified medical guidance.

Every protocol node has a `spoken` string and an `animation` (art) id. The app plays a bundled MP3 for `spoken`. It never uses device speech synthesis.

## Voices

Piper voices from [rhasspy/piper-voices](https://huggingface.co/rhasspy/piper-voices), pinned to one revision in `scripts/tts/voices.json` with sha256 checks. Licenses were checked on each MODEL_CARD.

| Country | Voice               | License                 | Model card                                                                                            |
| ------- | ------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------- |
| US      | en_US-ljspeech-high | Public domain           | [MODEL_CARD](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/ljspeech/high/MODEL_CARD) |
| UK      | en_GB-cori-medium   | CC BY 4.0 (attribution) | [MODEL_CARD](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_GB/cori/medium/MODEL_CARD)   |
| ES      | es_ES-davefx-medium | CC0                     | [MODEL_CARD](https://huggingface.co/rhasspy/piper-voices/blob/main/es/es_ES/davefx/medium/MODEL_CARD) |

## Attribution (required for the UK voice)

> Voice: Cori Samuel (LibriVox), via the Hi-Fi Multi-Speaker English TTS Dataset by NVIDIA Corporation, licensed CC BY 4.0, Piper voice en_GB-cori-medium.

This text is also in `src/data/audio-manifest.json` (`voices.UK.attribution`). The app shows it under "Voice credits" in Settings (`voiceAttributions()` in `src/audio/manifest.ts`, text from the manifest, shown for the UK voice only).

## Workflow

- `spoken` is derived, not hand written: it is the displayed `text` followed by the `note`, with emergency numbers read digit by digit ("9 1 1") and "cm" spelled out (`scripts/spoken.mjs`). Edit `text` or `note`, then run `npm run spoken` and `npm run audio`.
- Binding rule: the voice must not say less than the screen. Shortening `spoken` is not allowed without a clinician decision. `src/data/audio.test.ts` fails if `spoken` differs from the derived string, or if a number, a "do not", "never", "only", "if" or Spanish equivalent, or the note is missing from it.
- The spoken wording changed in content version 0.1.2 (notes and cautions are now voiced). It is new content for the clinician review: the reviewer should read the `spoken` strings, not only `text`.
- The script needs Python 3.11 (set `PYTHON` to use another). It creates `.audio-venv` and installs `scripts/tts/requirements.txt`. Voice models are cached in `.audio-cache`. Both are git-ignored.
- Clips are `public/audio/<key>.mp3`, mono, 22.05 kHz, 32 kbps. `key` is the first 16 hex chars of sha256(voice id, newline, spoken text). Identical text with the same voice shares one clip.
- Only missing clips are synthesized and orphans are deleted, so a second run changes nothing. Synthesis is not byte-reproducible, so clips are committed.
- `src/data/audio-manifest.json` maps country, age band and node id to a key. `src/data/audio.test.ts` fails when spoken text, manifest and files disagree.
- Clips are checked for plausible length and non-silence, not listened to. Review them by ear before release.

## Why MP3

Mono MP3 at 32 kbps plays on every target browser, including iOS Safari, which does not play Ogg Vorbis or Opus in every version. Speech stays clear at this rate and the 138 clips total about 2.8 MiB.

## Playback in the browser

See [player.md](player.md#voice) for the player. Two platform rules shape it:

- **Autoplay.** Mobile browsers (iOS Safari in particular) allow audio only after a user gesture. The Start tap on the protocol start screen plays a short silent clip on the one reused audio element, which unlocks it for later clips, and the first step's clip plays at once. Every later step autoplays and stops the previous clip. There is no repeat control. The voice can be muted for the run with the floating toggle or by tapping the call link (see [player.md](player.md#voice-mute)). Ticks are never muted.
- **Preload and silent failure.** On Start and on every step the clips of the current step and its possible successors are fetched into a small blob cache (12 clips), so the next clip starts without waiting for the cache or network. If a clip cannot load or the browser refuses to play, nothing is shown: the text is the primary channel. Android Chrome also needs the first play to follow a gesture, which the Start tap provides.
- **Range requests and the Blob workaround.** A clip is fetched with `fetch()` and played from a Blob URL. Setting `audio.src` to a precached URL makes the browser send Range requests, and iOS Safari fails when the service worker answers one from the cache with a plain 200. A Blob needs no range support.

## Voice mute, ticks and the call

The hands free screens add a second sound, the tick (WebAudio, no files, `src/audio/ticker.ts`). The rules:

- **Voice mute.** The floating speaker toggle (`MuteToggle`) mutes the voice for the rest of the run. Muting stops the clip that is playing, and no clip starts again until the run ends. The state lives in `VoicePlayer.setMuted`, is not stored, and is off at the next Start.
- **Call to mute.** Tapping the `tel:` link in the emergency bar mutes the voice in the same click, before the browser follows the link (the app never prevents the click). The user is then on the phone with the dispatcher, who must be heard over the app. If the call is placed another way (another app, a second phone, dialing by hand), the app cannot know, and the user can still tap the mute icon.
- **Ticks are never muted.** Not by the toggle and not by the call. They are the counting aid of the loop and the compression rhythm of CPR, and a muted phone call does not need them silent. The choking tick is soft (triangle, 520 Hz, half the gain), the CPR tick is the louder 880 Hz square click at the midpoint rate (110 a minute).
- **Voice and ticks do not overlap.** In the choking loop the count waits while a clip plays (setup, action and caution are spoken, then counting starts). In CPR the voice is silent during compressions and speaks only at the phase changes (the opening instruction, the breath phase, the caution, the cue), when no tick plays (the one exception is a late opening clip, below). A clip that never ends is stopped after 20 seconds (`VOICE_WAIT_MAX_MS`) so the loop cannot stall. CPR does not wait for its opening clip longer than `CPR_START_MAX_MS` (3 seconds): a slow, stalled or blocked clip never delays the compressions. If the clip is still playing then, the ticks are soft (`tick({ soft: true })`) until it ends, and the breath phase replaces it at the next phase change.
- **Failure is silent.** A blocked or failed clip leaves the text and the counter working, and the setup and breath phases fall back to their named hold times.

### Audio focus, the dialer and the silent switch (not testable here)

The checks below need real phones. Nothing in headless Chromium tests them.

- **The call takes audio focus.** When the user places a phone call, the OS gives the call the audio route. On Android, a web page that has been playing usually loses focus and may be paused by the system, then does not resume by itself. On iOS, opening the dialer through a `tel:` link sends the app to the background, and Safari may pause or interrupt page audio (the WebAudio context can end up `suspended` or `interrupted`). This is why the voice is muted at the tap: the call should not compete with the dispatcher, and the app should not try to talk over it.
- **Coming back.** After the call the page becomes visible again. The tick context is resumed from a user tap, so after an interruption on iOS the ticks may stay silent until the user taps something. The counter and the text keep running either way. The wake lock is asked for again (see [wake-lock.md](wake-lock.md)). Whether ticks resume by themselves on a real iPhone or Android phone has not been checked.
- **Silent switch.** On iPhone, the ring/silent switch can silence web audio in some iOS versions (media played through an audio element and WebAudio do not behave the same on every version). A silenced phone gives no voice and may give no ticks. The text, the counter and the pulse on screen always carry the same information, and the app has no way to detect the switch.
- **Volume and other audio.** Music or another app playing audio may be paused or ducked by the OS when the voice starts. The app does not request or release audio focus itself, because the web gives it no API for that.
- **Manual release check.** On an iPhone (Safari and the installed app) and an Android phone: run the loop with voice, tap the call link, check the voice stops, answer or cancel the call, come back, and check the screen, the counter and (if they return) the ticks. Repeat with the silent switch on.

## Caveats and limitations

- The iPhone silent switch mutes web audio in some iOS versions, and a muted device or low volume gives no voice. The text is always on screen and the screen never depends on audio.
- **Manual release check:** play a clip offline on a real iPhone (Safari) and on Android before release. The fetch-to-Blob workaround targets iOS and nothing in CI runs WebKit.
- Playback has only been tested in headless Chromium (the offline e2e checks that every clip is in the precache, is served by the service worker and plays). It has not been tested on a real iOS or Android device.
- Clips are synthetic speech. Pronunciation of numbers and units is steered by the `spoken` text (for example "9 1 1") and has not been reviewed by a native speaker or a clinician.
- Synthesis is not byte-reproducible, so regenerating changes the files even when the text is the same. That is why clips are committed and only missing ones are synthesized.
- The UK voice requires visible attribution. Do not remove the Settings credit.

## Offline size budget

`npm run size` (after `npm run build`) reads the precache list in `dist/sw.js` and prints the totals by type. Measured after the hands free loops:

| Type  | Files |    KiB |
| ----- | ----: | -----: |
| audio |   138 | 2836.0 |
| js    |     2 |  506.1 |
| css   |     1 |   16.3 |
| svg   |     2 |    0.5 |
| other |    10 |   37.5 |
| total |   153 | 3396.4 |

History: 3916.5 KiB at the end of Phase 3, 4820.7 KiB before the protocol UX rework, 4015.4 KiB after it, 3396.4 KiB now (15% lower again: one loop screen and one CPR screen replace many steps, so fewer and shorter clips). The budget is 4700 KiB, set as `BUDGET_KIB` in `scripts/precache-size.mjs`. It was 3600 KiB until `spoken` was changed to read the full text and note, and 5800 KiB until the rework. The script exits with an error above it, and CI runs it after the build. Adding a protocol or lengthening the spoken text grows the audio part by about 20 KiB per new clip. Raise the budget deliberately, with a reason, not to get a build through.
