// v2 kit test sheets. Writes kit-hands-*.svg, kit-heads-*.svg, kit-figures-*.svg
// (light and dark). Render with: node art/illustrations/render.mjs kit
import { writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeCtx, makeKit } from './draw.mjs';
import { THEMES, SKIN, CHARS } from './palette.mjs';
import { hand, thumbsEncircle, HAND_POSES } from './hand.mjs';
import { head } from './head.mjs';
import { figure, standHip, DIMS, HEAD_RATIO, mirrorPose } from './figure.mjs';
import { floorShadow } from './draw.mjs';
import { heelSide, jawHold, topChest } from './holds.mjs';
import { xf } from './geom.mjs';

const OUT = dirname(fileURLToPath(import.meta.url));

const svgWrap = (w, h, theme, inner, ctx) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
  ctx.defsSvg() +
  `<rect width="${w}" height="${h}" fill="${theme.bg}"/>` +
  inner +
  `</svg>\n`;

const add2 = (a, b, t, dy) => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t + dy,
];

const label = (theme, x, y, t, size = 14, anchor = 'middle') =>
  `<text x="${x}" y="${y}" font-family="Helvetica, Arial, sans-serif" font-size="${size}" font-weight="600" fill="${theme.text}" text-anchor="${anchor}">${t}</text>`;

export function sheetHands(theme) {
  const ctx = makeCtx(theme, 'h');
  const S = 150;
  const k = makeKit(ctx, S);
  const names = {
    open: 'open palm',
    heel: 'heel of hand',
    fist: 'fist',
    twofinger: 'two-finger pad',
    jaw: 'C-shape (jaw)',
    interlaced: 'interlaced',
    flat: 'flat support',
  };
  let txt = '';
  const cols = 4;
  const cw = 230;
  const ch = 230;
  const tones = [SKIN.light, SKIN.medium, SKIN.deep, SKIN.olive];
  HAND_POSES.forEach((pose, i) => {
    const cx = (i % cols) * cw + 40;
    const cy = Math.floor(i / cols) * ch + 110;
    hand(k, {
      pose,
      x: cx,
      y: cy,
      angle: 0,
      size: 1,
      skin: tones[i % tones.length],
    });
    txt += label(theme, cx + 75, cy + ch - 120, names[pose]);
  });
  // two thumbs encircling
  const i = HAND_POSES.length;
  const cx = (i % cols) * cw + 115;
  const cy = Math.floor(i / cols) * ch + 90;
  thumbsEncircle(k, { x: cx, y: cy, size: 1, skin: SKIN.olive });
  txt += label(theme, cx, cy + 140, 'two thumbs encircling');
  const w = cols * cw;
  const h = 2 * ch + 40;
  return svgWrap(w, h, theme, ctx.flush() + txt, ctx);
}

// Kit extensions added for the infant frames: side heel of hand, jaw hold, top
// view of two thumbs encircling.
export function sheetHolds(theme) {
  const ctx = makeCtx(theme, 'o');
  const k = makeKit(ctx, 150);
  let txt = '';
  heelSide(k, { x: 60, y: 120, angle: 20, size: 1.4, skin: SKIN.medium });
  txt += label(theme, 150, 305, 'heel of hand, side view');
  const kb = makeKit(ctx, 110);
  const hx = 480;
  const hy = 150;
  head(kb, {
    x: hx,
    y: hy,
    angle: 96,
    facing: 1,
    yaw: 40,
    expr: 'worried',
    ch: CHARS.bebe,
    kind: 'infant',
  });
  jawHold(kb, {
    T: xf({ x: hx, y: hy, angle: 96, scale: 110 }),
    skin: SKIN.medium,
  });
  txt += label(theme, 470, 305, 'jaw hold, side view');
  const kt = makeKit(ctx, 120);
  topChest(kt, {
    x: 790,
    y: 150,
    size: 0.8,
    top: CHARS.bebe.top,
    trim: CHARS.bebe.topTrim,
    skin: CHARS.bebe.skin,
    theme,
  });
  txt += label(theme, 790, 305, 'two thumbs encircling, top view');
  return svgWrap(920, 330, theme, ctx.flush() + txt, ctx);
}

