# Illustration sources

Hand-authored SVG generators for the 11 storyboard frames shown in the Protocol and Guide. All artwork is original to this repository (no stock or third party assets) and covered by the repository license. The frames are placeholders until an illustrator redraws them and a clinician reviews every pose. See [docs/design/illustrations.md](../../docs/design/illustrations.md) for how the app uses them.

## Layout

| Path                                   | What it is                                                                    |
| -------------------------------------- | ----------------------------------------------------------------------------- |
| `scenes/`                              | One module per frame (`01-check` to `11-repeat`) plus shared pieces           |
| `figure.mjs`, `hand.mjs`, `head.mjs`   | Body, hand and head kit                                                       |
| `holds.mjs`, `geom.mjs`, `draw.mjs`    | Holds, geometry helpers, drawing primitives                                   |
| `palette.mjs`, `scene.mjs`             | Light and dark themes, frame assembly (caption, badge, plate)                 |
| `build.mjs`                            | Writes every frame SVG (light, dark, text-free, some Spanish) and phone crops |
| `kit-sheet.mjs`                        | Writes kit test sheets (hands, heads, figures, holds)                         |
| `render.mjs`                           | Converts SVGs to optimised PNGs                                               |
| `contact-sheet.mjs`                    | Builds `contact-sheet.png`, all frames at phone thumbnail size                |
| [ACCURACY-NOTES.md](ACCURACY-NOTES.md) | Source of truth for each frame: protocol nodes, research, regional notes      |

![All eleven frames at 240 px wide, to judge clarity when small.](contact-sheet.png)

## Regenerate

```sh
npm run illustrations                 # app assets: src/assets/illustrations/*.webp (deterministic)
node art/illustrations/build.mjs      # frame SVGs in frames/ (gitignored)
node art/illustrations/kit-sheet.mjs  # kit sheets (gitignored)
node art/illustrations/render.mjs     # SVG to PNG; optional filter, for example: frames
node art/illustrations/contact-sheet.mjs  # needs build.mjs and render.mjs frames first
```

Only the generators, the notes and `contact-sheet.png` are committed. SVG and PNG outputs are ignored. Changing a scene changes the WebP files in `src/assets/illustrations`, so commit both.

## Known limits

- Vector code, not professional illustration. Bodies are stiff tubes, one skin tone pair, a narrow range of clothing and body types.
- Hands under about 25 px tall clog with outline, so hand position is reliable only in the magnifier close-ups. The frame 8 fist reads only in its close-up.
- The baby is the weakest part: large head, hidden forearm in frame 3, schematic jaw hold and two thumb close-ups.
- Ghost hands and arrows in frames 4, 7, 9 and 10 are easy to miss at small size.
- Spanish captions are emitted only for frames 3 to 5 and 7 to 9. Numbers and durations are never drawn.
- No "wrong" variants (crossed-out mistakes) and no child one hand CPR frame. Frame 9 shows an adult.

## To do: illustrator

- Redraw bodies with real anatomy and natural joints, varied ages, skin tones, body types and clothing.
- Redraw every hand: heel of hand in side view, fist, stacked hands, jaw cradle and two thumb encircling, all readable at 340 px.
- Redraw the baby (proportions, face, relaxed limbs) and the forearm under the baby in frame 3.
- Replace ghost devices with clear motion cues. Tune line weights for small sizes and dark mode.
- Decide a house style, then produce the wrong variants and the child CPR variant.

## To do: clinician

- Check every pose against the protocol text: head lower than the body in the infant hold, jaw held without pressing on the throat, back blows between the shoulder blades, thumb position on the lower breastbone for infants, fist above the navel and below the breastbone, hand position and arm lock in CPR.
- Confirm the infant chest thrust technique. The app resolves to two thumbs encircling the chest (ERC style). AHA 2025 prefers the heel of one hand for choking infants ([decisions-us.md](../../docs/research/decisions-us.md)). Also confirm the child one hand versus two hand CPR rule per region.
- Check the lowering technique in frame 10 (head support).
- Check regional wording (UK, ES) and that nothing in the art contradicts it.
