// Builds v2/contact-sheet.png: the 11 light v2 frames in a 4x3 grid at phone size
// (240 px wide each). Needs the frame PNGs (node build.mjs, then node render.mjs frames).
//   node art/illustrations/contact-sheet.mjs
import sharp from 'sharp';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = join(dirname(fileURLToPath(import.meta.url)), 'frames');
const ids = [
  '01-check',
  '02-call',
  '03-forearm',
  '04-backblows',
  '05-thrusts',
  '06-cpr',
  '07-childback',
  '08-abdominal',
  '09-cpr-adult',
  '10-lower',
  '11-repeat',
];
const w = 240,
  h = 180;
const comps = await Promise.all(
  ids.map(async (id, i) => ({
    input: await sharp(join(dir, `${id}.png`))
      .resize(w, h)
      .toBuffer(),
    left: (i % 4) * w,
    top: Math.floor(i / 4) * h,
  })),
);
await sharp({
  create: { width: w * 4, height: h * 3, channels: 3, background: '#ffffff' },
})
  .composite(comps)
  .png({ palette: true, quality: 90, effort: 10 })
  .toFile(join(dirname(dir), 'contact-sheet.png'));
console.log('v2/contact-sheet.png');
