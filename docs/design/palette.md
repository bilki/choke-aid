# Palette and contrast

> **Content pending clinician review.** Nothing here is verified medical guidance.

All colours are semantic CSS variables in `src/styles/tokens.css`. Components never use raw colours. One palette serves Protocol and Guide (the former Guide teal, coral and cream are gone). WCAG 2.x contrast ratios below were computed with the relative luminance formula for sRGB.

## Tokens

| Token                | Light     | Dark      | Use                                                |
| -------------------- | --------- | --------- | -------------------------------------------------- |
| `--bg`               | `#FFFFFF` | `#000000` | Protocol screens                                   |
| `--bg-grouped`       | `#F2F2F7` | `#000000` | Home, Settings, onboarding, Guide                  |
| `--surface`          | `#FFFFFF` | `#1C1C1E` | Cards and grouped lists                            |
| `--surface-elevated` | `#FFFFFF` | `#2C2C2E` | Sheet (disclaimer)                                 |
| `--separator`        | `#D1D1D6` | `#38383A` | Hairlines                                          |
| `--fill`             | `#E9E9EE` | `#2C2C2E` | Neutral buttons, segmented track                   |
| `--label`            | `#000000` | `#F2F2F7` | Text (softened in dark, 18.82:1 on black)          |
| `--label-secondary`  | `#636366` | `#A1A1A6` | Notes, list headers, values                        |
| `--tint`             | `#B00020` | `#FF8A9B` | Links, tinted text, icons, focus ring, CPR pulse   |
| `--tint-fill`        | `#B00020` | `#C8102E` | Filled buttons (white text)                        |
| `--tint-soft`        | `#F6E0E4` | `#2E191C` | Tinted (secondary) button background, tint at ~12% |
| `--emergency`        | `#B00020` | `#B00020` | Emergency bar, white text, the same in both themes |

The tint is the brand red. It is also the destructive colour, so Delete and the final confirm are told apart by label, position (trailing, after a confirm step) and fill, not by hue.

## Pairs

| Pair                                        | Light | Dark  |
| ------------------------------------------- | ----- | ----- |
| `--label` on `--bg`                         | 21.00 | 18.82 |
| `--label` on `--bg-grouped`                 | 18.82 | 18.82 |
| `--label` on `--surface`                    | 21.00 | 15.25 |
| `--label` on `--surface-elevated`           | 21.00 | 12.49 |
| `--label` on `--fill`                       | 17.35 | 12.49 |
| `--label-secondary` on `--bg`               | 5.99  | 8.16  |
| `--label-secondary` on `--bg-grouped`       | 5.37  | 8.16  |
| `--label-secondary` on `--surface`          | 5.99  | 6.61  |
| `--label-secondary` on `--surface-elevated` | n/a   | 5.42  |
| `--tint` on `--bg`                          | 7.33  | 9.36  |
| `--tint` on `--bg-grouped`                  | 6.56  | 9.36  |
| `--tint` on `--surface`                     | 7.33  | 7.58  |
| `--tint` on `--tint-soft`                   | 5.83  | 7.36  |
| white on `--tint-fill`                      | 7.33  | 5.88  |
| white on `--emergency` (bar)                | 7.33  | 7.33  |
| `--emergency` on white (call pill)          | 7.33  | 7.33  |

Every text pair meets AA (4.5:1). The emergency bar and the call pill meet AAA (7:1) in both themes. Black text on #B00020 would be only 2.87:1, so white is used. A darker red if needed: #8E0019 gives 9.70:1 with white. Pressed toggles are filled and start with a check mark, and a muted voice shows a crossed speaker, so state is never carried by colour alone.

## Guide tokens

The Guide (`src/modes/guide`) adds `--guide-*` tokens in `tokens.css`, each with a dark value. Hero: `--guide-hero-a` and `--guide-hero-b` (gradient), `--guide-on-hero` (white text), `--guide-hero-pill` and `--guide-hero-pill-ink` (call pill, ink on white is 8.5:1 or more). Art: `--guide-plate-a/b` (round plate behind a drawing), `--guide-skin-a/b`, `--guide-cloth-a/b`, `--guide-accent-a/b`, `--guide-outline`, `--guide-screen`, `--guide-mouth`. `--guide-ok` is the green rule and label of the mild card (light #1b6e2e, dark #7fd48f). The drawings are decorative or have a text alternative next to them, and colour is never the only carrier: the two sign cards are named in text by the protocol answers and the severe card has an alert badge. `e2e/guide.spec.ts` runs axe contrast on all bands and countries in both themes.

## Sizing

Minimum touch target is 64px in protocol mode (44px on other screens), body size 1.375rem in protocol mode and 17px elsewhere. Decision answers, Next, the start buttons and the two exit buttons are at least 72px tall, the emergency bar at least 56px. Back and Start over are compact (48px) plain text actions.

## Buttons

Primary is filled (tint), the default is a tinted fill (tint at 12%), plain is text only, destructive is red text, and the final confirm of a destructive action (delete a profile, replace data on import, Start over) is a red fill. In the player the first answer is filled and the other answers are neutral. There are no outlines and no dashed borders.

## Motion

A `prefers-reduced-motion: reduce` rule in `src/styles/base.css` disables animations and transitions globally. The CPR pulse circle is not rendered at all with reduced motion: the counter number stays and the tick sound still works. Press states are a 120ms background or scale change.

## Checks

`e2e/a11y.spec.ts` runs axe with the WCAG 2.0 A and AA and 2.1 AA rule sets, including colour contrast, in the light and dark themes on Home, Settings, the disclaimer sheet and the protocol screens, and the redesign passes it.
