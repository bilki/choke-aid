// Style B: pictogram, airline safety card. Faceless capsule figures, navy on a
// pale plate, no outlines, red arrows. Same compositions as style A frames.
//
//   node docs/design/drafts/style-b/build.mjs   (then node docs/design/drafts/render.mjs style-b)
import { writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = dirname(fileURLToPath(import.meta.url));
const LIGHT = {
  plate: '#eef1f7',
  floor: '#dde3ee',
  main: '#1f2a44',
  other: '#6b7a9e',
  hint: '#f3c9a8',
  arrow: '#B00020',
  badge: '#B00020',
  furn: '#9aa6c0',
};
const DARK = {
  plate: '#1c1c1e',
  floor: '#2c2c2e',
  main: '#e6ebf5',
  other: '#7f8fb4',
  hint: '#f3c6a4',
  arrow: '#ff8a9b',
  badge: '#c8102e',
  furn: '#4a5470',
};

const pts = (p) => p.map((q) => q.join(' ')).join(' L');
const limb = (p, w, c, cut = 0) =>
  (cut
    ? `<path d="M${pts(p)}" fill="none" stroke="PLATE" stroke-width="${w + cut}" stroke-linecap="round" stroke-linejoin="round"/>`
    : '') +
  `<path d="M${pts(p)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dot = (x, y, r, c, cut = 0) =>
  (cut ? `<circle cx="${x}" cy="${y}" r="${r + cut / 2}" fill="PLATE"/>` : '') +
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const arrowHead = (x, y, ang, s, c) =>
  `<polygon transform="translate(${x} ${y}) rotate(${ang})" points="0,0 ${-s * 0.9},${-s * 1.5} ${s * 0.9},${-s * 1.5}" fill="${c}" stroke="${c}" stroke-width="6" stroke-linejoin="round"/>`;

const frames = {
  '03-infant-forearm': (k) =>
    // chair
    limb(
      [
        [218, 232],
        [218, 438],
      ],
      18,
      k.furn,
    ) +
    limb(
      [
        [218, 440],
        [500, 440],
      ],
      18,
      k.furn,
    ) +
    limb(
      [
        [236, 450],
        [236, 516],
      ],
      12,
      k.furn,
    ) +
    // caregiver: torso, thigh, shin, head
    limb(
      [
        [318, 250],
        [300, 370],
      ],
      100,
      k.main,
    ) +
    limb(
      [
        [290, 392],
        [500, 398],
        [536, 492],
      ],
      56,
      k.main,
      8,
    ) +
    dot(574, 506, 0, k.main) +
    limb(
      [
        [552, 508],
        [598, 508],
      ],
      26,
      k.main,
    ) +
    limb(
      [
        [336, 196],
        [322, 236],
      ],
      30,
      k.main,
    ) +
    dot(338, 156, 40, k.main) +
    // forearm under baby, then baby
    limb(
      [
        [348, 262],
        [376, 340],
        [500, 372],
      ],
      34,
      k.main,
      8,
    ) +
    limb(
      [
        [392, 282],
        [488, 318],
      ],
      58,
      k.other,
      8,
    ) +
    dot(534, 338, 44, k.hint, 8) +
    dot(488, 380, 17, k.hint, 6),

  '06-abdominal-thrusts': (k) =>
    // child (behind), then caregiver
    limb(
      [
        [470, 402],
        [462, 498],
      ],
      36,
      k.other,
    ) +
    limb(
      [
        [448, 506],
        [506, 506],
      ],
      26,
      k.other,
    ) +
    limb(
      [
        [462, 262],
        [452, 366],
      ],
      76,
      k.other,
    ) +
    dot(480, 214, 32, k.other) +
    limb(
      [
        [336, 392],
        [304, 492],
      ],
      52,
      k.main,
    ) +
    limb(
      [
        [336, 392],
        [364, 494],
      ],
      52,
      k.main,
      8,
    ) +
    limb(
      [
        [276, 506],
        [330, 506],
      ],
      28,
      k.main,
    ) +
    limb(
      [
        [348, 506],
        [402, 506],
      ],
      28,
      k.main,
    ) +
    limb(
      [
        [332, 236],
        [322, 338],
      ],
      100,
      k.main,
    ) +
    dot(354, 168, 40, k.main) +
    limb(
      [
        [352, 244],
        [404, 296],
        [500, 330],
      ],
      32,
      k.main,
      8,
    ) +
    dot(504, 332, 24, k.hint, 6) +
    // arrow, in and up
    `<g stroke-linecap="round" stroke-linejoin="round"><path d="M684 482 C600 490 566 450 560 410" fill="none" stroke="${k.arrow}" stroke-width="14"/>${arrowHead(558, 368, 180, 22, k.arrow)}</g>`,

  '07-cpr': (k) =>
    limb(
      [
        [400, 262],
        [400, 346],
      ],
      130,
      k.main,
    ) +
    limb(
      [
        [400, 214],
        [400, 250],
      ],
      30,
      k.main,
    ) +
    dot(400, 170, 40, k.main) +
    // patient lying
    limb(
      [
        [250, 456],
        [500, 456],
      ],
      84,
      k.other,
      8,
    ) +
    limb(
      [
        [500, 456],
        [636, 456],
      ],
      54,
      k.other,
    ) +
    dot(172, 444, 38, k.other) +
    // straight arms, stacked hands
    limb(
      [
        [340, 262],
        [372, 340],
        [398, 392],
      ],
      36,
      k.main,
      8,
    ) +
    limb(
      [
        [460, 262],
        [428, 340],
        [402, 392],
      ],
      36,
      k.main,
      8,
    ) +
    dot(400, 404, 26, k.hint, 6) +
    // arrow down
    `<g stroke-linecap="round" stroke-linejoin="round"><path d="M570 244 V320" fill="none" stroke="${k.arrow}" stroke-width="14"/>${arrowHead(570, 356, 0, 24, k.arrow)}<path d="M538 392 Q570 372 602 392" fill="none" stroke="${k.arrow}" stroke-width="8"/></g>`,
};

const num = { '03-infant-forearm': 3, '06-abdominal-thrusts': 6, '07-cpr': 7 };

for (const [name, draw] of Object.entries(frames)) {
  for (const [suffix, k] of [
    ['', LIGHT],
    ['-dark', DARK],
  ]) {
    const body = draw(k).replaceAll('PLATE', k.plate);
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">` +
      `<defs><clipPath id="p"><rect x="36" y="36" width="728" height="528" rx="40"/></clipPath></defs>` +
      `<rect x="36" y="36" width="728" height="528" rx="40" fill="${k.plate}"/>` +
      `<g clip-path="url(#p)"><rect x="0" y="518" width="800" height="100" fill="${k.floor}"/></g>` +
      body +
      `<circle cx="88" cy="88" r="32" fill="${k.badge}"/>` +
      `<text x="88" y="101" text-anchor="middle" font-family="Helvetica, Arial, 'DejaVu Sans', sans-serif" font-weight="700" font-size="40" fill="#fff">${num[name]}</text></svg>\n`;
    await writeFile(join(DIR, `${name}${suffix}.svg`), svg);
  }
}
