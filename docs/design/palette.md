# Palette and contrast

> **Content pending clinician review.** Nothing here is verified medical guidance.

Defined as CSS variables in `src/styles/theme.css`. WCAG 2.x contrast ratios below were computed with the relative luminance formula for sRGB.

## Protocol mode (body class `mode-protocol`)

| Use                      | Foreground | Background | Ratio |
| ------------------------ | ---------- | ---------- | ----- |
| Body text                | #000000    | #FFFFFF    | 21.00 |
| Emergency bar text       | #FFFFFF    | #B00020    | 7.33  |
| Call button text         | #B00020    | #FFFFFF    | 7.33  |
| Pressed age group button | #FFFFFF    | #000000    | 21.00 |

White text on #B00020 meets 7:1 (WCAG AAA for normal text). Black text on #B00020 would be only 2.87:1, so white is used. Darker alternative if needed: #8E0019 gives 9.70:1 with white.

Minimum touch target is 64px (44px elsewhere), base font size 1.375rem. Decision answers, Next, Start, Repeat and Mute are at least 72px tall (`max(72px, 4.5rem)`). The age group and profile switchers are compact (3rem) because they are not answers.

### Dark theme (`prefers-color-scheme: dark`)

Only the variables change. The emergency bar and call button keep the light theme colours (white on #B00020, 7.33).

| Use                                 | Foreground | Background | Ratio |
| ----------------------------------- | ---------- | ---------- | ----- |
| Body text                           | #FFFFFF    | #000000    | 21.00 |
| Accent (pulse, borders, animations) | #FF8A9B    | #000000    | 9.36  |
| Primary button (inverted)           | #000000    | #FFFFFF    | 21.00 |

In the light theme the accent is #B00020 on white (7.33). Borders and the CPR pulse need 3:1, both pass.

Pressed toggles (age group, Mute, Mute ticks) are drawn inverted and start with a check mark, so the state is not carried by colour alone. The primary action is a filled button, secondary actions are outlined, Restart is a dashed outline.

## Guide mode (body class `mode-guide`)

| Use               | Foreground | Background | Ratio |
| ----------------- | ---------- | ---------- | ----- |
| Body text         | #111111    | #FFF8F1    | 17.94 |
| Text on teal      | #FFFFFF    | #0F766E    | 5.47  |
| Teal text on page | #0F766E    | #FFF8F1    | 5.20  |
| Text on coral     | #111111    | #E4572E    | 5.13  |

Guide dark theme: text #F3ECE5 on #1A1512 is 15.47, teal text #5EEAD4 on #1A1512 is 12.24, white on #0F766E stays 5.47.

Coral (#E4572E) must not carry white text: white on coral is 3.68:1 and fails AA for normal text. Use dark text on coral or use coral for decoration only. Guide mode text pairs meet AA (4.5:1) but not AAA.

The home screen buttons use white on #B00020 (Protocol) and white on #0F766E (Guide), and the body class of the home route follows Guide mode.

## Motion

A `prefers-reduced-motion: reduce` rule disables animations and transitions globally. The CPR pulse circle is not rendered at all with reduced motion: the counter number stays and the tick sound still works.

## Checks

`e2e/a11y.spec.ts` runs axe with the WCAG 2.0 A and AA and 2.1 AA rule sets, including colour contrast, in the light and dark themes. It found no violations on the audited screens, so no colours changed in the audit. The tables above remain the source of the computed ratios.
