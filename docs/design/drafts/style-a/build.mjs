// Builds the Style A protocol frames (01..08) as 800x600 SVGs, light and dark plate.
//   node docs/design/drafts/style-a/build.mjs
import { writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAL, makeKit, ik, add, sub, mul, lerp, ang, rad } from './kit.mjs';

const OUT = dirname(fileURLToPath(import.meta.url));

const THEMES = {
  light: { plate: '#eaf0fa', ground: '#d6e0f2', ol: '#1f2a44', suffix: '' },
  dark: { plate: '#2a3556', ground: '#222c49', ol: '#0e1426', suffix: '-dark' },
};

// ------------------------------------------------------------------ figures
function build(theme) {
  const k = makeKit(theme);
  const { limb, shape, hand, headFront, headSide, arm, arrow, frame } = k;
  const OL = theme.ol;

  const polyClosed = (p, fill, rw = 16) => {
    const d = `M${p.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' L')} Z`;
    return (
      `<path d="${d}" fill="${OL}" stroke="${OL}" stroke-width="${rw + 8}" stroke-linejoin="round"/>` +
      `<path d="${d}" fill="${fill}" stroke="${fill}" stroke-width="${rw}" stroke-linejoin="round"/>`
    );
  };
  const shoe = (c, rx, ry, dir = 1) =>
    `<ellipse cx="${c[0]}" cy="${c[1]}" rx="${rx}" ry="${ry}" fill="${PAL.shoe}" stroke="${OL}" stroke-width="4"/>`;

  // Front-facing standing figure. Returns base layers and anchor points.
  function standFront({
    x,
    feet,
    hr,
    top = PAL.blue,
    bottom = PAL.trousers,
    hair = PAL.hair1,
    style = 'short',
    face = {},
  }) {
    const T = feet - 12 * hr;
    const headC = [x, T + hr];
    const shY = T + 2.3 * hr;
    const hipY = T + 6 * hr;
    let svg = '';
    for (const sx of [-1, 1]) {
      svg += limb(
        [
          [x + sx * 0.6 * hr, hipY - 0.4 * hr],
          [x + sx * 0.7 * hr, feet - 0.9 * hr],
        ],
        1.15 * hr,
        bottom,
      );
      svg += shoe([x + sx * 0.95 * hr, feet - 0.5 * hr], 1.1 * hr, 0.5 * hr);
    }
    svg += polyClosed(
      [
        [x - 1.55 * hr, shY + 0.5 * hr],
        [x - 1.2 * hr, shY + 0.1 * hr],
        [x + 1.2 * hr, shY + 0.1 * hr],
        [x + 1.55 * hr, shY + 0.5 * hr],
        [x + 1.3 * hr, hipY],
        [x - 1.3 * hr, hipY],
      ],
      top,
      0.5 * hr,
    );
    svg += limb(
      [
        [x, T + 1.5 * hr],
        [x, T + 2.5 * hr],
      ],
      0.8 * hr,
      PAL.skin,
    );
    svg += headFront(headC, hr, { hair, style, ...face });
    return {
      svg,
      T,
      headC,
      shL: [x - 1.6 * hr, shY + 0.6 * hr],
      shR: [x + 1.6 * hr, shY + 0.6 * hr],
      neck: [x, T + 2.3 * hr],
      hr,
      shY,
      hipY,
      x,
    };
  }
  const armOpts = (hr, sleeve) => ({
    l1: 2.5 * hr,
    l2: 2.1 * hr,
    w: 0.95 * hr,
    sleeve,
  });
  // arm with explicit elbow and wrist (no IK), sleeve to the elbow
  const armXY = (S, E, W, hr, sleeve) =>
    limb([E, W], 0.85 * hr, PAL.skin) + limb([S, E], 0.95 * hr, sleeve);

  // Side-view standing figure facing dir. Returns layers and anchors.
  function standSide({
    x,
    feet,
    hr,
    m = 14,
    lean = 0,
    crouch = 0,
    dir = 1,
    top,
    bottom,
    hair,
    style = 'short',
    face = {},
    headRot = 0,
    stance = 0.7,
  }) {
    const H = m * hr;
    const hipY = feet - 0.47 * H + crouch;
    const hip = [x, hipY];
    const tl = 0.3 * H;
    const t = [Math.sin(rad(lean)) * dir, -Math.cos(rad(lean))];
    const n = [Math.cos(rad(lean)) * dir, Math.sin(rad(lean))];
    const S = add(hip, mul(t, tl));
    const headC = add(add(S, mul(t, 1.75 * hr)), mul(n, 0.45 * hr));
    const legL = (feet - 0.9 * hr - (feet - 0.47 * H)) / 2 + 2;
    let legs = '';
    for (const [fx, col] of [
      [-stance, shade(bottom, -1)],
      [stance, bottom],
    ]) {
      const foot = [x + dir * fx * hr, feet - 0.9 * hr];
      const { E } = ik(add(hip, [0, 0]), foot, legL, legL, -dir);
      legs += limb([hip, E, foot], 1.15 * hr, col);
      legs += shoe(
        [foot[0] + dir * 0.55 * hr, feet - 0.5 * hr],
        1.2 * hr,
        0.5 * hr,
      );
    }
    let body = limb([hip, S], 2.2 * hr, top);
    body += limb(
      [add(S, mul(t, 1.0 * hr)), add(headC, mul(t, -0.4 * hr))],
      0.75 * hr,
      PAL.skin,
    );
    body += headSide(headC, hr, { hair, rot: headRot, dir, ...face });
    return {
      legs,
      body,
      hip,
      S,
      headC,
      t,
      n,
      hr,
      H,
      armS: add(S, mul(t, -0.15 * hr)),
    };
  }
  function shade(c, s) {
    // slightly darker variant for the far leg
    const v = [1, 3, 5].map((i) =>
      Math.max(0, parseInt(c.slice(i, i + 2), 16) + s * 18),
    );
    return `#${v.map((q) => q.toString(16).padStart(2, '0')).join('')}`;
  }

  // ------------------------------------------------------------- 01 check
  function f01() {
    const hr = 34,
      feet = 520;
    const a = standFront({
      x: 270,
      feet,
      hr,
      top: PAL.blue,
      hair: PAL.hair1,
      style: 'bun',
      face: { eyes: 'dot', mouth: 'flat', brows: 'worry' },
    });
    const b = standFront({
      x: 520,
      feet,
      hr,
      top: PAL.yellow,
      hair: PAL.hair3,
      face: { eyes: 'wide', mouth: 'open', brows: 'worry' },
    });
    let s = a.svg + b.svg;
    // choker: both hands at the throat, elbows out and down
    for (const sx of [-1, 1]) {
      const S = sx < 0 ? b.shL : b.shR;
      const E = [b.x + sx * 2.1 * hr, b.T + 5.1 * hr];
      const N = [b.x + sx * 0.25 * hr, b.T + 2.55 * hr];
      const u = sub(N, E),
        L = Math.hypot(u[0], u[1]);
      const W = add(E, mul(u, (L - 1.5 * hr) / L));
      s +=
        armXY(S, E, W, hr, PAL.yellow) +
        hand(W, ang(E, W), 'open', { flip: sx > 0, s: 0.85 });
    }
    // rescuer: left arm open (palm up), right arm reaching to the choker's shoulder
    const g = armXY(
      a.shL,
      [a.x - 2.5 * hr, a.T + 5.2 * hr],
      [a.x - 3.2 * hr, a.T + 7.2 * hr],
      hr,
      PAL.blue,
    );
    s += g + hand([a.x - 3.2 * hr, a.T + 7.2 * hr], 100, 'open', { s: 0.85 });
    const Er = [a.x + 2.6 * hr, a.T + 5.0 * hr];
    const Wr = [b.x - 1.9 * hr, b.T + 3.9 * hr];
    s +=
      armXY(a.shR, Er, Wr, hr, PAL.blue) +
      hand(Wr, ang(Er, Wr) - 10, 'open', { s: 0.85 });
    // crossed-out speech bubble
    s += `<path d="M588 205 L560 232 L620 214 Z" fill="#fff" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/>`;
    s += `<rect x="580" y="118" width="150" height="96" rx="30" fill="#fff" stroke="${OL}" stroke-width="4"/>`;
    s += `<path d="M590 205 L610 211" stroke="#fff" stroke-width="12"/>`;
    s += `<path d="M610 150 H700 M610 178 H672" stroke="#b9c3d9" stroke-width="10" stroke-linecap="round"/>`;
    s += `<path d="M598 130 L712 204" stroke="#fff" stroke-width="20" stroke-linecap="round"/><path d="M598 130 L712 204" stroke="${OL}" stroke-width="10" stroke-linecap="round"/>`;
    return frame(1, s);
  }

  // -------------------------------------------------------------- 02 call
  function f02() {
    const hr = 34,
      feet = 520,
      x = 430;
    const a = standFront({
      x,
      feet,
      hr,
      top: PAL.blue,
      hair: PAL.hair1,
      style: 'bun',
      face: { eyes: 'dot', mouth: 'flat', brows: 'worry' },
    });
    let s = a.svg;
    // far arm points toward the location pin
    const Wp = [x - 4.4 * hr, a.T + 7.0 * hr];
    s +=
      armXY(a.shL, [x - 3.0 * hr, a.T + 5.2 * hr], Wp, hr, PAL.blue) +
      hand(Wp, 125, 'open', { s: 0.85 });
    // phone arm: elbow down, forearm up beside the head
    const E = [x + 2.5 * hr, a.T + 5.2 * hr];
    const W = [x + 2.0 * hr, a.T + 3.4 * hr];
    const ph = [x + 1.85 * hr, a.T + 1.5 * hr];
    s += `<g transform="translate(${ph[0]} ${ph[1]}) rotate(8)"><rect x="-15" y="-40" width="30" height="80" rx="9" fill="${PAL.shoe}" stroke="${OL}" stroke-width="4"/><rect x="-9" y="-32" width="18" height="56" rx="4" fill="#9fc0ea"/></g>`;
    s +=
      armXY(a.shR, E, W, hr, PAL.blue) +
      hand(add(W, [0, 4]), -92, 'fist', { s: 0.9 });
    for (const [i, r] of [
      [0, 36],
      [1, 58],
      [2, 80],
    ]) {
      const c = [ph[0] + 16, ph[1] - 4];
      const p1 = [c[0] + r * Math.cos(rad(-48)), c[1] + r * Math.sin(rad(-48))];
      const p2 = [c[0] + r * Math.cos(rad(48)), c[1] + r * Math.sin(rad(48))];
      const d = `M${p1[0].toFixed(1)} ${p1[1].toFixed(1)} A${r} ${r} 0 0 1 ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
      s += `<path d="${d}" fill="none" stroke="${OL}" stroke-width="15" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${PAL.blue}" stroke-width="7" stroke-linecap="round"/>`;
    }
    s += `<ellipse cx="182" cy="472" rx="46" ry="11" fill="${OL}" opacity="0.2"/>`;
    s += `<g transform="translate(182 468)"><path d="M0 0 C-44 -50 -52 -74 -52 -92 A52 52 0 1 1 52 -92 C52 -74 44 -50 0 0 Z" fill="${PAL.yellow}" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/><circle cx="0" cy="-92" r="19" fill="#fff" stroke="${OL}" stroke-width="5"/></g>`;
    return frame(2, s);
  }

  // --------------------------------------------- shared seated adult + baby
  const seat = { hip: [262, 392], sh: [286, 252], head: [308, 172], hr: 38 };
  const line2 = (a, b) =>
    `<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="${OL}" stroke-width="12" stroke-linecap="round"/><path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="#8d9bb8" stroke-width="5" stroke-linecap="round"/>`;
  function sitAdult() {
    let s = '';
    s +=
      shape('M190 250 h26 v196 h-26 Z', '#8d9bb8') +
      shape('M200 430 h280 v22 h-280 Z', '#9aa8c4');
    s += line2([216, 452], [216, 516]) + line2([462, 452], [462, 516]);
    s += limb([seat.hip, seat.sh], 84, PAL.blue);
    s += limb([seat.hip, [468, 404], [478, 494]], 56, PAL.trousers);
    s += shoe([508, 508], 38, 15);
    s += limb(
      [
        [seat.sh[0] + 4, seat.sh[1] - 18],
        [seat.head[0] - 4, seat.head[1] + 24],
      ],
      30,
      PAL.skin,
    );
    s += headSide(seat.head, seat.hr, {
      hair: PAL.hair1,
      mouth: 'flat',
      brows: 'worry',
    });
    return s;
  }
  const sh0 = [292, 262];
  const E0 = [350, 344];
  const dA = [Math.cos(rad(22)), Math.sin(rad(22))];
  const up = [Math.sin(rad(22)), -Math.cos(rad(22))];
  const P = (s, o) => add(add(E0, mul(dA, s)), mul(up, o));
  const wrist0 = P(90, 0);
  const forearm = () => limb([E0, wrist0], 32, PAL.skin);
  const sleeveUp = () => limb([sh0, E0], 36, PAL.blue);

  function babyBody() {
    const hip = P(0, 44);
    const foot = (p) =>
      `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="11" fill="${PAL.skin}" stroke="${OL}" stroke-width="4"/>`;
    const f1 = P(-62, 40),
      f2 = P(-52, 62);
    let s = limb([hip, P(-28, 52), f1], 22, PAL.skin) + foot(f1);
    s += limb([P(-6, 42), P(86, 42)], 58, PAL.cream);
    s += limb([hip, P(-24, 66), f2], 24, PAL.skin) + foot(f2);
    s += limb([P(-6, 44), P(-16, 52)], 30, PAL.cream);
    return s;
  }
  const babyHead = (faceUp) =>
    headSide(P(126, 46), 38, {
      bald: true,
      rot: faceUp ? -70 : 40,
      eyes: faceUp ? 'wide' : 'dot',
      brows: 'worry',
      mouth: 'open',
    });
  const babyArmDown = () => {
    const sh = P(56, 40);
    const e = add(sh, [-4, 34]);
    return (
      limb([sh, e], 18, PAL.skin) +
      `<circle cx="${e[0].toFixed(1)}" cy="${(e[1] + 6).toFixed(1)}" r="10" fill="${PAL.skin}" stroke="${OL}" stroke-width="4"/>`
    );
  };
  function babyLegsUp() {
    const hip = P(2, 44);
    const foot = (p) =>
      `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="11" fill="${PAL.skin}" stroke="${OL}" stroke-width="4"/>`;
    const f1 = add(hip, [-6, -66]),
      f2 = add(hip, [22, -60]);
    return (
      limb([hip, add(hip, [-16, -36]), f1], 22, PAL.skin) +
      foot(f1) +
      limb([add(hip, [8, 0]), add(hip, [6, -34]), f2], 22, PAL.skin) +
      foot(f2)
    );
  }
  const babyArmUp = () => {
    const sh = P(70, 70);
    const e = add(sh, [14, -40]);
    return (
      limb([sh, e], 18, PAL.skin) +
      `<circle cx="${e[0].toFixed(1)}" cy="${(e[1] - 4).toFixed(1)}" r="10" fill="${PAL.skin}" stroke="${OL}" stroke-width="4"/>`
    );
  };
  // jaw cradle: adult hand under the baby's head, thumb along the cheek
  const cradle = () => hand(add(wrist0, mul(up, 6)), 22, 'cup', { flip: true });
  const wrap = (body) =>
    `<g transform="translate(-6 -48) scale(1.1)">${body}</g>`;

  function f03() {
    let s = sitAdult() + forearm() + babyBody() + babyHead(false) + cradle();
    s += limb([P(116, -4), P(136, 22)], 13, PAL.skin);
    s += sleeveUp();
    return frame(3, wrap(s));
  }

  function f04() {
    let s = sitAdult() + forearm() + babyBody() + babyHead(false) + cradle();
    s += limb([P(116, -4), P(136, 22)], 13, PAL.skin);
    s += sleeveUp();
    const T = P(46, 71);
    const wr = add(T, [10, -36]);
    const r = arm(sh0, wr, {
      l1: 88,
      l2: 80,
      w: 36,
      sleeve: PAL.blue,
      bend: -1,
    });
    s += r.svg + hand(r.W, ang(r.E, r.W) + 38, 'open', { s: 0.95 });
    s += arrow(
      `M${r.W[0] + 22} ${r.W[1] - 130} L${r.W[0] + 22} ${r.W[1] - 52}`,
      [r.W[0] + 22, r.W[1] - 32],
      90,
    );
    for (const [dx, dy] of [
      [30, -6],
      [26, -26],
      [30, 14],
    ])
      s += `<path d="M${T[0] + 30 + dx * 0.5} ${T[1] + dy * 0.5 - 4} l${dx * 0.5} ${dy * 0.5}" stroke="${OL}" stroke-width="4" stroke-linecap="round"/>`;
    return frame(4, wrap(s));
  }

  function f05() {
    let s =
      sitAdult() +
      forearm() +
      cradle() +
      babyBody() +
      babyArmUp() +
      babyHead(true);
    s += sleeveUp();
    const T = P(50, 72);
    const a0 = (Math.atan2(-up[1], -up[0]) * 180) / Math.PI;
    const wr = add(T, mul(up, 64));
    const r = arm(sh0, add(wr, [10, 0]), {
      l1: 86,
      l2: 78,
      w: 36,
      sleeve: PAL.blue,
      bend: -1,
    });
    s += r.svg + hand(wr, a0, 'two', { s: 1.0, flip: true });
    s += arrow(
      `M${T[0] + 82} ${T[1] - 150} L${T[0] + 82} ${T[1] - 70}`,
      [T[0] + 82, T[1] - 50],
      90,
    );
    return frame(5, wrap(s));
  }

  // ---------------------------------------------- 06 abdominal thrusts
  function f06() {
    const feet = 518,
      hr = 30;
    const child = standSide({
      x: 450,
      feet,
      hr,
      m: 11,
      lean: 6,
      dir: 1,
      top: PAL.yellow,
      bottom: PAL.blue,
      hair: PAL.hair2,
      face: { eyes: 'wide', mouth: 'open', brows: 'worry' },
      stance: 0.5,
    });
    const adult = standSide({
      x: 305,
      feet,
      hr: 34,
      m: 12,
      lean: 12,
      crouch: 12,
      dir: 1,
      top: PAL.blue,
      bottom: PAL.trousers,
      hair: PAL.hair1,
      face: { mouth: 'flat', brows: 'worry' },
      stance: 0.8,
    });
    let s = adult.legs + child.legs + adult.body + child.body;
    // child's hand at the throat
    const cs = add(child.armS, [-2, 10]);
    const N = add(child.headC, [0.75 * hr, 1.5 * hr]);
    const E = add(cs, [26, 46]);
    const u = sub(N, E),
      L = Math.hypot(u[0], u[1]);
    const W = add(E, mul(u, (L - 36) / L));
    s +=
      armXY(cs, E, W, hr * 0.8, PAL.yellow).replace(
        /stroke-width="[\d.]+"/g,
        (m) => m,
      ) + hand(W, ang(E, W), 'open', { s: 0.6 });
    // rescuer's arm around the belly: fist above the navel, other hand over it
    const belly = [child.hip[0] + 40, child.hip[1] - 40];
    s += hand(add(belly, [16, 0]), 0, 'fist', { s: 0.95 });
    const ra = arm(adult.armS, add(belly, [-26, 0]), {
      l1: 92,
      l2: 78,
      w: 36,
      sleeve: PAL.blue,
      bend: 1,
    });
    s +=
      ra.svg +
      hand(add(ra.W, [10, 0]), ang(ra.E, ra.W) - 6, 'open', { s: 0.9 });
    s += arrow(
      `M${belly[0] + 190} ${belly[1] + 160} C${belly[0] + 110} ${belly[1] + 160} ${belly[0] + 76} ${belly[1] + 130} ${belly[0] + 72} ${belly[1] + 70}`,
      [belly[0] + 72, belly[1] + 40],
      -90,
    );
    return frame(6, s);
  }

  // ------------------------------------------- 08 back blows (child)
  function f08() {
    const feet = 518,
      hr = 30;
    const child = standSide({
      x: 430,
      feet,
      hr,
      m: 11,
      lean: 40,
      dir: 1,
      top: PAL.yellow,
      bottom: PAL.blue,
      hair: PAL.hair2,
      face: { eyes: 'wide', mouth: 'open', brows: 'worry' },
      headRot: 22,
      stance: 0.5,
    });
    const adult = standSide({
      x: 290,
      feet,
      hr: 34,
      m: 12,
      lean: 14,
      crouch: 26,
      dir: 1,
      top: PAL.blue,
      bottom: PAL.trousers,
      hair: PAL.hair1,
      face: { mouth: 'flat', brows: 'worry' },
      stance: 0.8,
    });
    let s = adult.legs + child.legs + adult.body + child.body;
    const cs = child.armS;
    const ca = arm(add(cs, [4, 12]), add(cs, [20, 104]), {
      l1: 60,
      l2: 50,
      w: 28,
      sleeve: PAL.yellow,
      bend: -1,
    });
    s += ca.svg + hand(ca.W, 90, 'open', { s: 0.6 });
    const T = add(
      add(child.hip, mul(child.t, 0.62 * 0.3 * 11 * hr)),
      mul(child.n, -33),
    );
    const wr = add(T, [-8, -16]);
    const ra = arm(adult.armS, wr, {
      l1: 92,
      l2: 78,
      w: 36,
      sleeve: PAL.blue,
      bend: 1,
    });
    s += ra.svg + hand(ra.W, ang(ra.E, ra.W) + 10, 'open', { s: 0.9 });
    s += arrow(
      `M${T[0] + 14} ${T[1] - 150} L${T[0] + 14} ${T[1] - 82}`,
      [T[0] + 14, T[1] - 62],
      90,
    );
    for (const [dx, dy] of [
      [26, -8],
      [22, -24],
      [28, 10],
    ])
      s += `<path d="M${T[0] + 14 + dx * 0.4} ${T[1] - 20 + dy * 0.4} l${dx * 0.5} ${dy * 0.5}" stroke="${OL}" stroke-width="4" stroke-linecap="round"/>`;
    return frame(8, s);
  }

  // ------------------------------------------------------------- 07 CPR
  function f07() {
    const floorY = 500,
      hr = 34,
      cx = 400;
    let s = '';
    const hands = [cx - 8, 404];
    const l1 = 2.5 * hr,
      l2 = 2.1 * hr;
    const shHalf = 58;
    const shY =
      hands[1] - Math.sqrt((l1 + l2 - 2) ** 2 - (shHalf - 4) ** 2) - 24;
    const headC = [cx, shY - 22 - 1.2 * hr];
    s += polyClosed(
      [
        [cx - 64, shY + 14],
        [cx - 44, shY - 6],
        [cx + 44, shY - 6],
        [cx + 64, shY + 14],
        [cx + 50, 440],
        [cx - 50, 440],
      ],
      PAL.blue,
      28,
    );
    s += limb(
      [
        [cx, shY - 40],
        [cx, shY - 6],
      ],
      28,
      PAL.skin,
    );
    s += headFront(headC, hr, {
      hair: PAL.hair1,
      mouth: 'flat',
      brows: 'worry',
    });
    // casualty lying on the back, head to the left
    s += limb(
      [
        [640, 458],
        [506, 460],
      ],
      50,
      PAL.trousers,
    );
    s += shoe([690, 452], 16, 26);
    s += limb(
      [
        [500, 456],
        [250, 456],
      ],
      86,
      PAL.teal,
    );
    s += limb(
      [
        [232, 448],
        [210, 454],
      ],
      26,
      PAL.skin,
    );
    s += headSide([172, 442], 38, {
      hair: PAL.hair3,
      rot: -88,
      eyes: 'closed',
      mouth: 'flat',
      cheek: false,
    });
    // straight arms down to the stacked hands on the chest centre
    for (const sx of [-1, 1]) {
      const S = [cx + sx * shHalf, shY + 22];
      const W = [hands[0] + sx * 2, hands[1] - 10];
      const r = arm(S, W, { l1, l2, w: 36, sleeve: PAL.blue, bend: -sx * 0.2 });
      s += r.svg;
    }
    s += hand([hands[0] - 14, hands[1] - 2], 0, 'stack', { s: 0.95 });
    s += arrow(`M${cx + 170} 250 L${cx + 170} 322`, [cx + 170, 350], 90);
    s += `<path d="M${cx + 144} 392 q26 -22 52 0" fill="none" stroke="#fff" stroke-width="15" stroke-linecap="round"/><path d="M${cx + 144} 392 q26 -22 52 0" fill="none" stroke="${PAL.red}" stroke-width="7" stroke-linecap="round"/>`;
    return frame(7, s, { floor: floorY });
  }

  return {
    '01-check': f01(),
    '02-call': f02(),
    '03-infant-forearm': f03(),
    '04-back-blows': f04(),
    '05-infant-chest-thrusts': f05(),
    '06-abdominal-thrusts': f06(),
    '07-cpr': f07(),
    '08-back-blows-child': f08(),
  };
}

for (const [name, theme] of Object.entries(THEMES)) {
  const frames = build(theme);
  for (const [id, svg] of Object.entries(frames)) {
    await writeFile(join(OUT, `${id}${theme.suffix}.svg`), svg);
  }
}
console.log('built style-a frames');
