// Frame 9: CPR, child and adult. Tom lies on the firm floor, arms at his sides.
// Maya kneels beside his chest (far side), arms straight, shoulders directly
// above the stacked hands on the lower half of the breastbone.
import { figure, standHip, DIMS } from '../figure.mjs';
import { add, mul, dir, sub } from '../geom.mjs';
import { makeCtx, makeKit, floorShadow } from '../draw.mjs';
import { CHARS } from '../palette.mjs';
import { forceArrow, ghost } from '../scene.mjs';
import { hand } from '../hand.mjs';
import { depthGauge } from './common.mjs';
import { solveHand } from './hold.mjs';

export const G = 506;
const S = 66;

export function build(theme) {
  const ctx = makeCtx(theme, 's');
  const k = makeKit(ctx, S);
  const tom = CHARS.tom;
  const maya = CHARS.maya;
  const D = DIMS.adult;
  const layers = [];
  const flush = () => layers.push(ctx.flush());
  const hipT = [400, G - 0.4 * S];
  floorShadow(k, 400, G + 3, 320, 12);
  const tomPose = {
    hip: hipT,
    spine: 0,
    facing: -1,
    yaw: 90,
    head: { expr: 'sleepy', tilt: 0 },
    legs: {
      near: {
        ankle: [hipT[0] - (D.thigh + D.shin) * S * 0.99, G - 0.3 * S],
        bend: 'front',
        foot: -78,
      },
      far: {
        ankle: [hipT[0] - (D.thigh + D.shin) * S * 0.96, G - 0.32 * S],
        bend: 'front',
        foot: -82,
      },
    },
    arms: {
      // arms lie along the body at his sides
      near: {
        wrist: (J) => [J.shoulders.near[0] - 2.35 * S, G - 0.1 * S],
        bend: 'back',
        hand: { pose: 'open', rel: 0 },
      },
      far: {
        wrist: (J) => [J.shoulders.far[0] - 2.3 * S, G - 0.45 * S],
        bend: 'back',
        hand: { pose: 'open', rel: 0 },
      },
    },
  };
  // dry run for Tom's landmarks
  const kd = makeKit(makeCtx(theme, 'dry'), S);
  const JT = figure(kd, tom, tomPose, { view: 'side' });
  const { su, nF, total } = JT.tor;
  const chest = add(add(JT.crotch, mul(su, 0.7 * total)), mul(nF, 0.34 * S));
  // Maya: shoulders straight above the hands, arms straight
  const armLen = (D.up + D.fore) * S * 0.975;
  const spineM = -62;
  const sM = dir(spineM);
  const hipFor = (w) =>
    sub([w[0], w[1] - armLen], mul(sM, (D.torso - D.shDrop) * S));
  const base = (hipM, arms) => ({
    hip: hipM,
    spine: spineM,
    facing: 1,
    yaw: 90,
    head: { expr: 'calm', tilt: 24 },
    legs: {
      near: {
        ankle: [hipM[0] - 0.4 * S, G - 0.3 * S],
        bend: 'front',
        foot: 180,
      },
      far: {
        ankle: [hipM[0] - 0.6 * S, G - 0.3 * S],
        bend: 'front',
        foot: 180,
      },
    },
    arms,
  });
  const arm = (w, rel) => ({
    wrist: w,
    bend: 'back',
    hand: { pose: 'interlaced', rel, size: 1.0 },
  });
  const CONTACT = [0.1, 0.1];
  const solve = (hipM) =>
    solveHand(theme, arm, chest, 4, CONTACT, {
      S,
      arm: 'near',
      poseOf: (near) => base(hipM, { near, far: { ...near, behind: false } }),
    });
  let hipM = hipFor(chest);
  let { wrist, rel } = solve(hipM);
  hipM = hipFor(wrist);
  ({ wrist, rel } = solve(hipM));
  // Maya's body first (arms skipped), then Tom on top of her legs, then the arms
  const hidden = { skip: true, wrist, hand: { pose: 'none' } };
  figure(k, maya, base(hipM, { near: hidden, far: hidden }), { view: 'side' });
  flush();
  figure(k, tom, tomPose, { view: 'side' });
  flush();
  const armsPose = base(hipM, {
    near: arm(wrist, rel),
    far: { ...arm(add(wrist, [2, 0]), rel), behind: false },
  });
  figure(k, maya, armsPose, { view: 'side', only: ['far', 'near'] });
  flush();
  // ghost: hands raised a little (start of a push)
  hand(k, {
    pose: 'interlaced',
    x: wrist[0],
    y: wrist[1] - 34,
    angle: 4,
    size: 1.0,
    skin: maya.skin,
  });
  const gh = ghost(ctx.flush());
  const arrow = forceArrow(
    [
      [chest[0] + 40, chest[1] - 128],
      [chest[0] + 40, chest[1] - 34],
    ],
    { w: 14, head: 1.9, theme },
  );
  const gauge = depthGauge(theme, 690, 230, tom.top);
  return {
    defs: ctx.defsSvg(),
    main: layers.join(''),
    over: gh + arrow + gauge,
    number: 9,
    ring: add(chest, [10, -8]),
    inset: {
      cx: 170,
      cy: 170,
      r: 112,
      z: 2.0,
      f: add(chest, [14, -20]),
    },
    caption: {
      en: 'Hands stacked in the centre of the chest, arms straight.',
      es: 'Manos superpuestas en el centro del pecho, brazos rectos.',
    },
    groundY: G - 6,
  };
}

void standHip;
