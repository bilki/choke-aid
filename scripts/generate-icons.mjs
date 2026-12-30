// Generates PNG icons in public/icons from scripts/icon.svg. Run: npm run icons
import { mkdir, copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const src = path.join(root, 'scripts', 'icon.svg');
const out = path.join(root, 'public', 'icons');
await mkdir(out, { recursive: true });

const plain = [
  ['icon-192.png', 192],
  ['icon-512.png', 512],
  ['apple-touch-icon.png', 180],
];
for (const [name, size] of plain) {
  await sharp(src, { density: 384 })
    .resize(size, size)
    .png()
    .toFile(path.join(out, name));
}

// Maskable: artwork scaled into the central 60% safe zone on a solid background.
const size = 512;
const inner = Math.round(size * 0.6);
const glyph = await sharp(src, { density: 384 })
  .resize(inner, inner)
  .png()
  .toBuffer();
await sharp({
  create: { width: size, height: size, channels: 4, background: '#b91c1c' },
})
  .composite([{ input: glyph, gravity: 'center' }])
  .png()
  .toFile(path.join(out, 'icon-maskable-512.png'));

await copyFile(src, path.join(out, 'icon.svg'));
