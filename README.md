# Choke Aid

Offline-first choking first aid guide, built as an installable PWA (React, TypeScript, Vite).

> **Placeholder content, not medical advice.** This app does not yet contain verified medical guidance. Do not rely on it in an emergency. Call your local emergency number.

## Development

Requires Node 24 (see `.nvmrc`).

| Command             | Purpose                                                            |
| ------------------- | ------------------------------------------------------------------ |
| `npm ci`            | Install dependencies                                               |
| `npm run dev`       | Start the dev server                                               |
| `npm run lint`      | ESLint                                                             |
| `npm run format`    | Prettier                                                           |
| `npm run typecheck` | TypeScript check                                                   |
| `npm test`          | Unit tests (Vitest)                                                |
| `npm run build`     | Type check and production build into `dist/`                       |
| `npm run preview`   | Serve the production build at `/choke-aid/`                        |
| `npm run e2e`       | Playwright offline check (needs `npx playwright install chromium`) |
| `npm run icons`     | Regenerate PNG icons from `scripts/icon.svg`                       |

The app is served under the base path `/choke-aid/`.

## Deployment

Deployed to GitHub Pages by `.github/workflows/deploy.yml` on push to `main`. In the repository settings, set Pages source to **GitHub Actions**. Pull requests run `.github/workflows/ci.yml`.

## Docs

See [docs/](docs/) for the roadmap, methodology and sources.