export function sheetHeads(theme) {
  const ctx = makeCtx(theme, 'd');
  const S = 120;
  const k = makeKit(ctx, S);
  const cols = [
    ['calm', 0, 1],
    ['smile', 0, 1],
    ['distressed', 0, 1],
    ['worried', 0, 1],
    ['calm', 40, 1],
    ['calm', 90, 1],
    ['distressed', 90, -1],
  ];
  const cw = 150;
  const rh = 170;
  let txt = '';
  Object.values(CHARS).forEach((ch, r) => {
    cols.forEach(([expr, yaw, facing], c) => {
      const cx = c * cw + 80;
      const cy = r * rh + 85;
      head(k, {
        x: cx,
        y: cy,
        yaw,
        facing,
        expr,
        ch,
        kind: ch.kind,
        size: ch.kind === 'adult' ? 0.85 : 0.95,
      });
      if (r === 3)
        txt += label(
          theme,
          cx,
          cy + 90,
          `${expr} ${yaw === 0 ? 'front' : yaw === 40 ? '3/4' : 'side'}${facing < 0 ? ' L' : ''}`,
          12,
        );
    });
  });
  return svgWrap(
    cols.length * cw + 10,
    4 * rh + 40,
    theme,
    ctx.flush() + txt,
    ctx,
  );
}

