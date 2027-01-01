// v2 figure kit: hand model. Every hand is a palm shape plus a thumb and four
// separate tapered fingers (two-joint bend each), merged into one silhouette
// with thin interior lines. Local frame: wrist at the origin, fingers along +x,
// thumb on +y (flipY mirrors it). Units: head heights of an adult (1 = 1 H).
import {
  xf,
  roundPoly,
  ribbon,
  smoothPoly,
  ellipse,
  dir,
  add,
  mul,
  sub,
  norm,
  angOf,
  mix,
} from './geom.mjs';
import { solid, thin, blob } from './draw.mjs';
import { SKIN } from './palette.mjs';
import { heelSide } from './holds.mjs';

export const HAND_POSES = [
  'open',
  'heel',
  'fist',
  'twofinger',
  'jaw',
  'interlaced',
  'flat',
];

// Forward kinematics for a finger: base point, heading, phalanx lengths, bends.
const fk = (base, a0, lens, curls) => {
  const pts = [base];
  let a = a0;
  let p = base;
  lens.forEach((l, i) => {
    a += curls[i] ?? 0;
    p = add(p, mul(dir(a), l));
    pts.push(p);
  });
  return pts;
};

const FB = {
  idx: [0.42, 0.145],
  mid: [0.445, 0.05],
  rng: [0.43, -0.045],
  pnk: [0.4, -0.14],
};
const FL = Object.fromEntries(
  Object.entries({
    idx: [0.15, 0.1, 0.08],
    mid: [0.17, 0.11, 0.085],
    rng: [0.155, 0.1, 0.08],
    pnk: [0.12, 0.08, 0.07],
  }).map(([n, v]) => [n, v.map((l) => l * 1.25)]),
);
const NAMES = ['idx', 'mid', 'rng', 'pnk'];

