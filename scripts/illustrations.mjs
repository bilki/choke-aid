// Builds the in-app illustration assets from the v2 figure art sources in
// docs/design/drafts/v2 (hand-authored SVG generators, original artwork).
// Output: src/assets/illustrations/<key>-<light|dark>.webp, text-free, 800x600
// (4:3), without the numbered step badge (the app shows its own step counter).
// Deterministic: same sources and sharp version give the same files.
// Run with `npm run illustrations`.
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const V2 = join(
  dirname(fileURLToPath(import.meta.url)),
  '..',
  'docs/design/drafts/v2',
);
const OUT = join(
  dirname(fileURLToPath(import.meta.url)),
  '..',
  'src/assets/illustrations',
);

const { THEMES } = await import(join(V2, 'palette.mjs'));
const { assemble, badge } = await import(join(V2, 'scene.mjs'));

/** Asset key and v2 scene module. Keys are used by src/illustrations/frames.ts. */
export const SOURCES = [
  ['check', '01-check'],
  ['call', '02-call'],
  ['forearm', '03-forearm'],
  ['back-blows-infant', '04-backblows'],
  ['chest-thrusts-infant', '05-thrusts'],
  ['cpr-infant', '06-cpr'],
  ['back-blows-child', '07-childback'],
  ['abdominal-thrusts', '08-abdominal'],
  ['cpr-adult', '09-cpr-adult'],
  ['lower', '10-lower'],
  ['repeat', '11-repeat'],
];

const WEBP = { quality: 78, effort: 6 };

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
let total = 0;
for (const [key, scene] of SOURCES) {
  const { build } = await import(join(V2, 'scenes', `${scene}.mjs`));
  for (const theme of Object.values(THEMES)) {
    const s = build(theme);
    const svg = assemble(theme, s, { notext: true }).replace(
      badge(theme, s.number),
      '',
    );
    // Only language-neutral digits (the circled 5s of the repeat frame) may remain.
    for (const m of svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g))
      if (!/^\d$/.test(m[1])) throw new Error(`${key}: text left in art`);
    const buf = await sharp(Buffer.from(svg)).webp(WEBP).toBuffer();
    await writeFile(join(OUT, `${key}-${theme.name}.webp`), buf);
    total += buf.length;
  }
}
console.log(
  `${(await readdir(OUT)).length} files, ${(total / 1024).toFixed(1)} KiB`,
);
