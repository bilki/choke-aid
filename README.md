# Choke Aid

Offline-first choking first aid guide, built as an installable PWA (React, TypeScript, Vite).

> **Not medical advice. Content pending clinician review.** This app does not yet contain verified medical guidance. Do not rely on it in an emergency. Call your local emergency number.

## Status

Phase 1 (walking skeleton) is implemented: installable offline PWA, country and language selection, child profiles on the device with backup export and import, Guide and Protocol modes, a launch disclaimer, an always visible emergency call button in Protocol mode, a protocol data schema and a draft US choking and CPR protocol for three age bands (pending clinician review). The Guide is a stub. There is no verified medical content, no voice and no animations yet. See [docs/ROADMAP.md](docs/ROADMAP.md).

## Development

Requires Node 24 (see `.nvmrc`).

| Command              | Purpose                                                             |
| -------------------- | ------------------------------------------------------------------- |
| `npm ci`             | Install dependencies                                                |
| `npm run dev`        | Start the dev server                                                |
| `npm run lint`       | ESLint                                                              |
| `npm run format`     | Prettier                                                            |
| `npm run typecheck`  | TypeScript check                                                    |
| `npm test`           | Unit tests (Vitest)                                                 |
| `npm run build`      | Type check and production build into `dist/`                        |
| `npm run preview`    | Serve the production build at `/choke-aid/`                         |
| `npm run e2e`        | Playwright offline check (needs `npx playwright install chromium`)  |
| `npm run icons`      | Regenerate PNG icons from `scripts/icon.svg`                        |
| `npm run docs:flows` | Regenerate Mermaid diagrams in `docs/flows/` from the protocol JSON |

The app is served under the base path `/choke-aid/`.

## Deployment

Deployed to GitHub Pages by `.github/workflows/deploy.yml` on push to `main`. In the repository settings, set Pages source to **GitHub Actions**. Pull requests run `.github/workflows/ci.yml`.

This repository uses the SHA-256 git object format, so the workflows require `actions/checkout` v6 or newer. Older versions fail with "couldn't find remote ref".

## Docs

- [Roadmap](docs/ROADMAP.md)
- [Methodology](docs/METHODOLOGY.md) (in progress)
- [Sources](docs/SOURCES.md) (all to be reviewed in Phase 2)
- [Differences log](docs/DIFFERENCES.md) and [conflict log](docs/CONFLICTS.md) (empty templates)
- Design: [protocol selection](docs/design/protocol-selection.md), [palette and contrast](docs/design/palette.md)