export function hand(
  k,
  {
    pose = 'open',
    x = 0,
    y = 0,
    angle = 0,
    size = 1,
    flipY = false,
    skin = SKIN.medium,
    join = [],
  } = {},
) {
  if (pose === 'heelside')
    return heelSide(k, { x, y, angle, size, flipY, skin, join });
  if (pose === 'interlaced')
    return interlaced(k, { x, y, angle, size, flipY, skin, join });
  const Sc = k.S * size;
  const fy = flipY ? -1 : 1;
  const T = xf({ x, y, angle, scale: Sc });
  const W = (p) => T([p[0], p[1] * fy]);
  const ow = k.ow;
  const palm = (pts, it = 2) => {
    const poly = smoothPoly(pts.map(W), it);
    return { poly };
  };
  const fing = (joints, r0, r1, opts) => {
    const samples = roundPoly(joints.map(W), 0.04 * Sc, Math.max(1, 0.05 * Sc));
    const rb = ribbon(
      samples,
      [
        [0, r0 * Sc],
        [0.45, ((r0 + r1) / 2) * 1.04 * Sc],
        [1, r1 * Sc],
      ],
      opts,
    );
    return { poly: rb.poly, rb };
  };
  const spec = (name, a, curls, r = 0.05, base = FB[name]) =>
    fing(fk(base, a, FL[name], curls), r, r * 0.8);
  const fingers = (angles, curls, r = 0.05, bases = FB, lens = 1) =>
    NAMES.map((n, i) =>
      fing(
        fk(
          bases[n],
          angles[i],
          FL[n].map((l) => l * lens),
          curls[i] ?? curls[0],
        ),
        r,
        r * 0.8,
      ),
    );
  const thumb = (base, a, lens, curls, r0 = 0.066, r1 = 0.05) =>
    fing(fk(base, a, lens, curls), r0, r1);

  const line = skin.line;
  const lines = [];
  const crease = (pts, op = 0.7) =>
    lines.push(() => thin(k, pts.map(W), line, ow * 0.45, op));
  const tick = (rb, f, op = 0.65) => {
    const i = Math.round((rb.c.length - 1) * f);
    const r = rb.rl[i] * 0.62;
    lines.push(() =>
      thin(
        k,
        [add(rb.c[i], mul(rb.nr[i], r)), add(rb.c[i], mul(rb.nr[i], -r))],
        line,
        ow * 0.4,
        op,
      ),
    );
  };
  const nail = (rb) => {
    const n = rb.c.length - 1;
    const t = rb.tg[n];
    const r = rb.rl[n];
    const c = sub(rb.c[n], mul(t, r * 0.75));
    lines.push(() => {
      blob(
        k,
        ellipse(c, r * 0.72, r * 0.6, 16, angOf([0, 0], t)),
        mix(skin.base, '#ffffff', 0.5),
      );
      thin(
        k,
        ellipse(c, r * 0.72, r * 0.6, 16, angOf([0, 0], t)).concat([
          ellipse(c, r * 0.72, r * 0.6, 16, angOf([0, 0], t))[0],
        ]),
        line,
        ow * 0.35,
        0.7,
      );
    });
  };
  const outline = (p) => {
    const n = p.rb.c.length;
    const i0 = Math.floor(n * 0.2);
    const pts = p.poly.slice(i0, n + 8 + (n - i0));
    lines.push(() => thin(k, pts, k.theme.ol, ow * 0.7, 0.9));
  };

  const palmOpen = [
    [-0.04, -0.09],
    [0.12, -0.14],
    [0.3, -0.16],
    [0.44, -0.155],
    [0.46, 0.0],
    [0.45, 0.16],
    [0.36, 0.19],
    [0.22, 0.22],
    [0.1, 0.25],
    [-0.01, 0.16],
    [-0.04, 0.05],
  ];
  let behind = [];
  let stack = [];
  let main = [];
  let over = [];

  if (pose === 'open') {
    const fs = fingers([14, 3, -8, -22], [[3, 5, 6]]);
    const th = thumb([0.1, 0.17], 40, [0.17, 0.15, 0.12], [0, -8, -12]);
    main = [...fs, palm(palmOpen), th];
    fs.forEach((f) => {
      outline(f);
      tick(f.rb, 0.4);
      tick(f.rb, 0.72);
    });
    outline(th);
    crease([
      [0.1, 0.02],
      [0.17, 0.07],
      [0.21, 0.15],
      [0.17, 0.22],
    ]);
    crease([
      [0.41, -0.11],
      [0.3, -0.09],
      [0.22, -0.04],
    ]);
    crease(
      [
        [0.4, 0.09],
        [0.3, 0.1],
      ],
      0.45,
    );
  } else if (pose === 'flat') {
    const bases = {
      idx: [0.42, 0.135],
      mid: [0.445, 0.048],
      rng: [0.43, -0.04],
      pnk: [0.4, -0.123],
    };
    const fs = fingers([1, 0, -1, -2], [[2, 3, 3]], 0.046, bases);
    const th = thumb([0.08, 0.17], 18, [0.16, 0.14, 0.11], [0, 4, -2]);
    main = [...fs, palm(palmOpen), th];
    [...fs, th].forEach((f) => {
      outline(f);
      nail(f.rb);
    });
    fs.forEach((f) => tick(f.rb, 0.08, 0.5));
    lines.push(() => {
      // knuckle arcs on the back of the hand
      for (const n of NAMES) {
        const b = W(bases[n]);
        blob(
          k,
          ellipse(b, 0.028 * Sc, 0.02 * Sc, 10),
          mix(skin.base, '#ffffff', 0.25),
          0.7,
        );
      }
    });
  } else if (pose === 'fist') {
    const ys = [0.15, 0.05, -0.05, -0.145];
    const ends = [0.47, 0.49, 0.47, 0.43];
    const bars = ys.map((yy, i) =>
      fing(
        [
          [0.16, yy],
          [ends[i], yy],
        ],
        0.052,
        0.05,
      ),
    );
    const block = palm([
      [-0.04, -0.1],
      [0.08, -0.17],
      [0.24, -0.2],
      [0.27, 0.0],
      [0.25, 0.22],
      [0.1, 0.25],
      [-0.01, 0.17],
      [-0.04, 0.05],
    ]);
    main = [...bars, block];
    bars.forEach((b, i) => {
      outline(b);
      crease(
        [
          [0.3, ys[i] - 0.04],
          [0.3, ys[i] + 0.04],
        ],
        0.55,
      );
      crease(
        [
          [ends[i] - 0.05, ys[i] - 0.03],
          [ends[i] - 0.05, ys[i] + 0.03],
        ],
        0.45,
      );
    });
    const th = thumb(
      [0.12, 0.27],
      -15,
      [0.2, 0.14, 0.13],
      [0, -32, -30],
      0.068,
      0.056,
    );
    over = [th];
    nail(th.rb);
  } else if (pose === 'twofinger') {
    const fs = [
      spec('idx', 4, [3, 5, 5], 0.05, [0.42, 0.105]),
      spec('mid', -2, [3, 5, 5], 0.05, [0.445, 0.01]),
    ];
    const curledR = fing(
      [
        [0.43, -0.07],
        [0.33, -0.09],
        [0.25, -0.05],
      ],
      0.05,
      0.047,
    );
    const curledP = fing(
      [
        [0.4, -0.155],
        [0.31, -0.16],
        [0.245, -0.12],
      ],
      0.046,
      0.044,
    );
    main = [...fs, palm(palmOpen), curledR, curledP];
    fs.forEach((f) => {
      outline(f);
      tick(f.rb, 0.4);
      tick(f.rb, 0.72);
    });
    outline(curledR);
    outline(curledP);
    const th = thumb(
      [0.1, 0.17],
      5,
      [0.2, 0.14, 0.1],
      [0, -22, -30],
      0.066,
      0.052,
    );
    over = [th];
    nail(th.rb);
  } else if (pose === 'jaw') {
    // side view, C shape: thumb above, four fingers fanned below, gap between
    const jb = [
      ['pnk', [0.27, 0.16], 88, 0.046],
      ['rng', [0.29, 0.13], 66, 0.05],
      ['mid', [0.3, 0.09], 44, 0.052],
      ['idx', [0.3, 0.05], 22, 0.054],
    ];
    stack = jb.map((d) =>
      fing(fk(d[1], d[2], FL[d[0]], [0, -10, -24]), d[3], d[3] * 0.85),
    );
    const th = thumb(
      [0.1, -0.1],
      -36,
      [0.22, 0.18, 0.14],
      [0, 16, 30],
      0.06,
      0.047,
    );
    stack.push(th);
    main = [
      palm([
        [-0.05, -0.08],
        [0.08, -0.14],
        [0.24, -0.12],
        [0.32, 0.0],
        [0.3, 0.12],
        [0.14, 0.2],
        [0.0, 0.17],
        [-0.06, 0.05],
      ]),
    ];
    over = [];
    stack.forEach((s) => outline(s));
    nail(th.rb);
  } else if (pose === 'heel') {
    // palm side toward the viewer, fingers lifted and together, heel pad first
    const fs = fingers([5, 1, -3, -8], [[-6, -8, -6]], 0.05, {
      idx: [0.42, 0.13],
      mid: [0.445, 0.045],
      rng: [0.43, -0.04],
      pnk: [0.4, -0.125],
    });
    const th = thumb([0.1, 0.17], 28, [0.2, 0.15, 0.11], [0, -10, -10]);
    main = [...fs, palm(palmOpen), th];
    [...fs, th].forEach(outline);
    fs.forEach((f) => tick(f.rb, 0.5));
    crease(
      [
        [0.02, -0.07],
        [0.15, -0.095],
        [0.26, -0.03],
        [0.27, 0.08],
        [0.2, 0.17],
      ],
      0.8,
    );
    lines.push(() =>
      blob(
        k,
        smoothPoly(
          [
            [-0.01, -0.06],
            [0.13, -0.08],
            [0.22, 0.0],
            [0.2, 0.12],
            [0.08, 0.2],
            [-0.02, 0.12],
          ].map(W),
          3,
        ),
        skin.deep,
        0.5,
      ),
    );
  }

  main = [...join, ...main];
  // paint
  if (behind.length) solid(k, behind, skin.base, { shade: 0.9 });
  const fingerStack = pose === 'jaw' || pose === 'heel';
  if (fingerStack) {
    for (const s of stack.filter((q) => q.rb && q !== over[0]))
      solid(k, [s], skin.base, { shade: 0.9 });
    solid(k, main, skin.base, { shade: 0.9 });
    if (pose === 'jaw')
      solid(k, [stack[stack.length - 1]], skin.base, { shade: 0.9 });
  } else {
    solid(k, main, skin.base, { shade: 0.9 });
  }
  for (const o of over) solid(k, [o], skin.base, { shade: 0.9 });
  lines.forEach((fn) => fn());
  // pad highlight on the heel of the hand
  if (pose === 'heel' || pose === 'open') {
    const c = W(pose === 'heel' ? [0.03, 0.15] : [0.06, 0.14]);
    blob(
      k,
      ellipse(
        c,
        0.06 * Sc,
        0.035 * Sc,
        14,
        angOf([0, 0], sub(W([1, 0]), W([0, 0]))),
      ),
      '#ffffff',
      0.16,
    );
  }
}

