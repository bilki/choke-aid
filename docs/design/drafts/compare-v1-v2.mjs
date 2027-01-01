// Builds compare-v1-v2.png: the same three steps in v1 (style A) and v2, at full
// width on the light plate, plus a phone-size crop (240 px wide) of each pair.
//   node docs/design/drafts/compare-v1-v2.mjs
import sharp from 'sharp';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = dirname(fileURLToPath(import.meta.url));
const rows = [
  ['03-infant-forearm', '03-forearm', 'Infant forearm'],
  ['04-back-blows', '04-backblows', 'Infant back blows'],
  ['06-abdominal-thrusts', '08-abdominal', 'Abdominal thrusts'],
  ['07-cpr', '09-cpr-adult', 'CPR'],
];
const W = 480,
  H = 360,
  PW = 240,
  PH = 180,
  PAD = 24,
  HEAD = 64,
  LEFT = 250;
const x1 = LEFT,
  x2 = x1 + W + PAD,
  x3 = x2 + W + PAD;
const width = x3 + PW + PAD;
const height = HEAD + rows.length * (H + PAD);
const label = (t, x, y, size = 26, weight = 700) =>
  `<text x="${x}" y="${y}" font-family="Helvetica, Arial, 'DejaVu Sans', sans-serif" font-size="${size}" font-weight="${weight}" fill="#1f2a44">${t}</text>`;
const svg =
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">` +
  label('v1 (style A)', x1, 42) +
  label('v2 (figure art)', x2, 42) +
  label('Phone size', x3, 42) +
  rows
    .map(([, , t], i) => label(t, PAD, HEAD + i * (H + PAD) + H / 2, 22, 600))
    .join('') +
  `</svg>`;

const comps = [{ input: Buffer.from(svg), left: 0, top: 0 }];
for (const [i, [a, b]] of rows.entries()) {
  const top = HEAD + i * (H + PAD);
  const v1 = join(dir, 'style-a', `${a}.png`);
  const v2 = join(dir, 'v2', 'frames', `${b}.png`);
  comps.push(
    { input: await sharp(v1).resize(W, H).toBuffer(), left: x1, top },
    { input: await sharp(v2).resize(W, H).toBuffer(), left: x2, top },
    { input: await sharp(v1).resize(PW, PH).toBuffer(), left: x3, top },
    {
      input: await sharp(v2).resize(PW, PH).toBuffer(),
      left: x3,
      top: top + PH,
    },
  );
}
await sharp({
  create: { width, height, channels: 3, background: '#ffffff' },
})
  .composite(comps)
  .png({ palette: true, quality: 90, effort: 10 })
  .toFile(join(dir, 'compare-v1-v2.png'));
console.log('compare-v1-v2.png');
