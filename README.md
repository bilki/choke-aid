# Choke Aid

Offline-first choking first aid guide, built as an installable PWA (React, TypeScript, Vite).

> **Not medical advice. Content pending clinician review.** The choking and CPR protocols below were distilled from published sources, but no clinician has reviewed them. Do not rely on them in an emergency. Call your local emergency number.

## Status

Phase 1 (walking skeleton) is implemented: installable offline PWA, country and language selection, child profiles on the device with backup export and import, Guide and Protocol modes, a launch disclaimer and an always visible emergency call button in Protocol mode.

Phase 2 (research and protocols) has written step by step choking and CPR protocols for the United States, the United Kingdom and Spain, each for three age bands (under 1 year, 1 to under 8 years, 8 years to 18 with adults). Every step cites its sources. Protocol mode shows the decision flow with large buttons.

**Pending clinician review.** All protocol files carry `reviewStatus: pending-clinician-review`, and the app says so in Settings under About and disclaimer (the launch disclaimer is shown once per session; no disclaimer text appears on a protocol step). A clinician or certified first aid instructor should review them before public release. The medical questions, with the owner decisions and defaults applied, are listed in [docs/METHODOLOGY.md](docs/METHODOLOGY.md#medical-questions-for-the-owner-and-the-clinician).

Phase 3 (protocol UX) adds a one step per screen player: large answer buttons, bundled voice guidance (US and UK English, Spanish, recorded as MP3 and played offline from the service worker cache, never device speech synthesis), static illustrated frames (placeholders until an illustrator redraws them and a clinician reviews them), a CPR rhythm aid, a dark theme, and accessibility and offline end to end checks. The UK voice needs the credit shown under Voice credits in Settings.

Hands free loops: the choking maneuvers and CPR run on one screen each with no taps (a counter, a tick, the voice, and two half screen exit buttons). The screen stays awake, the voice can be muted (also by tapping the call link) and the first aid steps need fewer taps (see [docs/design/tap-count.md](docs/design/tap-count.md)). Voice audio focus after a call, the iPhone silent switch and the wake lock on iOS are not tested on real devices.

UI redesign: one HIG-inspired visual language for iOS and Android (design tokens, system font, grouped lists, sheet, button hierarchy, dark surfaces), see [docs/design/ui-redesign.md](docs/design/ui-redesign.md).

Phase 4 (Guide) is delivered and not verified on real devices: an illustrated storyboard built from the protocol files (age band selector, signs, steps, rhythm, what not to do, country notes, sources, deep links), static frames with light CSS motion that reduced motion turns off, light and dark, works offline. The same notice (not medical advice, pending clinician review) is shown on it. See [docs/design/guide.md](docs/design/guide.md) and [docs/ROADMAP.md](docs/ROADMAP.md).

## Development

Requires Node 24 (see `.nvmrc`).

| Command                 | Purpose                                                                   |
| ----------------------- | ------------------------------------------------------------------------- |
| `npm ci`                | Install dependencies                                                      |
| `npm run dev`           | Start the dev server                                                      |
| `npm run lint`          | ESLint                                                                    |
| `npm run format`        | Prettier                                                                  |
| `npm run typecheck`     | TypeScript check                                                          |
| `npm test`              | Unit tests (Vitest)                                                       |
| `npm run build`         | Type check and production build into `dist/`                              |
| `npm run preview`       | Serve the production build at `/choke-aid/`                               |
| `npm run e2e`           | Playwright: axe, offline flow, layout (`npx playwright install chromium`) |
| `npm run size`          | Precache size by type, fails over the budget (run after `build`)          |
| `npm run spoken`        | Rebuild the `spoken` strings from `text` and `note`                       |
| `npm run audio`         | Regenerate voice clips (needs Python 3.11, see below)                     |
| `npm run icons`         | Regenerate PNG icons and iOS launch images from `scripts/icon.svg`        |
| `npm run illustrations` | Rebuild `src/assets/illustrations` from `art/illustrations`               |
| `npm run docs:flows`    | Regenerate Mermaid diagrams in `docs/flows/` from the protocol JSON       |

The app is served under the base path `/choke-aid/`.

### Voice audio

Clips live in `public/audio` and are committed. After editing a node's `text` or `note`, run `npm run spoken`, then `npm run audio` (requires Python 3.11, set `PYTHON` to use another interpreter; it creates a git-ignored `.audio-venv`). See [docs/design/voice-audio.md](docs/design/voice-audio.md) for voices, licenses and limits.

### Size budget

The service worker precaches the whole app, voice included (3416.4 KiB, most of it voice clips). `npm run size` fails above 4700 KiB. CI runs it after the build.

## Deployment

Deployed to GitHub Pages by `.github/workflows/deploy.yml` on push to `main`. In the repository settings, set Pages source to **GitHub Actions**. Pull requests run `.github/workflows/ci.yml`, and deploys call the same workflow first. Both run lint, typecheck, unit tests, build and the size budget. e2e is disabled in CI and can still be run locally with `npm run e2e`.

This repository uses the SHA-256 git object format, so the workflows require `actions/checkout` v6 or newer (CI uses v7). Older versions fail with "couldn't find remote ref".

## Docs

- [Roadmap](docs/ROADMAP.md)
- [Methodology](docs/METHODOLOGY.md): process, source hierarchy, limitations, unresolved medical questions
- [Sources](docs/SOURCES.md): every source investigated, with access status
- [Research notes](docs/research/README.md): per-source notes and per-country decisions
- [Decision flow diagrams](docs/flows/README.md): Mermaid diagrams generated from the protocol JSON (`npm run docs:flows`)
- [Conflict log](docs/CONFLICTS.md) and [differences log](docs/DIFFERENCES.md)
- Design: [protocol selection](docs/design/protocol-selection.md), [palette and contrast](docs/design/palette.md), [protocol player](docs/design/player.md), [voice audio](docs/design/voice-audio.md), [illustrations](docs/design/illustrations.md), [Guide](docs/design/guide.md), [layout](docs/design/layout.md), [tap count](docs/design/tap-count.md), [wake lock](docs/design/wake-lock.md)
