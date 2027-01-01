# Illustrations

> **Placeholders.** The art is a draft (storyboard frames). It waits for an illustrator to redraw it and for a clinician to review every pose. Nothing here is verified medical guidance.

The Protocol and Guide show static, text-free storyboard frames. The frames themselves never move. Protocol mode has no animation; the Guide has decorative CSS motion around the frames (see [guide.md](guide.md)). The frames replace the former looping SVG scenes (`src/animation`, `GuideArt`), which are deleted.

## Sources and assets

- Source: [`art/illustrations`](../../art/illustrations/README.md) (scene code in `scenes/*`, accuracy notes in `ACCURACY-NOTES.md`). They are original work of this repository. No third party art is used.
- `npm run illustrations` (`scripts/illustrations.mjs`, sharp) renders the text-free variants, light and dark, to `src/assets/illustrations/<frame>-<light|dark>.webp`. 800x600 (4:3), quality 78, about 24 KiB each, 22 files, 528 KiB. The output is deterministic. The in-art step badge is removed because the app shows its own step counter. Magnifier close-ups, red arrows and dashed motion ghosts stay in the art.
- Format: WebP. SVG was measured at 190 to 305 KiB per frame and rejected. `vite.config.ts` precaches `*.webp`.
- Size: precache (service worker, as `npm run build` reports) 3437.8 KiB before, 3944.5 KiB after (+506.8 KiB). `npm run size` measures the whole `dist` (3456.6 KiB before, 3963.4 KiB after) against the 4700 KiB budget.

## Code

- `src/illustrations/ids.ts`: the art keys a protocol node can name in its `animation` field. The field name is kept (a rename would touch every protocol file and schema for no gain).
- `src/illustrations/frames.ts`: `resolveFrame({animation, band, country, nodeId, role})` returns a frame or a fallback with the reason. `frames.test.ts` fails if a node with art has neither a frame nor a listed fallback, or if a mapped file is missing.
- `src/illustrations/StepIllustration.tsx`: `<picture>` with a dark source (`prefers-color-scheme`) and an `<img>` at 800x600. It renders nothing for a fallback or a missing file. The Guide passes `lazy` so frames load as they scroll into view (they are precached, so this also works offline).

## Accessibility decision

Frames are content, not decoration. The step text says what to do. The alt text is keyed by frame (dictionary keys `frame-<key>`, EN and ES), not by animation id, so it describes the drawing that is shown, such as hand position or head lower than body, which the text does not always state. One animation id that maps to two frames (`back-blows-infant`: forearm setup and blow) gets two descriptions. Child CPR reuses the adult frame, so its alt describes an adult and two stacked hands; the child text ("one or two hands") is in the step text. `frames.test.ts` checks every frame has EN and ES alt text. The art has no text. Colour is never the only carrier (arrows and close-ups are shapes). The plate behind the frame is `--bg-grouped`, so the art sits well in both themes.

## Layout

Protocol: `.player-media` is a 4:3 box with `object-fit: contain`. It shrinks first and is hidden when short, as in [layout.md](layout.md). A node with no frame has no media box and no gap. Guide: numbered storyboard panels (frame, then step text) in a grid. A step with no frame shows only the number and the text.

## Gaps (no frame shown)

| Where                                   | Why                                                                                                                                 |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `chest-thrusts-adult` (US and ES older) | Chest thrusts for late pregnancy or a belly that cannot be reached are an optional variant in the accuracy notes and are not drawn. |
| `recovered`                             | No frame.                                                                                                                           |
| `none`                                  | Decision nodes about age or pregnancy.                                                                                              |

Steps that have no frame of their own reuse the closest one:

| Where                                                                                                      | Frame                                                                                   |
| ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `u-alone`, `u-look`, `u-airway`, `u-airway5`, `u-breaths`, `u-breaths5`, `look-in-mouth`, `rescue-breaths` | Supine CPR frame of the band: `cpr-infant` for infant, `cpr-adult` for child and older. |
| `lay-on-back`                                                                                              | `cpr-infant` (infant), `cpr-adult` (child), `lower` (older).                            |
| `cough-encourage`                                                                                          | `check` (a helper close to the person).                                                 |
| `help-arrives`                                                                                             | `call`.                                                                                 |

All of these mappings are approximate and wait for the illustrator and clinician review. Most frames show a related posture, not the exact action (no frame shows a head tilt, a look in the mouth or rescue breaths), so the step text carries the detail. Two are looser: `cough-encourage` uses `check`, which shows a person who cannot make a sound while the node says a strongly coughing person is left alone, and `help-arrives` uses `call` next to text that says the team takes over. Both are first candidates to redraw or drop.

Other choices: child CPR reuses the adult frame (per the accuracy notes). The infant back blows setup uses the forearm frame and the action uses the back blows frame. The `repeat` frame is built but not shown anywhere yet (the Guide uses the protocol stop rule as text in a badge). The Guide signs cards (mild, severe) have no art. No frame differs by country today, because the art carries no numbers, durations or emergency numbers. The UK and ES technique differences are in [`art/illustrations/ACCURACY-NOTES.md`](../../art/illustrations/ACCURACY-NOTES.md).

## Removed

`src/animation/*`, `GuideArt.tsx`, the cpr pulse ring, the stepper line, looping manoeuvre art and the Protocol animation e2e assertions. The Guide hero float, staggered reveal and beat pulse were restored as CSS only, with `useInView.ts`. `docs/design/animations.md` is replaced by this file. The global `prefers-reduced-motion` rule in `base.css` stays because button and sheet transitions and the `sheet-up` keyframe remain. `src/styles/noAnimation.test.ts` fails if a looping animation or any keyframe other than `sheet-up` appears outside `guide.css`.

## Regenerate

`npm run illustrations`, then `npm run build`. Screenshots: `npm run build && node scripts/screenshots.mjs docs/design/screenshots/illustrations --illustrations`.

## Screenshots

390x844, US, infant band.

|                | Light                                                      | Dark                                                      |
| -------------- | ---------------------------------------------------------- | --------------------------------------------------------- |
| Protocol start | ![](screenshots/illustrations/protocol-start-light.png)    | ![](screenshots/illustrations/protocol-start-dark.png)    |
| Protocol step  | ![](screenshots/illustrations/protocol-step-light.png)     | ![](screenshots/illustrations/protocol-step-dark.png)     |
| Maneuver loop  | ![](screenshots/illustrations/protocol-maneuver-light.png) | ![](screenshots/illustrations/protocol-maneuver-dark.png) |
| CPR loop       | ![](screenshots/illustrations/protocol-cpr-light.png)      | ![](screenshots/illustrations/protocol-cpr-dark.png)      |
| Guide top      | ![](screenshots/illustrations/guide-top-light.png)         | ![](screenshots/illustrations/guide-top-dark.png)         |
| Guide steps    | ![](screenshots/illustrations/guide-act-light.png)         | ![](screenshots/illustrations/guide-act-dark.png)         |
| Guide rhythm   | ![](screenshots/illustrations/guide-rhythm-light.png)      | ![](screenshots/illustrations/guide-rhythm-dark.png)      |
