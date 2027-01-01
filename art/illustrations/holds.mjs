// v2 kit extensions for the infant frames. Backwards compatible: nothing in the
// existing poses changes. Side views of the holds that the first kit could not
// draw: jaw hold (thumb and fingers either side of the jaw), heel of hand strike
// seen from the side, encircling hold seen from the side and from above.
import {
  xf,
  roundPoly,
  ribbon,
  smoothPoly,
  ellipse,
  add,
  sub,
  mul,
  norm,
  angOf,
  mix,
  dir,
} from './geom.mjs';
import { solid, thin, blob } from './draw.mjs';
import { thumbsEncircle } from './hand.mjs';

// Ribbon through local points with a start and end radius (local units).
const limb = (T, pts, r0, r1, Sc, mid = 1.05) => {
  const samples = roundPoly(pts.map(T), 0.05 * Sc, Math.max(1, 0.05 * Sc));
  const rb = ribbon(samples, [
    [0, r0 * Sc],
    [0.5, ((r0 + r1) / 2) * mid * Sc],
    [1, r1 * Sc],
  ]);
  return { poly: rb.poly, rb };
};

// Jaw hold seen from the baby's side. Local frame = the baby head frame
// (origin head centre, 1 unit = head height, face toward +x, chin at +y).
// The palm cups under the chin, the thumb lies along the near jaw and the
// index finger reaches the chin point on the far side. The throat stays free.
export function jawHold(k, { T, skin, head = 1 }) {
  const Sc = k.S * head;
  const ow = k.ow;
  // the head is drawn with its crown toward the forearm hand: local +x (the
  // face) points down, local +y (the chin) points back toward the rescuer.
  const palm = {
    poly: smoothPoly(
      [
        [0.52, 0.04],
        [0.7, -0.04],
        [0.9, 0.06],
        [0.96, 0.3],
        [0.96, 0.8],
        [0.86, 1.22],
        [0.56, 1.22],
        [0.5, 0.9],
        [0.48, 0.4],
      ].map(T),
      2,
    ),
  };
  solid(k, [palm], skin.base, { shade: 0.9 });
  // near thumb over the cheek, pad on the jaw bone
  const th = limb(
    T,
    [
      [0.78, 0.62],
      [0.62, 0.42],
      [0.44, 0.32],
      [0.3, 0.28],
    ],
    0.085,
    0.065,
    Sc,
  );
  solid(k, [th], skin.base, { shade: 0.9 });
  const n = th.rb.c.length - 1;
  blob(
    k,
    ellipse(
      sub(th.rb.c[n], mul(th.rb.tg[n], th.rb.rl[n] * 0.7)),
      th.rb.rl[n] * 0.7,
      th.rb.rl[n] * 0.55,
      14,
      angOf([0, 0], th.rb.tg[n]),
    ),
    mix(skin.base, '#ffffff', 0.5),
  );
}

export const _unused = {
  xf,
  ellipse,
  add,
  sub,
  mul,
  norm,
  angOf,
  mix,
  dir,
  blob,
};

// Heel of hand seen from the side (thumb side toward the viewer), wrist
// cocked so the palm base is the lowest point. Local frame as hand.mjs: wrist at
// the origin, fingers +x, palm side +y (flipY mirrors). The contact point is the
// bottom of the heel pad, about (0.1, 0.19).
export const HEEL_CONTACT = [0.1, 0.19];
export function heelSide(
  k,
  { x, y, angle = 0, size = 1, flipY = false, skin, join = [] },
) {
  const Sc = k.S * size;
  const fy = flipY ? -1 : 1;
  const T0 = xf({ x, y, angle, scale: Sc });
  const T = (p) => T0([p[0], p[1] * fy]);
  const ow = k.ow;
  const palm = {
    poly: smoothPoly(
      [
        [-0.05, -0.08],
        [0.1, -0.11],
        [0.3, -0.12],
        [0.43, -0.09],
        [0.46, 0.0],
        [0.44, 0.09],
        [0.34, 0.14],
        [0.22, 0.17],
        [0.1, 0.205],
        [-0.02, 0.19],
        [-0.07, 0.08],
      ].map(T),
      2,
    ),
  };
  const fing = (joints, r0, r1) => {
    const samples = roundPoly(joints.map(T), 0.03 * Sc, Math.max(1, 0.05 * Sc));
    const rb = ribbon(samples, [
      [0, r0 * Sc],
      [0.5, ((r0 + r1) / 2) * Sc],
      [1, r1 * Sc],
    ]);
    return { poly: rb.poly, rb };
  };
  // three fingers behind the index finger, seen as slivers of fingertip
  const back = [-0.075, -0.05, -0.02].map((dy, i) =>
    fing(
      [
        [0.4, dy],
        [0.58 - i * 0.03, dy - 0.01],
        [0.7 - i * 0.05, dy + 0.02],
      ],
      0.05,
      0.04,
    ),
  );
  const idx = fing(
    [
      [0.4, 0.0],
      [0.62, -0.015],
      [0.8, 0.03],
    ],
    0.056,
    0.044,
  );
  const thumb = fing(
    [
      [0.08, 0.13],
      [0.26, 0.17],
      [0.46, 0.15],
    ],
    0.06,
    0.05,
  );
  solid(k, [...join, ...back], mix(skin.base, '#2a1a3d', 0.1), { shade: 0.9 });
  solid(k, [...join, palm, idx], skin.base, { shade: 0.9 });
  solid(k, [thumb], skin.base, { shade: 0.9 });
  const line = skin.line;
  for (const p of [
    [0.4, -0.06, 0.4, 0.05],
    [0.62, -0.05, 0.62, 0.03],
  ])
    thin(k, [T([p[0], p[1]]), T([p[2], p[3]])], line, ow * 0.4, 0.6);
  // heel pad shine
  blob(
    k,
    ellipse(T([0.06, 0.13]), 0.07 * Sc, 0.035 * Sc, 14, angle),
    '#ffffff',
    0.18,
  );
}

