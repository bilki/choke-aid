// Shared staging of the forearm hold (frames 3 and 4): Maya seated, Bebe face
// down along her forearm, jaw held. `near` decides what the free hand does.
import { figure, DIMS } from '../figure.mjs';
import { add, mul, dir, perp, rad, ik, sub, norm } from '../geom.mjs';
import { jawHold, HEEL_CONTACT } from '../holds.mjs';
import { SKIN } from '../palette.mjs';
import { makeCtx, makeKit } from '../draw.mjs';
import { newScene, chair, mayaPose, MAYA, BEBE, SA } from './common.mjs';
import { babyProne, babyHead } from './baby.mjs';

export const BABY_HIP = [318, 314];

// Point on the baby's back, u along the torso (0 hip, 1 neck), on the skin.
export function backPoint(k, baby, u, depth = 0.5) {
  const D = DIMS.infant;
  const su = dir(baby.spine);
  const nf = perp(su);
  return add(add(baby.hip, mul(su, u * D.torso * k.S)), mul(nf, -depth * k.S));
}

// Wrist and relative hand angle so that a hand held at the absolute angle `abs`
// (degrees, 0 = fingers point right) has its landmark (local hand units, e.g. the
// heel contact or the thumb tip) on `target`. `base` is a function (w, rel) that
// returns the arm spec; `pose` builds the full Maya pose (default seated).
export function solveHand(
  theme,
  armOf,
  target,
  abs,
  contact,
  {
    size = 1,
    flipY = false,
    poseOf = (near) => mayaPose({ near }),
    S = SA,
    arm = 'near',
    view = 'side',
    ch = MAYA,
  } = {},
) {
  const kd = makeKit(makeCtx(theme, 'dry'), S);
  let wrist = target;
  let rel = 0;
  for (let i = 0; i < 8; i++) {
    const J = figure(kd, ch, poseOf(armOf(wrist, rel)), { view });
    const fa = Math.atan2(
      wrist[1] - J[`elbow_${arm}`][1],
      wrist[0] - J[`elbow_${arm}`][0],
    );
    rel = abs - (fa * 180) / Math.PI;
    const a = rad(abs);
    const c = [contact[0] * S * size, contact[1] * (flipY ? -1 : 1) * S * size];
    const off = [
      c[0] * Math.cos(a) - c[1] * Math.sin(a),
      c[0] * Math.sin(a) + c[1] * Math.cos(a),
    ];
    wrist = sub(target, off);
  }
  return { wrist, rel };
}

export const solveHeel = (theme, armOf, target, abs, size = 1) =>
  solveHand(theme, armOf, target, abs, HEEL_CONTACT, { size });

// Stage the hold. `near(h)` returns the free arm spec once the baby is placed.
export function forearmHold(theme, { near, babyTweak = {}, midExtra = null }) {
  const { ctx, kA, kB } = newScene(theme);
  const layers = [];
  const flush = () => layers.push(ctx.flush());
  const baby = babyProne(kB, { hip: BABY_HIP, ...babyTweak });
  const bh = babyHead(kB, baby);
  const wrist = bh.T([0.6, 1.1]);
  const h = { ctx, kA, kB, layers, flush, baby, bh, theme };
  const pose = mayaPose(
    {
      far: { wrist, bend: [-0.3, 1], hand: { pose: 'none' }, skip: true },
      near: near(h),
    },
    {
      mid: () => {
        flush();
        figure(kA, MAYA, pose, { view: 'side', only: ['far'] });
        figure(kB, BEBE, baby, { view: 'side' });
        jawHold(kB, { T: bh.T, skin: SKIN.medium });
        if (midExtra) midExtra(h);
        flush();
      },
    },
  );
  h.pose = pose;
  chair(kA, theme);
  h.run = () => {
    figure(kA, MAYA, pose, { view: 'side' });
    flush();
  };
  // translucent copy of the free arm at the start of a motion
  h.ghost = (spec) => {
    const gp = mayaPose({ near: spec });
    figure(kA, MAYA, gp, { view: 'side', only: ['near'] });
    return `<g opacity="0.4">${ctx.flush()}</g>`;
  };
  return h;
}
void norm;
void ik;
