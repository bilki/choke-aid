# Guide

The Guide is the "learn before it happens" screen. It is an illustrated, animated infographic that restates the Protocol content. Status: delivered and not verified on real devices or by a clinician. The screen shows the notice "not medical advice, pending clinician review".

## Decisions

- **One source of truth.** Nothing medical is written in the Guide. `src/modes/guide/guideData.ts` (`deriveGuide(country, band)`) builds the content from the protocol JSON, `countries.ts` and the dictionary. `guideData.test.ts` fails if a derived string is not found in the JSON or dictionary, for 3 countries and 3 bands.
- **Age band selector** is a radio group (arrow keys, Home, End). The default comes from the last used child profile, otherwise infant.
- **Deep links** use the hash router query: `#/guide?band=infant|child|older&section=recognise|act|rhythm|dont|country|sources`. Section ids are `guide-<section>`.
- **Lazy route** (`React.lazy` plus Suspense with an accessible fallback). The chunk is in the service worker precache.
- **Original art.** Inline SVG in `GuideArt.tsx` with shared gradient defs, themed by `--guide-*` tokens ([palette](palette.md#guide-tokens)).

## Structure

Hero (title, intro, emergency call pill) then notice, age band control, jump chips, then six sections:

1. Spot the signs: two cards headed by the assess answers from the JSON (the strong cough answer and the silent or blue answer).
2. What to do: numbered timeline in two phases (while awake, if unresponsive) with a stepper line. Steps carry their condition ("If: question answer") where the protocol has one.
3. Rhythm: CPR beat dial, 30 plus 2 dots, numerals for compressions, breaths and rate, depth text.
4. Take care (deep link `dont`): notes and cautions from fixed protocol nodes. Not all are prohibitions, so the section is not called "Do not". Sentences are de-duplicated one by one, and the AED note is shown with its step text.
5. Country notes: emergency number, extra call text, depth, lone rescuer, under 18.
6. Sources: only the sources cited, with links.

A call to action leads to Protocol mode, and the docs link is kept.

## Content derivation and gaps

The JSON has no list of choking signs, so "Spot the signs" uses only the assess question, answer labels and cough-watch text. The Guide writes no medical sentence of its own: card headings are the JSON answer labels, there is no "repeat until it clears" line, and maneuver steps show the `setup` positioning text of the JSON before the action text. The Take care list uses notes and cautions from fixed node ids, de-duplicated by sentence. When no protocol derives (or a file lacks a node the Guide needs), the screen shows an alert and keeps the call and Protocol buttons. Reveal starts hidden on the first render (no flash) when `IntersectionObserver` exists. These gaps are listed in the task findings and are questions for the clinician.

## Accessibility

- axe (WCAG 2.0 A, AA, 2.1 AA, with contrast) in light and dark, all three bands, UK and ES (`e2e/guide.spec.ts`). It found no violations.
- Informative art has a text alternative or sits next to its text; decorative art is `aria-hidden`. Colour is never the only carrier.
- Visible focus, touch targets of at least 44px, rem units and safe-area insets.
- No horizontal overflow at 360x640, 390x844, 412x915, 640x360 and 844x390, at 100, 130 and 160 percent root font size with a wide font. The check found two real overflows (grid columns with a fixed `minmax` minimum of 15rem and 8rem, and the 100-120 numeral). Both are fixed with `min(..., 100%)` and wrapping. The jump chip row scrolls sideways on purpose.
- Reduced motion: no running animations, every item visible (e2e samples `getAnimations()` and computed styles).

## i18n

Strings are in the `en` and `es` dictionaries (en-US and en-GB share them, so labels avoid spelling differences). Spanish content comes from the Spanish protocol files.

## Offline

No network calls. The route chunk and its CSS are precached; e2e loads `#/guide` offline after the first visit.

## Performance

Lazy chunk about 24 KiB JS and 11.6 KiB CSS. Animations use transform and opacity only and pause off screen and on a hidden tab. Reveal needs IntersectionObserver; without it, or with reduced motion, everything is shown at once (tested).

## Animations

Listed with their motion in [animations.md](animations.md#guide-animations).

## Screenshots

390x844, reduced motion (static end state), infant band, US. Regenerate with `npm run build && node scripts/screenshots.mjs docs/design/screenshots`.

|           | Light                                                 | Dark                                                |
| --------- | ----------------------------------------------------- | --------------------------------------------------- |
| Top       | ![top light](screenshots/guide-top-light.png)         | ![top dark](screenshots/guide-top-dark.png)         |
| Signs     | ![signs light](screenshots/guide-recognise-light.png) | ![signs dark](screenshots/guide-recognise-dark.png) |
| Steps     | ![steps light](screenshots/guide-act-light.png)       | ![steps dark](screenshots/guide-act-dark.png)       |
| Rhythm    | ![rhythm light](screenshots/guide-rhythm-light.png)   | ![rhythm dark](screenshots/guide-rhythm-dark.png)   |
| Take care | ![take care light](screenshots/guide-dont-light.png)  | ![take care dark](screenshots/guide-dont-dark.png)  |

## Trade-offs

- The Guide repeats Protocol wording, so it can be long, but it cannot drift from the Protocol.
- Looping art costs some battery while on screen. It pauses off screen and under reduced motion.
- A shared `en` dictionary means no US versus UK spelling in Guide labels.

## Not verified

Real devices (iOS Safari, Android Chrome, installed PWA), screen readers, real font scaling, whether the drawings are correct for each technique (clinician review), and the Spanish wording by a native clinician.