// Top view of an infant chest with two thumbs encircling, used as the inset of
// the chest thrust and CPR frames. Origin (x, y) is the point between the
// thumbs, the baby's head is toward -y. Draws the onesie, the nipple line, the
// lower-half target and the hands (see thumbsEncircle in hand.mjs).
export function topChest(k, { x, y, size = 1, top, trim, skin, theme }) {
  const Sc = k.S * size;
  const T = xf({ x, y, scale: Sc });
  const ow = k.ow;
  const body = smoothPoly(
    [
      [-0.5, -0.55],
      [-0.66, -0.2],
      [-0.7, 0.35],
      [-0.62, 1.0],
      [-0.4, 1.4],
      [0.4, 1.4],
      [0.62, 1.0],
      [0.7, 0.35],
      [0.66, -0.2],
      [0.5, -0.55],
      [0.2, -0.7],
      [-0.2, -0.7],
    ].map(T),
    2,
  );
  // head peeking above the shoulders
  const headP = ellipse(T([0, -1.05]), 0.5 * Sc, 0.42 * Sc, 28);
  solid(k, [{ poly: headP }], skin.base, { shade: 0.8 });
  solid(k, [{ poly: body }], top, { shade: 0.9, sheen: true });
  // neckline
  thin(
    k,
    [T([-0.2, -0.66]), T([-0.1, -0.5]), T([0.1, -0.5]), T([0.2, -0.66])],
    trim,
    ow * 0.9,
  );
  // sternum, nipple line and the target
  thin(
    k,
    [T([0, -0.45]), T([0, 1.0])],
    mix(top, '#000000', 0.25),
    ow * 0.6,
    0.55,
  );
  const lineC = theme.name === 'dark' ? '#ffffff' : '#1f2a44';
  k.ctx.body.push(
    `<path d="M ${T([-0.6, 0.02])[0]} ${T([-0.6, 0.02])[1]} L ${T([0.6, 0.02])[0]} ${T([0.6, 0.02])[1]}" stroke="${lineC}" stroke-width="${ow * 0.9}" stroke-dasharray="${Sc * 0.07} ${Sc * 0.05}" stroke-opacity="0.7" fill="none"/>`,
  );
  return thumbsEncircle(k, { x, y: y + 0.16 * Sc, size, half: 0.58, skin });
}

// Two thumbs lying side by side on a chest, seen from the side. `tip` is the
// thumb tip on the skin, `u` the unit direction the thumbs point in (toward the
// baby's head) and `up` the unit normal away from the chest. The far thumb is
// drawn first, slightly darker and offset, the near thumb on top with its nail.
export function sideThumbs(k, { tip, u, up, skin, size = 1 }) {
  const Sc = k.S * size;
  const thumb = (t, lift, base, tone) => {
    const a = add(add(tip, mul(up, lift)), mul(u, -0.5 * Sc));
    const b = add(tip, mul(up, lift * 0.35));
    const samples = roundPoly(
      [add(a, mul(t, 1)), add(b, mul(t, 1))],
      1,
      Math.max(1, 0.05 * Sc),
    );
    const rb = ribbon(samples, [
      [0, 0.085 * Sc],
      [1, 0.068 * Sc],
    ]);
    solid(k, [{ poly: rb.poly, rb }], base, { shade: 0.9 });
    const n = rb.c.length - 1;
    const c = sub(rb.c[n], mul(rb.tg[n], rb.rl[n] * 0.7));
    blob(
      k,
      ellipse(c, rb.rl[n] * 0.7, rb.rl[n] * 0.55, 14, angOf([0, 0], u)),
      mix(tone, '#ffffff', 0.55),
    );
  };
  const off = add(mul(up, 0.1 * Sc), mul(u, -0.08 * Sc));
  thumb(off, 0.2 * Sc, mix(skin.base, '#2a1a3d', 0.18), skin.base);
  thumb([0, 0], 0.22 * Sc, skin.base, skin.base);
}
