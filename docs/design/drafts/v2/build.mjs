// Builds every v2 frame: light/dark x captioned/text-free SVGs (+ ES variants).
import { writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { THEMES } from './palette.mjs';
import { assemble } from './scene.mjs';
import sharp from 'sharp';

const OUT = join(dirname(fileURLToPath(import.meta.url)), 'frames');
const only = process.argv[2] ?? '';

export const FRAMES = [
  ['01-check', './scenes/01-check.mjs'],
  ['02-call', './scenes/02-call.mjs'],
  ['03-forearm', './scenes/03-forearm.mjs'],
  ['04-backblows', './scenes/04-backblows.mjs'],
  ['05-thrusts', './scenes/05-thrusts.mjs'],
  ['06-cpr', './scenes/06-cpr.mjs'],
  ['07-childback', './scenes/07-childback.mjs'],
  ['08-abdominal', './scenes/08-abdominal.mjs'],
  ['09-cpr-adult', './scenes/09-cpr-adult.mjs'],
  ['10-lower', './scenes/10-lower.mjs'],
  ['11-repeat', './scenes/11-repeat.mjs'],
];

await mkdir(OUT, { recursive: true });
for (const [name, file] of FRAMES) {
  if (only && !name.includes(only)) continue;
  const { build } = await import(file);
  for (const theme of Object.values(THEMES)) {
    const s = build(theme);
    const sfx = theme.name === 'dark' ? '-dark' : '';
    const main = assemble(theme, s);
    await writeFile(join(OUT, `${name}${sfx}.svg`), main);
    // phone-size crop (340 px wide) of the light captioned variant
    if (theme.name === 'light')
      await sharp(Buffer.from(main), { density: (96 * 340) / 800 })
        .resize(340, 255)
        .png({ palette: true, quality: 90, effort: 10, compressionLevel: 9 })
        .toFile(join(OUT, `${name}-phone.png`));
    await writeFile(
      join(OUT, `${name}${sfx}-notext.svg`),
      assemble(theme, s, { notext: true }),
    );
    if (s.caption.es && /^0[3-5]|^0[789]/.test(name))
      await writeFile(
        join(OUT, `${name}${sfx}-es.svg`),
        assemble(theme, s, { lang: 'es' }),
      );
  }
}
