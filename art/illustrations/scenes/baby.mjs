// Bebe poses shared by the infant frames.
import { DIMS } from '../figure.mjs';
import { add, mul, dir, xf } from '../geom.mjs';

// Head centre and the head-local transform for a baby pose (mirrors figure()).
export function babyHead(k, pose) {
  const D = DIMS.infant;
  const S = k.S;
  const su = dir(pose.spine);
  const neck = add(pose.hip, mul(su, D.torso * S));
  const a = pose.spine + (pose.head?.tilt ?? 0) * (pose.facing ?? 1);
  const hc = add(neck, mul(dir(a), D.neckTo * S));
  return { hc, T: xf({ x: hc[0], y: hc[1], angle: a + 90, scale: S }) };
}

export function babyProne(k, { hip, spine = 27, tilt = -16, yaw = 40 }) {
  const S = k.S;
  return {
    hip,
    spine,
    facing: 1,
    yaw: 90,
    head: { expr: 'worried', tilt, yaw },
    arms: {
      near: {
        wrist: (J) => [
          J.shoulders.near[0] + 0.12 * S,
          J.shoulders.near[1] + 0.5 * S,
        ],
        bend: 'back',
        hand: { pose: 'open', rel: 70 },
      },
      far: {
        wrist: (J) => [
          J.shoulders.far[0] + 0.1 * S,
          J.shoulders.far[1] + 0.7 * S,
        ],
        bend: 'back',
        behind: true,
        hand: { pose: 'open', rel: 70 },
      },
    },
    legs: {
      near: {
        ankle: [hip[0] - 0.55 * S, hip[1] + 1.05 * S],
        bend: 'back',
        foot: 100,
      },
      far: {
        ankle: [hip[0] - 0.3 * S, hip[1] + 1.1 * S],
        bend: 'back',
        foot: 100,
      },
    },
  };
}

// Bebe lying on the back, head toward +x (or -x with dirX = -1), face up.
export function babySupine(
  k,
  { hip, spine = 20, tilt = 0, expr = 'worried', dirX = 1 },
) {
  const S = k.S;
  const su = dir(spine);
  const nF = dirX > 0 ? [su[1], -su[0]] : [-su[1], su[0]];
  return {
    hip,
    spine,
    facing: dirX > 0 ? -1 : 1,
    yaw: 90,
    head: { expr, tilt, yaw: 90 },
    arms: {
      near: {
        wrist: (J) => [
          J.shoulders.near[0] + 0.42 * S * su[0] + 0.22 * S * nF[0],
          J.shoulders.near[1] + 0.42 * S * su[1] + 0.22 * S * nF[1],
        ],
        bend: 'front',
        hand: { pose: 'open', rel: 0 },
      },
      far: {
        wrist: (J) => [
          J.shoulders.far[0] + 0.38 * S * su[0] + 0.2 * S * nF[0],
          J.shoulders.far[1] + 0.38 * S * su[1] + 0.2 * S * nF[1],
        ],
        bend: 'front',
        behind: true,
        hand: { pose: 'open', rel: 0 },
      },
    },
    legs: {
      near: {
        ankle: [
          hip[0] - su[0] * 1.0 * S + 0.0 * S,
          hip[1] - su[1] * 1.0 * S - 0.2 * S,
        ],
        bend: 'front',
        foot: 90,
      },
      far: {
        ankle: [hip[0] - su[0] * 0.9 * S, hip[1] - su[1] * 0.9 * S - 0.3 * S],
        bend: 'front',
        foot: 90,
      },
    },
  };
}
