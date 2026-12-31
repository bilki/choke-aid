// Generates PNG icons in public/icons and the iOS launch images in
// public/splash from scripts/icon.svg. Run: npm run icons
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
  create: { width: size, height: size, channels: 4, background: '#b00020' },
})
  .composite([{ input: glyph, gravity: 'center' }])
  .png()
  .toFile(path.join(out, 'icon-maskable-512.png'));

await copyFile(src, path.join(out, 'icon.svg'));

// iOS launch images (apple-touch-startup-image), portrait, light and dark.
// iOS picks one by exact device size, so each needs its own media query:
// the matching <link> tags in index.html are printed below. Backgrounds are
// the grouped background of tokens.css, the icon sits in the middle.
const devices = [
  [375, 667, 2],
  [375, 812, 3],
  [390, 844, 3],
  [393, 852, 3],
  [414, 896, 2],
  [414, 896, 3],
  [428, 926, 3],
  [430, 932, 3],
];
const schemes = { light: '#f2f2f7', dark: '#000000' };
const splash = path.join(root, 'public', 'splash');
await mkdir(splash, { recursive: true });
const links = [];
for (const [w, h, ratio] of devices) {
  const pw = w * ratio;
  const ph = h * ratio;
  const logo = Math.round(pw * 0.24);
  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${logo}" height="${logo}"><rect width="${logo}" height="${logo}" rx="${Math.round(logo * 0.225)}"/></svg>`,
  );
  const icon = await sharp(src, { density: 384 })
    .resize(logo, logo)
    .composite([{ input: mask, blend: 'dest-in' }])
    .png()
    .toBuffer();
  for (const [scheme, background] of Object.entries(schemes)) {
    const name = `splash-${pw}x${ph}-${scheme}.png`;
    await sharp({ create: { width: pw, height: ph, channels: 4, background } })
      .composite([{ input: icon, gravity: 'center' }])
      .png({ palette: true, colours: 16, compressionLevel: 9 })
      .toFile(path.join(splash, name));
    links.push(
      `<link rel="apple-touch-startup-image" href="%BASE_URL%splash/${name}" media="(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${ratio}) and (orientation: portrait) and (prefers-color-scheme: ${scheme})" />`,
    );
  }
}
console.log(links.join('\n'));
