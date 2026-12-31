# UI redesign

> **Content pending clinician review.** Nothing here is verified medical guidance. Only the look changed: no protocol text, behaviour, routing, storage or audio.

One visual language for iOS and Android, inspired by the [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines) and built from web primitives. There is no per-OS branching, so Android gets the same iOS-style patterns (grouped lists, sheet, large title) on purpose.

## Structure

| File                        | Holds                                                                    |
| --------------------------- | ------------------------------------------------------------------------ |
| `src/styles/tokens.css`     | colours (light, dark), type roles, 4-pt spacing, radii, motion           |
| `src/styles/base.css`       | reset, font stack, safe area on `.app`, focus ring, type, reduced motion |
| `src/styles/components.css` | buttons, navigation bar, cards, grouped lists, form rows, banners, sheet |
| `src/styles/protocol.css`   | player visuals and the unchanged container query layout                  |
| `src/ui/Icon.tsx`           | inline SVG icons (chevrons, phone), replacing text arrows                |

The old `theme.css` and `index.css` are gone. Colours and contrast: [palette.md](palette.md). Protocol layout rules: [layout.md](layout.md).

## What changed

- **Tokens and one palette.** Protocol and Guide share one tint (#B00020, #FF8A9B in dark). Dark mode has real surfaces (#000, #1C1C1E, #2C2C2E) and soft text (#F2F2F7).
- **Type.** `-apple-system, BlinkMacSystemFont, Roboto, system-ui`, roles in rem: Large Title 34px, Title 22px, Headline 17 semibold, Body 17, Callout 16, Subheadline 15, Footnote 13. rem keeps OS text scaling.
- **Buttons.** Primary filled, secondary tinted, tertiary plain text, destructive red text, red fill for the final confirm. Press state on `:active`, focus rings kept. Touch targets are as before (64px, 72px answers, 56px bar).
- **Non-protocol screens.** Navigation bar with the app title and a Back control, large titles, two cards on Home (the emergency path is filled), inset grouped lists in Settings with label left and value or control right, form rows 44px tall with 17px text (no iOS focus zoom), styled install hint, update toast and save warning.
- **Disclaimer sheet.** Bottom anchored with a grabber under 36rem, a centred card above. Follows the tokens in dark mode.
- **Protocol screens.** Solid red bar with a white pill call button and phone icon; the first answer is filled and later answers neutral, so Yes and No differ by weight as well as by label; the phone question is a segmented control whose chosen half is filled with a check mark; Back and Start over are plain text; the mute toggle is a translucent circle (a crossed speaker when muted); on tall phones there is more padding, and answers sit at the bottom of the screen.
- **Platform polish.** `theme-color` per colour scheme (and red while the protocol is open, `src/pwa/themeColor.ts`), manifest theme #B00020 and background #F2F2F7 (the old theme #B91C1C did not match the palette, the icons are regenerated in #B00020), `apple-mobile-web-app-status-bar-style` is `default` (the old `black-translucent` put white status text on a light page), `-webkit-tap-highlight-color`, `touch-action: manipulation`, `overscroll-behavior: none`, `-webkit-text-size-adjust`, 16 launch images in `public/splash` (light and dark, 8 iPhone sizes, 68 KB, not precached).

## Screenshots

390x844, light and dark, from `node scripts/screenshots.mjs <dir>` (after `npm run build`). Before is the previous main branch.

| Screen         | Before                                              | After                                              |
| -------------- | --------------------------------------------------- | -------------------------------------------------- |
| Home           | ![](screenshots/before/home-light.png)              | ![](screenshots/after/home-light.png)              |
| Home (dark)    | ![](screenshots/before/home-dark.png)               | ![](screenshots/after/home-dark.png)               |
| Onboarding     | ![](screenshots/before/onboarding-child-light.png)  | ![](screenshots/after/onboarding-child-light.png)  |
| Settings       | ![](screenshots/before/settings-light.png)          | ![](screenshots/after/settings-light.png)          |
| Disclaimer     | ![](screenshots/before/disclaimer-light.png)        | ![](screenshots/after/disclaimer-dark.png)         |
| Protocol start | ![](screenshots/before/protocol-start-light.png)    | ![](screenshots/after/protocol-start-light.png)    |
| Protocol step  | ![](screenshots/before/protocol-step-light.png)     | ![](screenshots/after/protocol-step-light.png)     |
| Maneuver loop  | ![](screenshots/before/protocol-maneuver-light.png) | ![](screenshots/after/protocol-maneuver-light.png) |
| CPR (dark)     | ![](screenshots/before/protocol-cpr-dark.png)       | ![](screenshots/after/protocol-cpr-dark.png)       |

All 36 files are in `screenshots/before` and `screenshots/after`.

## Not verified

Real device iOS Dynamic Type and Safari toolbars, the standalone status bar on iOS (`default` style, dark mode), launch images on a real iPhone, Android Chrome theme-color behaviour, and the DejaVu wide font check (the font was not installed here, so the layout specs used the fallback).
