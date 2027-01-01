# Protocol layout: no scrolling, any font size

> **Content pending clinician review.** Nothing here is verified medical guidance.

Code: `src/styles/protocol.css` (the layout half, after the visual rules), tokens in `src/styles/tokens.css`, checked by `e2e/layout.spec.ts`.

## Rule

A protocol screen is one screen. The document never scrolls on a step or on the start screen, no inner region scrolls, and every button and the call link is fully inside the viewport and not covered. The instruction text stays large, answer and Next buttons stay at least 72 px tall, and the emergency bar (56 px) is always visible.

The route is a column `100dvh` tall. Spacing and type use `rem`, so the OS or browser font scale applies. Buttons keep a `px` minimum so a small scale cannot shrink the tap target.

## Font scale matrix

The root font size is the lever. Screens are measured in `rem` by a CSS container query on `.protocol` (`container: proto / size`). A 640 px tall phone is 40rem at 100%, 30.8rem at 130% and 25rem at 160%, so one query reacts to the screen size and the font scale together. (Media queries in `rem` would not follow `html { font-size }`, container queries do.)

| Tier     | Viewports                                            | Scales                                    | Guarantee                                                                                                               |
| -------- | ---------------------------------------------------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Strict   | 360x640, 390x844, 412x915, 640x360, 844x390, 915x412 | 100% and 130% (the "large OS font" scale) | no document or inner scroll, all controls fully visible and uncovered, nothing clipped                                  |
| Strict   | the three portrait viewports                         | 160%                                      | same                                                                                                                    |
| Degraded | the three landscape viewports                        | 160%                                      | illustration hidden, the player may scroll inside itself, emergency bar and primary buttons visible, text never clipped |
| Degraded | all six                                              | 200%                                      | same, every control reachable by scrolling                                                                              |

## Levers, in the order they apply

1. The illustration region (4:3, contain) shrinks first (`flex: 0 1 30dvh`, `min-height: 0`). It is hidden when it would be under 4.5rem tall, in portrait under 30rem of screen height, and in landscape under 14.5rem.
2. Compact tier (portrait, under 36rem tall): tighter padding, smaller instruction clamp, smaller secondary row (44 px), smaller CPR aid.
3. Smallest tier (portrait, under 28rem): start screen type and gaps shrink further, the "Who needs help?" heading becomes screen reader only.
4. Narrow in rem (under 21rem wide): the emergency bar drops its label and keeps only the call button.
5. Landscape phones (`orientation: landscape` and `max-height: 520px`): two columns. Left: illustration, text and note, then Back and Start over. Right: the rhythm aid and the answer buttons. The start screen puts the phone question left and the start buttons in a 2 by 2 grid right. Under 22rem wide it stacks and scrolls inside itself (degraded tier).

The instruction text uses `clamp()` and never goes below 1.125rem. The layout test fails if it drops under 1.1 times the root size.

## Hands free screens

The loop and CPR screens add a counter row (counter, cycle and time) and two exit buttons, half of the action area each: side by side in portrait, stacked in the right column in landscape, at least 72 px, equal size. The floating mute toggle (44 px) is out of the flow. It sits in the illustration corner, and when the illustration is hidden a 52 by 46 px float at the start of the text keeps it clear of the text. To fit at 160% and in short landscape screens with long Spanish text and wide fonts: at most two short notes per screen (an action's own note, plus the loop caution once per loop on the first action), Back loses its arrow and Back and Start over get tighter padding on narrow (under 21rem) and landscape screens, and screens under 20rem tall in landscape use slightly smaller answers and notes. In landscape the media only takes free height (`flex: 1 1 0`, at most 35dvh), and the text rows grow with their content, so text never runs under Back and Start over.

## Visual layer (redesign)

`protocol.css` starts with the visual rules (buttons, emergency bar, step text) and then holds the layout rules unchanged. Differences that matter for layout: the safe area insets live on `.app-protocol` (left, right, bottom) and on the emergency bar (top, so its red reaches under a status bar); `.player-controls` has `margin-top: auto` so answers sit at the bottom of a portrait screen; a roomy tier (`@container proto (min-height: 44rem) and (orientation: portrait)`) adds padding and gaps on tall phones only (390x844 at 100% is 52rem, a 640px phone at 130% is 31rem and never gets it); the global `box-sizing: border-box` replaces the old content-box defaults.

## Illustration region budget

Portrait: at most 30dvh and the first thing to give up space. Landscape: at most 35dvh of the left column. It is decoration, never the only carrier of information, so it is the first thing to go.

## The test

`e2e/layout.spec.ts` loads each of the nine protocol files, picks the age group on the start screen (phone Yes and then No), and visits every node with a depth first walk using the real answer buttons, exit buttons and Back. On every node it asserts the rules above in one `page.evaluate`: scroll sizes, scroll containers, text that does not fit its own box, controls inside the viewport and topmost at their centre (`elementFromPoint`), button heights, emergency bar and tel link, and the instruction size. It also checks the start screen with a profile and the three groups, in English and Spanish. At the degraded tier it checks reachability by scrolling and that the illustration is hidden at 200%. The shared checks live in `e2e/layoutKit.ts`.

`e2e/loop.spec.ts` runs the same matrix on the `maneuver` and `cpr` nodes with a fake clock (`page.clock`, voice muted): for 90 seconds of choking loop, and for 70 seconds (130 seconds without a phone) of CPR, it checks every distinct screen state (each instruction, each note, the breath phase, the lone rescuer cue). Besides the common rules it checks that the floating mute toggle is at least 44 px, does not overlap any button or link, is not covered and covers no text, and that the exit buttons are equal and at least 72 px tall. Separate tests check that the exit buttons are half of the action area (side by side, or stacked in landscape, within 1 px).

### Wide font

Spanish strings are longer than English ones, and CI runners (ubuntu) have wider fonts than a developer machine. Both specs therefore force `font-family: 'DejaVu Sans', Verdana, sans-serif` (`WIDE_FONT_CSS` in `e2e/layoutKit.ts`) on every run, through an injected stylesheet next to the font scale. DejaVu Sans is one of the widest common fonts and is not installed by CI now that e2e is disabled there (on ubuntu, package `fonts-dejavu-core`). Where it is not installed the fallback applies and the check is weaker. To check that locally, `fc-match "DejaVu Sans"` must print DejaVu Sans, otherwise install the font or point `FONTCONFIG_FILE` at a fontconfig file that lists a directory with it. Set `WIDE_FONT=0` to keep the default font.

## Not covered

Only Chromium runs here. Real device font scaling (Android "font size", iOS Dynamic Type in Safari) sets the root size differently from the test's `html { font-size }` override, and `100dvh` with a collapsing browser toolbar behaves differently in iOS Safari. Check those on a device.
