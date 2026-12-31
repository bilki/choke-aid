# Voice audio

Every protocol node has a `spoken` string and an `animation` id. The app plays a bundled MP3 for `spoken`. It never uses device speech synthesis.

## Voices

Piper voices from [rhasspy/piper-voices](https://huggingface.co/rhasspy/piper-voices), pinned to one revision in `scripts/tts/voices.json` with sha256 checks. Licenses were checked on each MODEL_CARD.

| Country | Voice               | License                 |
| ------- | ------------------- | ----------------------- |
| US      | en_US-ljspeech-high | Public domain           |
| UK      | en_GB-cori-medium   | CC BY 4.0 (attribution) |
| ES      | es_ES-davefx-medium | CC0                     |

## Attribution (required for the UK voice)

> Voice: Cori Samuel (LibriVox), via the Hi-Fi Multi-Speaker English TTS Dataset by NVIDIA Corporation, licensed CC BY 4.0, Piper voice en_GB-cori-medium.

This text is also in `src/data/audio-manifest.json` (`voices.UK.attribution`). The app must show it on a credits or Settings screen when UK audio ships.

## Workflow

- Edit `spoken` in a protocol file, then run `npm run audio`.
- The script needs Python 3.11 (set `PYTHON` to use another). It creates `.audio-venv` and installs `scripts/tts/requirements.txt`. Voice models are cached in `.audio-cache`. Both are git-ignored.
- Clips are `public/audio/<key>.mp3`, mono, 22.05 kHz, 32 kbps. `key` is the first 16 hex chars of sha256(voice id, newline, spoken text). Identical text with the same voice shares one clip.
- Only missing clips are synthesized and orphans are deleted, so a second run changes nothing. Synthesis is not byte-reproducible, so clips are committed.
- `src/data/audio-manifest.json` maps country, age band and node id to a key. `src/data/audio.test.ts` fails when spoken text, manifest and files disagree.
- Clips are checked for plausible length and non-silence, not listened to. Review them by ear before release.
