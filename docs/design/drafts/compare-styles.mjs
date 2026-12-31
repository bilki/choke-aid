// Builds compare-styles.png: style A vs style B for frames 03, 06, 07, with the
// current app animation (before screenshot) as a reference beside frame 03.
//   node docs/design/drafts/compare-styles.mjs
import sharp from 'sharp';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = dirname(fileURLToPath(import.meta.url));
const ids = ['03-infant-forearm', '06-abdominal-thrusts', '07-cpr'];
const W = 480,
  H = 360,
  PAD = 24,
  HEAD = 64,
  LEFT = 414;
const width = LEFT + PAD + 2 * W + PAD * 2 + PAD;
const height = HEAD + ids.length * (H + PAD) + PAD;
const label = (t, x, y, size = 26, weight = 700) =>
  `<text x="${x}" y="${y}" font-family="Helvetica, Arial, 'DejaVu Sans', sans-serif" font-size="${size}" font-weight="${weight}" fill="#1f2a44">${t}</text>`;
const x0 = LEFT + PAD;
const svg =
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">` +
  label('Current app (before)', PAD, 42) +
  label('Style A: outlined, colour', x0, 42) +
  label('Style B: pictogram, navy + red', x0 + W + PAD, 42) +
  ids
    .map((id, i) =>
      label(id.slice(0, 2), PAD, HEAD + i * (H + PAD) + 30, 22, 600),
    )
    .join('') +
  `</svg>`;

const comps = [{ input: Buffer.from(svg), left: 0, top: 0 }];
const shot = await sharp(
  join(dir, '../screenshots/before/protocol-maneuver-light.png'),
)
  .extract({ left: 0, top: 57, width: 390, height: 245 })
  .toBuffer();
comps.push({ input: shot, left: PAD, top: HEAD + 40 });
for (const [i, id] of ids.entries()) {
  const top = HEAD + i * (H + PAD);
  for (const [j, style] of ['style-a', 'style-b'].entries()) {
    comps.push({
      input: await sharp(join(dir, style, `${id}.png`))
        .resize(W, H)
        .toBuffer(),
      left: x0 + j * (W + PAD),
      top,
    });
  }
}
await sharp({
  create: { width, height, channels: 3, background: '#ffffff' },
})
  .composite(comps)
  .png({ palette: true, quality: 90, effort: 10 })
  .toFile(join(dir, 'compare-styles.png'));
