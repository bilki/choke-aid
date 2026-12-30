# Palette and contrast

Defined as CSS variables in `src/styles/theme.css`. WCAG 2.x contrast ratios below were computed with the relative luminance formula for sRGB.

## Protocol mode (body class `mode-protocol`)

| Use                      | Foreground | Background | Ratio |
| ------------------------ | ---------- | ---------- | ----- |
| Body text                | #000000    | #FFFFFF    | 21.00 |
| Emergency bar text       | #FFFFFF    | #B00020    | 7.33  |
| Call button text         | #B00020    | #FFFFFF    | 7.33  |
| Pressed age group button | #FFFFFF    | #000000    | 21.00 |

White text on #B00020 meets 7:1 (WCAG AAA for normal text). Black text on #B00020 would be only 2.87:1, so white is used. Darker alternative if needed: #8E0019 gives 9.70:1 with white.

Minimum touch target is 64px (44px elsewhere), base font size 1.375rem.

## Guide mode (body class `mode-guide`)

| Use               | Foreground | Background | Ratio |
| ----------------- | ---------- | ---------- | ----- |
| Body text         | #111111    | #FFF8F1    | 17.94 |
| Text on teal      | #FFFFFF    | #0F766E    | 5.47  |
| Teal text on page | #0F766E    | #FFF8F1    | 5.20  |
| Text on coral     | #111111    | #E4572E    | 5.13  |

Coral (#E4572E) must not carry white text: white on coral is 3.68:1 and fails AA for normal text. Use dark text on coral or use coral for decoration only. Guide mode text pairs meet AA (4.5:1) but not AAA.

The home screen buttons use white on #B00020 (Protocol) and white on #0F766E (Guide), and the body class of the home route follows Guide mode.

## Motion

A `prefers-reduced-motion: reduce` rule disables animations and transitions globally. There are no animations in Phase 1.
