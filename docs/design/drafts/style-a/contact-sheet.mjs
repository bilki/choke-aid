// Builds contact-sheet.png: all light frames in a 4x2 grid at phone size (240px wide each).
import sharp from 'sharp';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = dirname(fileURLToPath(import.meta.url));
const ids = [
  '01-check',
  '02-call',
  '03-infant-forearm',
  '04-back-blows',
  '05-infant-chest-thrusts',
  '06-abdominal-thrusts',
  '07-cpr',
  '08-back-blows-child',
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
  create: { width: w * 4, height: h * 2, channels: 3, background: '#ffffff' },
})
  .composite(comps)
  .png({ palette: true, quality: 90, effort: 10 })
  .toFile(join(dir, 'contact-sheet.png'));
console.log('contact-sheet.png');
