# Voice audio

> **Content pending clinician review.** Nothing here is verified medical guidance.

Every protocol node has a `spoken` string and an `animation` id. The app plays a bundled MP3 for `spoken`. It never uses device speech synthesis.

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

Mono MP3 at 32 kbps plays on every target browser, including iOS Safari, which does not play Ogg Vorbis or Opus in every version. Speech stays clear at this rate and the 123 clips total about 4.2 MiB.

## Playback in the browser

See [player.md](player.md#voice) for the player. Two platform rules shape it:

- **Autoplay.** Mobile browsers (iOS Safari in particular) allow audio only after a user gesture. The Start tap on the protocol start screen plays a short silent clip on the one reused audio element, which unlocks it for later clips, and the first step's clip plays at once. Every later step autoplays and stops the previous clip. There is no repeat control. The voice can be muted for the run with the floating toggle or by tapping the call link (see [player.md](player.md#voice-mute)). Ticks are never muted.
- **Preload and silent failure.** On Start and on every step the clips of the current step and its possible successors are fetched into a small blob cache (12 clips), so the next clip starts without waiting for the cache or network. If a clip cannot load or the browser refuses to play, nothing is shown: the text is the primary channel. Android Chrome also needs the first play to follow a gesture, which the Start tap provides.
- **Range requests and the Blob workaround.** A clip is fetched with `fetch()` and played from a Blob URL. Setting `audio.src` to a precached URL makes the browser send Range requests, and iOS Safari fails when the service worker answers one from the cache with a plain 200. A Blob needs no range support.

## Caveats and limitations

- The iPhone silent switch mutes web audio in some iOS versions, and a muted device or low volume gives no voice. The text is always on screen and the screen never depends on audio.
- **Manual release check:** play a clip offline on a real iPhone (Safari) and on Android before release. The fetch-to-Blob workaround targets iOS and nothing in CI runs WebKit.
- Playback has only been tested in headless Chromium (the offline e2e checks that every clip is in the precache, is served by the service worker and plays). It has not been tested on a real iOS or Android device.
- Clips are synthetic speech. Pronunciation of numbers and units is steered by the `spoken` text (for example "9 1 1") and has not been reviewed by a native speaker or a clinician.
- Synthesis is not byte-reproducible, so regenerating changes the files even when the text is the same. That is why clips are committed and only missing ones are synthesized.
- The UK voice requires visible attribution. Do not remove the Settings credit.

## Offline size budget

`npm run size` (after `npm run build`) reads the precache list in `dist/sw.js` and prints the totals by type. Measured at the end of Phase 3:

| Type  | Files |    KiB |
| ----- | ----: | -----: |
| audio |   151 | 3369.4 |
| js    |     2 |  495.8 |
| css   |     1 |   13.3 |
| svg   |     2 |    0.5 |
| other |    10 |   37.5 |
| total |   166 | 3916.5 |

Measured after the protocol UX rework. The total was 4820.7 KiB before it (the shorter, de-duplicated steps made the clips shorter even though there are more of them), so it dropped by about 19%. The budget is 4700 KiB (the measured total plus about 20%), set as `BUDGET_KIB` in `scripts/precache-size.mjs`. It was 3600 KiB until `spoken` was changed to read the full text and note, and 5800 KiB until the rework. The script exits with an error above it, and CI runs it after the build. Adding a protocol or lengthening the spoken text grows the audio part by about 20 KiB per new clip. Raise the budget deliberately, with a reason, not to get a build through.
