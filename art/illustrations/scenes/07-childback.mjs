// Frame 7: child back blows. Maya kneels behind Noa, who leans forward. One
// arm crosses in front of the chest and supports it, the heel of the other hand
// strikes between the shoulder blades (dashed ghost hand at the start of the swing).
import { figure, standHip } from '../figure.mjs';
import { add, mul, sub } from '../geom.mjs';
import { makeCtx, makeKit, floorShadow } from '../draw.mjs';
import { CHARS } from '../palette.mjs';
import { forceArrow, ghost } from '../scene.mjs';
import { solveHand } from './hold.mjs';
import { HEEL_CONTACT } from '../holds.mjs';

export const G = 506;
const SM = 66; // Maya
const SN = SM * 0.8; // Noa, child head ratio

export function build(theme) {
  const ctx = makeCtx(theme, 's');
  const kM = makeKit(ctx, SM);
  const kN = makeKit(ctx, SN);
  const maya = CHARS.maya;
  const noa = CHARS.noa;
  const layers = [];
  const nx = 556;
  const mx = 405;
  floorShadow(kN, nx + 10, G + 4, 110, 12);
  floorShadow(kM, mx + 40, G + 4, 150, 12);
  // Noa stands, bent forward, head down, arms hanging
  const hipN = standHip(noa, nx, G, SN);
  const noaPose = {
    hip: hipN,
    spine: -38,
    facing: 1,
    yaw: 90,
    head: { expr: 'worried', tilt: 32 },
    legs: {
      near: { ankle: [nx + 0.1 * SN, G - 0.3 * SN], bend: 'front', foot: 0 },
      far: { ankle: [nx - 0.25 * SN, G - 0.3 * SN], bend: 'front', foot: 0 },
    },
    arms: {
      near: {
        wrist: [nx + 0.45 * SN, hipN[1] + 1.15 * SN],
        bend: 'back',
        hand: { pose: 'open', rel: 10 },
      },
      far: {
        wrist: [nx + 0.3 * SN, hipN[1] + 1.2 * SN],
        bend: 'back',
        hand: { pose: 'open', rel: 10 },
      },
    },
  };
  const JN = figure(kN, noa, noaPose, { view: 'side' });
  layers.push(ctx.flush());
  // landmarks on Noa: between the shoulder blades (back) and the chest (front)
  const { su, nF, total } = JN.tor;
  const along = (u, d) =>
    add(add(JN.crotch, mul(su, u * total)), mul(nF, d * SN));
  const blades = along(0.72, -0.4);
  const chest = along(0.66, 0.4);
  // Maya kneels: near knee down, far foot forward
  const hipM = [mx, G - 1.72 * SM];
  const mayaBase = (arms) => ({
    hip: hipM,
    spine: -68,
    facing: 1,
    yaw: 90,
    head: { expr: 'calm', tilt: 14 },
    legs: {
      near: {
        ankle: [hipM[0] - 1.35 * SM, G - 0.3 * SM],
        bend: 'front',
        foot: 180,
      },
      far: {
        ankle: [hipM[0] + 0.85 * SM, G - 0.3 * SM],
        bend: 'front',
        foot: 0,
      },
    },
    arms,
  });
  const heel = (wrist, rel) => ({
    wrist,
    bend: [0, -1],
    behind: false,
    hand: { pose: 'heelside', rel, size: 1.05 },
  });
  const ABS = -70;
  const { wrist, rel } = solveHand(theme, heel, blades, ABS, HEEL_CONTACT, {
    S: SM,
    size: 1.05,
    arm: 'far',
    poseOf: (far) =>
      mayaBase({
        far,
        near: { wrist: chest, bend: 'back', hand: { pose: 'flat', rel: 70 } },
      }),
  });
  const pose = mayaBase({
    far: heel(wrist, rel),
    near: {
      wrist: sub(chest, [16, -4]),
      bend: [0.2, 1],
      hand: { pose: 'flat', rel: 38 },
    },
  });
  figure(kM, maya, pose, { view: 'side' });
  layers.push(ctx.flush());
  // ghost: the striking hand at the start of the swing, up and away
  const gp = mayaBase({
    far: {
      ...heel(add(wrist, [50, -70]), rel - 14),
    },
    near: { wrist: chest, bend: 'back', hand: { pose: 'none' } },
  });
  figure(kM, maya, gp, { view: 'side', only: ['far'] });
  const gh = ghost(ctx.flush());
  const [tx, ty] = blades;
  const arrow = forceArrow(
    [
      [tx + 44, ty - 118],
      [tx + 14, ty - 34],
    ],
    { w: 13, head: 1.9, theme },
  );
  return {
    defs: ctx.defsSvg(),
    main: layers.join(''),
    over: gh + arrow,
    number: 7,
    ring: blades,
    inset: {
      cx: 200,
      cy: 190,
      r: 112,
      z: 1.9,
      f: [tx + 10, ty - 22],
      extra: arrow,
    },
    caption: {
      en: 'Lean forward. 5 firm blows between the shoulder blades.',
      es: 'Inclínalo hacia delante. Hasta 5 golpes secos entre los omóplatos.',
    },
    groundY: G - 6,
  };
}
