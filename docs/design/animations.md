# Step animations

> **Content pending clinician review.** Nothing here is verified medical guidance.

Looping vector illustrations for protocol steps, shown by `StepAnimation` (`src/animation/`). The player ([player.md](player.md)) places them in a compact region above the step text (left of it in landscape). The region is a size container that shrinks first and is hidden when it would be under 4.5rem tall, in portrait on short screens and at large font scales, and in landscape under 14.5rem of height ([layout.md](layout.md)). Scenes use `width: 100%; height: 100%`, so they scale to whatever room is left.

## Licence and provenance

All art is original work created in this repository as inline React SVG and CSS keyframes. No video, Lottie runtime, icon set, font or other third party asset is used. The art is covered by the repository licence.

## Component

```tsx
<StepAnimation
  id="abdominal-thrusts"
  paused={false}
  reducedMotion={undefined}
/>
```

- `id`: an `AnimationId` from `src/animation/ids.ts` (the value of a protocol node's `animation` field). `none` and unknown ids render nothing.
- `reducedMotion`: optional override. Default comes from `useReducedMotion()` (`prefers-reduced-motion: reduce`, updates live).
- `paused`: freezes the loop (`animation-play-state: paused`).

Animated mode adds class `sa-animated`; reduced motion renders the same pose with class `sa-static` and no keyframes applies (the global reduced-motion rule in `src/styles/base.css` also disables them). Only `transform` and `opacity` are animated.

## Accessibility decision

Every drawing is `role="img"` with an accessible name from the dictionary (`anim-<id>`, EN and ES). The label describes the picture and is kept in sync with the node text. It is not hidden from assistive technology because the picture adds position detail (for example head lower than body). The player renders it for everyone, labelled.

Motion is never the only cue: scenes draw arrows for the movement direction (all except the three symbol scenes below), and `30` is printed on CPR scenes. Hands and arrows use the accent colour plus an outline and a distinct shape. Figures use `currentColor`, so contrast follows the surrounding text colour.

## Theming

Colours are `currentColor`, a tint derived with `color-mix(currentColor 14%)`, and `--anim-accent` (defined in `src/styles/tokens.css`, equal to `--tint`). A dark theme only needs to redefine `--anim-accent` (and the text colour). Accent `#b00020` is 7.2:1 on white (see `palette.md`).

## The set

Scenes show only what the node text says. Rescuer heads are solid, casualty heads are tinted and outlined.

| Id                        | Used by                                      | Shows                                                                                                               |
| ------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `check-response`          | decisions: can they cough, speak or cry      | Standing child, sound lines at the mouth, `?`                                                                       |
| `check-breathing`         | decisions: weak cough, breathing, object out | Chest ring pulsing outward with arrows, watching eye, `?`                                                           |
| `cough-encourage`         | step: let them cough                         | Person coughing (puffs), helper close and watching, no hitting                                                      |
| `call-emergency`          | steps: shout, call on speaker                | Person shouting, phone with speaker sound                                                                           |
| `back-blows-child`        | child and older steps                        | Casualty leaning forward, one arm supporting the chest, heel of other hand between the shoulder blades, tapping     |
| `back-blows-infant`       | infant steps                                 | Baby face down on forearm, head lower than body, hand blows between the shoulder blades                             |
| `abdominal-thrusts`       | child and older steps                        | Rescuer behind, fist just above the navel covered by the other hand, thrust inward and upward                       |
| `chest-thrusts-adult`     | US older step                                | Rescuer behind, fist on the middle of the breastbone, thrust straight back                                          |
| `chest-thrusts-infant`    | infant steps                                 | Baby face up on the thigh, head supported and lower, two thumbs side by side on the breastbone pressing             |
| `look-in-mouth`           | steps: look in the mouth                     | Open mouth, visible object taken out, eye looking in                                                                |
| `lay-on-back`             | steps: lay on the back                       | Person lowered onto the back on a flat surface (rotates down in motion)                                             |
| `cpr-compressions-adult`  | adult CPR nodes                              | Kneeling rescuer, straight arms, two hands on the centre of the chest, pulse at 0.55 s (about 110 per minute), `30` |
| `cpr-compressions-child`  | child CPR nodes                              | One hand (heel) on the breastbone, `30`                                                                             |
| `cpr-compressions-infant` | infant CPR nodes                             | Two thumbs side by side, fingers around the chest, `30`                                                             |
| `rescue-breaths`          | rescue breath steps                          | Rescuer breathing into the mouth, chest rising                                                                      |
| `recovered`               | terminal: recovered                          | Person standing, check mark and medical cross (get checked even if fine)                                            |
| `help-arrives`            | terminal: help takes over                    | Responder with a cross badge walking to the person on the ground                                                    |
| `none`                    | decisions about age or pregnancy             | Nothing is rendered                                                                                                 |

`check-response`, `call-emergency` and `recovered` have no movement arrows because their cue is a symbol (sound lines, check mark).

## Guide animations

The Guide has its own CSS only animations in `src/styles/guide.css` (transform and opacity only, no JS timers). All looping art is paused while off screen (`.is-live` is set by an IntersectionObserver) and when the tab is hidden (`.guide-hidden`). Under `prefers-reduced-motion: reduce` they are all off (global rule in `base.css` plus the `guide-static` class) and every item is visible.

| Name                      | Where                          | Motion                                                                   |
| ------------------------- | ------------------------------ | ------------------------------------------------------------------------ |
| `guide-rise`              | hero title, intro, call pill   | enters from below, once                                                  |
| `guide-float`             | hero blobs                     | slow drift, loop                                                         |
| `ga-strike`               | back blows art                 | hand taps between the shoulder blades                                    |
| `ga-thrust`               | abdominal and chest thrust art | inward and upward push                                                   |
| `ga-compress`             | CPR art                        | hands press down at the beat                                             |
| `ga-ring` (and `ga-beat`) | CPR art, rhythm dial           | ring expands and fades                                                   |
| `ga-puff`                 | cough art                      | puffs rise and fade                                                      |
| `ga-flash` (and `ga-ecg`) | alert badge                    | opacity blink                                                            |
| `ga-bob`                  | call and shout art             | small vertical bob                                                       |
| `ga-tilt`                 | lay on back art                | rocking tilt                                                             |
| `ga-pulse`                | rhythm dots and core           | scale pulse at the beat                                                  |
| `ga-chase`                | rhythm dots                    | highlight runs along the 30 plus 2 sequence                              |
| reveal                    | cards, steps, numerals         | fade and rise when scrolled into view (transition, staggered with `--i`) |
| stepper line              | Act timeline                   | `scaleY` draws the line (transition)                                     |

The beat length is 60 divided by the middle of the rate range in the CPR node, as a counting aid and not a clinical statement.

## Deliberate omissions

`rescue-breaths` is shared by infant (head neutral, mouth over mouth and nose), child and adult (head tilt, chin lift, pinch nose) steps and US child text differs again ("a little past neutral"). To avoid contradicting any of them, the drawing shows no head tilt and no nose pinch; the step text carries those details. The same applies to the `back-blows-infant` thigh (only the UK text mentions it) and the exact breath counts.

## Size

The animations are inline SVG in the JS bundle, not separate files. Their cost is part of the `js` line in `npm run size` (see [voice-audio.md](voice-audio.md#offline-size-budget)).
