// Frame 10: not responding, lower them to the ground. Maya stands bent behind
// Tom, arms under his armpits and hands clasped on his chest, his head resting
// against her shoulder, lowering his limp body toward the floor.
import { figure, DIMS } from '../figure.mjs';
import { add, mul, sub } from '../geom.mjs';
import { makeCtx, makeKit, floorShadow } from '../draw.mjs';
import { CHARS } from '../palette.mjs';
import { forceArrow, motionDash } from '../scene.mjs';

export const G = 506;
const S = 60;

export function build(theme) {
  const ctx = makeCtx(theme, 's');
  const k = makeKit(ctx, S);
  const tom = CHARS.tom;
  const maya = CHARS.maya;
  const D = DIMS.adult;
  const layers = [];
  const flush = () => layers.push(ctx.flush());
  floorShadow(k, 470, G + 4, 250, 12);
  // Tom: half lowered, leaning back, legs forward and limp, arms hanging
  const hipT = [548, G - 0.52 * S];
  const tomPose = {
    hip: hipT,
    spine: -118,
    facing: 1,
    yaw: 90,
    head: { expr: 'sleepy', tilt: 2 },
    legs: {
      near: {
        ankle: [hipT[0] + 3.15 * S, G - 0.3 * S],
        bend: 'front',
        foot: -70,
      },
      far: {
        ankle: [hipT[0] + 2.95 * S, G - 0.32 * S],
        bend: 'front',
        foot: -78,
      },
    },
    arms: {
      near: {
        wrist: (J) => add(J.shoulders.near, [0.9 * S, 1.85 * S]),
        bend: 'back',
        hand: { pose: 'open', rel: 20 },
      },
      far: {
        wrist: (J) => add(J.shoulders.far, [0.8 * S, 1.9 * S]),
        bend: 'back',
        hand: { pose: 'open', rel: 20 },
      },
    },
  };
  const kd = makeKit(makeCtx(theme, 'dry'), S);
  const JT = figure(kd, tom, tomPose, { view: 'side' });
  const { su, nF, total } = JT.tor;
  const chest = add(add(JT.crotch, mul(su, 0.66 * total)), mul(nF, 0.28 * S));
  const head = JT.head;
  // Maya: crouching behind, leaning back a little as a counterweight
  const hipM = [450, G - 1.35 * S];
  const mayaPose = (arms) => ({
    hip: hipM,
    spine: -96,
    facing: 1,
    yaw: 90,
    head: { expr: 'worried', tilt: 2 },
    legs: {
      near: {
        ankle: [hipM[0] + 0.55 * S, G - 0.3 * S],
        bend: 'front',
        foot: 0,
      },
      far: { ankle: [hipM[0] - 0.3 * S, G - 0.3 * S], bend: 'front', foot: 0 },
    },
    arms,
  });
  const hidden = { skip: true, wrist: chest, hand: { pose: 'none' } };
  figure(k, maya, mayaPose({ near: hidden, far: hidden }), { view: 'side' });
  flush();
  figure(k, tom, tomPose, { view: 'side' });
  flush();
  // arms under his armpits, hands clasped on the chest; the far hand cups the head
  const arms = mayaPose({
    near: {
      wrist: chest,
      bend: 'back',
      hand: { pose: 'interlaced', rel: 30 },
    },
    far: {
      wrist: add(chest, [3, 3]),
      bend: 'back',
      behind: false,
      hand: { pose: 'interlaced', rel: 30 },
    },
  });
  figure(k, maya, arms, { view: 'side', only: ['far', 'near'] });
  flush();
  // path of the head from upright to lowered, and a down arrow
  const path = motionDash(
    [
      add(head, [126, -110]),
      add(head, [140, -50]),
      add(head, [108, 0]),
      add(head, [62, 22]),
    ],
    { theme },
  );
  const arrow = forceArrow(
    [
      [head[0] + 24, head[1] - 150],
      [head[0] + 24, head[1] - 56],
    ],
    { w: 14, head: 1.9, theme },
  );
  void sub;
  void D;
  return {
    defs: ctx.defsSvg(),
    main: layers.join(''),
    over: path + arrow,
    number: 10,
    ring: chest,
    inset: {
      cx: 170,
      cy: 170,
      r: 112,
      z: 1.6,
      f: add(chest, [-18, -2]),
    },
    caption: {
      en: 'Not responding? Lay them on their back on a firm, flat surface.',
      es: '¿No responde? Túmbala con cuidado en el suelo, boca arriba.',
    },
    groundY: G - 6,
  };
}
