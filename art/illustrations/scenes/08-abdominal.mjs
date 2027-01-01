// Frame 8: abdominal thrusts. Maya stands behind Tom, arms round his waist,
// thumb side of the fist against the belly above the navel and well below the
// breastbone, other hand over the fist, thrust in and up (J arrow, dashed ghost).
import { figure, standHip } from '../figure.mjs';
import { add, mul, sub } from '../geom.mjs';
import { makeCtx, makeKit, floorShadow } from '../draw.mjs';
import { CHARS } from '../palette.mjs';
import { forceArrow, motionDash, ghost } from '../scene.mjs';
import { hand } from '../hand.mjs';
import { fistInset } from './inset-fist.mjs';

export const G = 506;
const S = 62;

export function build(theme) {
  const ctx = makeCtx(theme, 's');
  const k = makeKit(ctx, S);
  const maya = CHARS.maya;
  const tom = CHARS.tom;
  const layers = [];
  const tx = 560;
  const mx = 428;
  floorShadow(k, tx, G + 4, 90, 12);
  floorShadow(k, mx, G + 4, 100, 12);
  // Tom: standing, bent slightly forward, hand at the throat
  const hipT = standHip(tom, tx, G, S);
  const tomPose = {
    hip: hipT,
    spine: -80,
    facing: 1,
    yaw: 90,
    head: { expr: 'distressed', tilt: 4 },
    legs: {
      near: { ankle: [tx + 0.5 * S, G - 0.3 * S], bend: 'front', foot: 0 },
      far: { ankle: [tx - 0.25 * S, G - 0.3 * S], bend: 'front', foot: 0 },
    },
    arms: {
      near: {
        wrist: (J) => add(J.neck, [0.5 * S, 0.24 * S]),
        bend: [1, 0.35],
        hand: { pose: 'flat', rel: -40 },
      },
      far: {
        wrist: (J) => add(J.neck, [0.42 * S, 0.34 * S]),
        bend: [1, 0.35],
        hand: { pose: 'flat', rel: -40 },
      },
    },
  };
  const JT = figure(k, tom, tomPose, { view: 'side' });
  layers.push(ctx.flush());
  // landmarks on Tom's belly (front contour): navel, fist spot, breastbone tip
  const { su, nF, total } = JT.tor;
  const onBelly = (u, d = 0.36) =>
    add(add(JT.crotch, mul(su, u * total)), mul(nF, d * S));
  const navel = onBelly(0.27);
  const fist = onBelly(0.37, 0.36);
  const tip = onBelly(0.63, 0.3);
  // Maya: stands close behind, arms round his waist
  const hipM = standHip(maya, mx, G, S);
  const mayaPose = (F, top = true) => ({
    hip: hipM,
    spine: -86,
    facing: 1,
    yaw: 90,
    head: { expr: 'calm', tilt: 6 },
    legs: {
      near: { ankle: [mx + 0.55 * S, G - 0.3 * S], bend: 'front', foot: 0 },
      far: { ankle: [mx - 0.7 * S, G - 0.3 * S], bend: 'front', foot: 0 },
    },
    arms: {
      far: {
        wrist: F,
        bend: 'back',
        behind: false,
        hand: { pose: 'fist', rel: -92 },
      },
      near: {
        wrist: add(F, [-30, -2]),
        bend: 'back',
        hand: top ? { pose: 'flat', rel: -60 } : { pose: 'none' },
      },
    },
  });
  figure(k, maya, mayaPose(sub(fist, [10, 0])), { view: 'side' });
  layers.push(ctx.flush());
  // ghost: the fist at the start of the thrust, out and down from the belly
  const start = add(fist, [34, 40]);
  hand(k, {
    pose: 'fist',
    x: start[0] - 10,
    y: start[1],
    angle: -92 + 30,
    size: 1,
    skin: maya.skin,
  });
  const gh = ghost(ctx.flush());
  // J arrow: in, then up
  const arrow = forceArrow(
    [
      add(fist, [78, 58]),
      add(fist, [40, 60]),
      add(fist, [6, 42]),
      add(fist, [-12, 6]),
      add(fist, [-18, -48]),
    ],
    { w: 11, head: 2, theme },
  );
  const custom = fistInset(ctx, theme);
  void motionDash;
  return {
    defs: ctx.defsSvg(),
    main: layers.join(''),
    over: gh + arrow,
    number: 8,
    ring: fist,
    inset: {
      cx: 190,
      cy: 200,
      r: 118,
      custom,
    },
    caption: {
      en: 'Fist above the navel. 5 quick thrusts in and up.',
      es: 'Puño sobre el ombligo. Hasta 5 tirones hacia dentro y arriba.',
    },
    groundY: G - 6,
  };
}