function interlaced(k, { x, y, angle, size, flipY, skin, join }) {
  const Sc = k.S * size;
  const under = { ...skin, base: mix(skin.base, '#2a1a3d', 0.16) };
  const a = xf({ x, y, angle: angle + 16, scale: Sc })([0.0, 0.11]);
  hand(k, {
    pose: 'flat',
    x: a[0],
    y: a[1],
    angle: angle + 19,
    size,
    flipY: !flipY,
    skin: under,
  });
  hand(k, { pose: 'flat', x, y, angle, size, flipY, skin, join });
}

// Two thumbs encircling an infant chest, seen from above (dorsal view of both
// hands). Local frame: origin between the thumbs, head of the baby toward -y,
// thumbs side by side pointing at the head, fingers wrapped round the flanks.
// half = half width of the chest in adult head heights.
export function thumbsEncircle(
  k,
  { x, y, angle = 0, size = 1, half = 0.42, skin = SKIN.medium },
) {
  const Sc = k.S * size;
  const T = xf({ x, y, angle, scale: Sc });
  const ow = k.ow;
  for (const sg of [-1, 1]) {
    const W = (p) => T([p[0] * sg, p[1]]);
    const fing = (joints, r0, r1) => {
      const samples = roundPoly(
        joints.map(W),
        0.04 * Sc,
        Math.max(1, 0.05 * Sc),
      );
      const rb = ribbon(samples, [
        [0, r0 * Sc],
        [1, r1 * Sc],
      ]);
      return { poly: rb.poly, rb };
    };
    const e = half + 0.02;
    const ys = [0.2, 0.3, 0.4, 0.5];
    const wrap = ys.map((yy, i) =>
      fing(
        [
          [-e + 0.08, yy],
          [-e - 0.04, yy + 0.01],
          [-e - 0.1, yy + 0.07 + i * 0.01],
        ],
        0.05,
        0.043,
      ),
    );
    const palm = {
      poly: smoothPoly(
        [
          [-0.1, 0.62],
          [-0.09, 0.3],
          [-0.18, 0.15],
          [-e + 0.02, 0.15],
          [-e - 0.02, 0.3],
          [-e, 0.6],
          [-e + 0.1, 0.78],
          [-0.2, 0.78],
        ].map(W),
        2,
      ),
    };
    const th = fing(
      [
        [-0.075, 0.38],
        [-0.072, 0.2],
        [-0.068, 0.02],
        [-0.066, -0.1],
      ],
      0.066,
      0.054,
    );
    solid(k, [...wrap, palm], skin.base, { shade: 0.9 });
    for (const f of wrap) {
      const n = f.rb.c.length;
      thin(
        k,
        f.poly.slice(Math.floor(n * 0.3), n + 8 + (n - Math.floor(n * 0.3))),
        k.theme.ol,
        ow * 0.7,
        0.9,
      );
    }
    solid(k, [th], skin.base, { shade: 0.9 });
    // nail, knuckles
    const n = th.rb.c.length - 1;
    const c = sub(th.rb.c[n], mul(th.rb.tg[n], th.rb.rl[n] * 0.75));
    blob(
      k,
      ellipse(
        c,
        th.rb.rl[n] * 0.72,
        th.rb.rl[n] * 0.6,
        16,
        angOf([0, 0], th.rb.tg[n]),
      ),
      mix(skin.base, '#ffffff', 0.5),
    );
    for (const yy of ys)
      blob(
        k,
        ellipse(W([-e + 0.07, yy]), 0.026 * Sc, 0.02 * Sc, 10),
        mix(skin.base, '#ffffff', 0.25),
        0.7,
      );
  }
  return norm([1, 0]);
}