export function sheetFigures(theme) {
  const ctx = makeCtx(theme, 'f');
  const W = 1040;
  const H = 980;
  const G = 420;
  const base = 36;
  let txt = '';
  const ground =
    `<rect x="0" y="${G}" width="${W}" height="60" fill="${theme.ground}"/>` +
    `<rect x="0" y="900" width="${W}" height="80" fill="${theme.ground}"/>`;
  const put = (ch, x, pose, view, note, S) => {
    const k = makeKit(ctx, S);
    floorShadow(k, x, G + 4, S * (ch.kind === 'infant' ? 2 : 1.6), S * 0.3);
    const p = { hip: standHip(ch, x, G, S), ...pose };
    const J = figure(k, ch, p, { view });
    txt += label(theme, x, G + 42, note, 12);
    return J;
  };
  const sA = base;
  const sC = base * HEAD_RATIO.child;
  const sI = base * HEAD_RATIO.infant;
  const maya = CHARS.maya;
  const tom = CHARS.tom;
  const noa = CHARS.noa;
  const bebe = CHARS.bebe;
  const hy = (ch, S) => standHip(ch, 0, G, S)[1];
  put(
    maya,
    90,
    { facing: 1, head: { expr: 'calm' } },
    'front',
    'adult front',
    sA,
  );
  put(
    maya,
    230,
    {
      facing: 1,
      head: { expr: 'smile', tilt: 6 },
      arms: {
        near: {
          wrist: [230 + 2.3 * sA, hy(maya, sA) - 1.7 * sA],
          bend: 'back',
          hand: { pose: 'open', rel: -15 },
        },
        far: {
          wrist: [230 + 1.4 * sA, hy(maya, sA) - 1.2 * sA],
          bend: 'back',
          hand: { pose: 'flat' },
        },
      },
    },
    'side',
    'adult side, reaching',
    sA,
  );
  {
    const x = 400;
    put(
      tom,
      x,
      {
        facing: -1,
        head: { expr: 'distressed', tilt: -3 },
        arms: {
          near: {
            wrist: (J) => add2(J.neck, J.shoulders.near, 0.4, sA * 0.55),
            bend: (J) => [J.shoulders.near[0] - J.neck[0], 1.2],
            hand: { pose: 'jaw', rel: -60 },
          },
          far: {
            wrist: (J) => add2(J.neck, J.shoulders.far, 0.4, sA * 0.55),
            bend: (J) => [J.shoulders.far[0] - J.neck[0], 1.2],
            hand: { pose: 'jaw', rel: -120, flipY: true },
          },
        },
      },
      'three',
      'adult 3/4, hands to throat',
      sA,
    );
  }
  put(
    noa,
    545,
    {
      facing: 1,
      head: { expr: 'worried' },
      arms: {
        near: {
          wrist: [545 - 1.6 * sC, hy(noa, sC) - 1.7 * sC],
          bend: 'back',
          hand: { pose: 'open', rel: -20 },
        },
        far: {
          wrist: [545 + 1.6 * sC, hy(noa, sC) - 1.7 * sC],
          bend: 'back',
          hand: { pose: 'open', rel: 20, flipY: true },
        },
      },
    },
    'front',
    'child front',
    sC,
  );
  put(
    noa,
    665,
    {
      facing: 1,
      head: { expr: 'smile', tilt: 4 },
      arms: {
        near: {
          wrist: [665 + 1.6 * sC, hy(noa, sC) - 1.4 * sC],
          bend: 'back',
          hand: { pose: 'fist' },
        },
        far: {
          wrist: [665 + 1.2 * sC, hy(noa, sC) - 1.0 * sC],
          bend: 'back',
          hand: { pose: 'flat' },
        },
      },
    },
    'three',
    'child 3/4',
    sC,
  );
  // infant lying on its back
  {
    const S = sI;
    const kk = makeKit(ctx, S);
    const x = 930;
    floorShadow(kk, x - 40, G + 3, S * 3, S * 0.4);
    const hip = [x, G - 0.5 * S];
    figure(
      kk,
      bebe,
      {
        hip,
        spine: 180,
        facing: 1,
        yaw: 90,
        head: { expr: 'calm' },
        arms: {
          near: {
            wrist: (J) => [
              J.shoulders.near[0] + 0.9 * S,
              J.shoulders.near[1] - 0.2 * S,
            ],
            bend: 'front',
            hand: { pose: 'open', rel: -20 },
          },
          far: {
            wrist: (J) => [
              J.shoulders.far[0] + 0.8 * S,
              J.shoulders.far[1] - 0.3 * S,
            ],
            bend: 'front',
            behind: true,
          },
        },
        legs: {
          near: {
            ankle: [x + 0.9 * S, G - 0.45 * S],
            bend: 'front',
            foot: 100,
          },
          far: { ankle: [x + 1.0 * S, G - 0.5 * S], bend: 'front', foot: 100 },
        },
      },
      { view: 'side' },
    );
    txt += label(theme, x - 40, G + 42, 'infant on back', 12);
  }
  // row 2: close-ups of the child and the infant
  {
    const G2 = 900;
    const S = 72;
    const kk = makeKit(ctx, S * HEAD_RATIO.infant);
    const Sb = S * HEAD_RATIO.infant;
    floorShadow(kk, 330, G2 + 4, Sb * 3.6, Sb * 0.4);
    const x = 470;
    const hip = [x, G2 - 0.52 * Sb];
    const ja = figure(
      kk,
      bebe,
      {
        hip,
        spine: 180,
        facing: 1,
        yaw: 90,
        head: { expr: 'calm' },
        arms: {
          near: {
            wrist: (J) => [
              J.shoulders.near[0] + 0.9 * Sb,
              J.shoulders.near[1] - 0.15 * Sb,
            ],
            bend: 'front',
            hand: { pose: 'open', rel: -20 },
          },
          far: {
            wrist: (J) => [
              J.shoulders.far[0] + 0.8 * Sb,
              J.shoulders.far[1] - 0.3 * Sb,
            ],
            bend: 'front',
            behind: true,
          },
        },
        legs: {
          near: {
            ankle: [x + 1.0 * Sb, G2 - 0.5 * Sb],
            bend: 'front',
            foot: 100,
          },
          far: {
            ankle: [x + 1.1 * Sb, G2 - 0.6 * Sb],
            bend: 'front',
            foot: 100,
          },
        },
      },
      { view: 'side' },
    );
    void ja;
    txt += label(theme, 330, G2 + 40, 'infant, close up', 12);
    const Sc = S * HEAD_RATIO.child;
    const k2 = makeKit(ctx, Sc);
    floorShadow(k2, 800, G2 + 4, Sc * 1.6, Sc * 0.3);
    figure(
      k2,
      noa,
      {
        hip: standHip(noa, 800, G2, Sc),
        facing: 1,
        head: { expr: 'smile', tilt: 3 },
        arms: {
          near: {
            wrist: [800 + 1.5 * Sc, standHip(noa, 0, G2, Sc)[1] - 1.5 * Sc],
            bend: 'back',
            hand: { pose: 'twofinger', rel: 0 },
          },
          far: {
            wrist: [800 + 1.4 * Sc, standHip(noa, 0, G2, Sc)[1] - 1.9 * Sc],
            bend: [0, 1],
            hand: { pose: 'heel', rel: -30 },
          },
        },
      },
      { view: 'three' },
    );
    txt += label(theme, 800, G2 + 40, 'child, close up', 12);
  }
  void DIMS;
  return svgWrap(W, H, theme, ground + ctx.flush() + txt, ctx);
}

export async function build() {
  for (const t of Object.values(THEMES)) {
    await writeFile(join(OUT, `kit-hands-${t.name}.svg`), sheetHands(t));
    await writeFile(join(OUT, `kit-heads-${t.name}.svg`), sheetHeads(t));
    await writeFile(join(OUT, `kit-holds-${t.name}.svg`), sheetHolds(t));
    await writeFile(join(OUT, `kit-figures-${t.name}.svg`), sheetFigures(t));
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await build();
void CHARS;
