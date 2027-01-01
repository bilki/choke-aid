// Shared staging for the infant frames: the same seated Maya and the same Bebe
// in every scene, plus the chair and a few drawing helpers.
import { makeCtx, makeKit, solid, thin, blob, floorShadow } from '../draw.mjs';
import { CHARS } from '../palette.mjs';
import { mix } from '../geom.mjs';

export const MAYA = CHARS.maya;
export const BEBE = CHARS.bebe;
export const K = 1.3; // everything is staged at 80/57 px per head, then scaled by K
export const SA = 80 * K; // Maya: pixels per head height
export const SB = 57 * K; // Bebe
export const HIP = [215, 404];
export const GROUND = 640; // floor is below the frame: the scene is cropped at the knees
// map a point staged for the original 80 px layout into the frame
export const m = (p) => [HIP[0] + (p[0] - 170) * K, HIP[1] + (p[1] - 336) * K];

export function newScene(theme) {
  const ctx = makeCtx(theme, 's');
  return { ctx, kA: makeKit(ctx, SA), kB: makeKit(ctx, SB) };
}

// A plain wooden stool seat and legs, drawn behind Maya.
export function chair(k, theme) {
  const wood = theme.name === 'dark' ? '#b98a5a' : '#c99a64';
  const x0 = HIP[0] - 70 * K;
  const x1 = HIP[0] + 120 * K;
  const y0 = HIP[1] + 24 * K;
  const rect = (x, y, w, h, r = 4) => [
    [x + r, y],
    [x + w - r, y],
    [x + w, y + r],
    [x + w, y + h - r],
    [x + w - r, y + h],
    [x + r, y + h],
    [x, y + h - r],
    [x, y + r],
  ];
  floorShadow(k, (x0 + x1) / 2 + 20, GROUND + 6, 190, 16);
  solid(
    k,
    [{ poly: rect(x0 + 8, y0, 14, GROUND - y0) }],
    mix(wood, '#000', 0.2),
    {
      shade: 0,
      hi: 0,
    },
  );
  solid(
    k,
    [{ poly: rect(x1 - 24, y0, 14, GROUND - y0) }],
    mix(wood, '#000', 0.2),
    {
      shade: 0,
      hi: 0,
    },
  );
  solid(k, [{ poly: rect(x0, y0 - 6, x1 - x0, 22, 8) }], wood, {
    shade: 0,
    hi: 0,
    sheen: true,
  });
  thin(
    k,
    [
      [x0 + 10, y0 + 2],
      [x1 - 10, y0 + 2],
    ],
    '#ffffff',
    1.5,
    0.35,
  );
}

// Seated Maya pose: torso upright, thighs sloping slightly down to the knees,
// facing right. `arms` is merged over a neutral resting pose.
export function mayaPose(arms = {}, extra = {}) {
  return {
    hip: HIP,
    spine: -62,
    facing: 1,
    yaw: 90,
    head: { expr: 'calm', tilt: 10 },
    legs: {
      near: { ankle: [HIP[0] + 168, HIP[1] + 246], bend: 'front', foot: 0 },
      far: { ankle: [HIP[0] + 150, HIP[1] + 246], bend: 'front', foot: 0 },
    },
    arms,
    ...extra,
  };
}

export { solid, thin, blob, makeKit };
