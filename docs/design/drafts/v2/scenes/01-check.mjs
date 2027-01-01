// Frame 1: can they cough, speak or breathe? Tom grips his throat and makes no
// sound, Maya is close and ready but does not touch his back.
import { figure, standHip } from '../figure.mjs';
import { add } from '../geom.mjs';
import { makeCtx, makeKit, floorShadow } from '../draw.mjs';
import { CHARS } from '../palette.mjs';
import { RED } from '../scene.mjs';

const G = 506;
const S = 60;

const at = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

export function build(theme) {
  const ctx = makeCtx(theme, 's');
  const k = makeKit(ctx, S);
  const tom = CHARS.tom;
  const maya = CHARS.maya;
  const layers = [];
  const tx = 540;
  const mx = 250;
  floorShadow(k, tx, G + 4, 90, 12);
  floorShadow(k, mx + 10, G + 4, 100, 12);
  // Tom, front view, both hands crossed at the throat
  const hipT = standHip(tom, tx, G, S);
  const tomPose = {
    hip: hipT,
    spine: -90,
    facing: 1,
    yaw: 0,
    head: { expr: 'distressed' },
    legs: {
      near: { ankle: [tx - 0.3 * S, G - 0.32 * S] },
      far: { ankle: [tx + 0.3 * S, G - 0.32 * S] },
    },
    arms: {
      near: {
        wrist: (J) => add(J.neck, [-0.32 * S, 0.42 * S]),
        bend: [-1, 0.6],
        hand: { pose: 'flat', rel: -28 },
      },
      far: {
        wrist: (J) => add(J.neck, [0.3 * S, 0.44 * S]),
        bend: [1, 0.6],
        hand: { pose: 'flat', rel: 28, flipY: true },
      },
    },
  };
  figure(k, tom, tomPose, { view: 'front' });
  layers.push(ctx.flush());
  // Maya, profile, close, one hand raised near his shoulder, other at her side
  const hipM = standHip(maya, mx, G, S);
  const mayaPose = {
    hip: hipM,
    spine: -88,
    facing: 1,
    yaw: 90,
    head: { expr: 'worried', tilt: 4 },
    legs: {
      near: { ankle: [mx + 0.55 * S, G - 0.32 * S], foot: 0 },
      far: { ankle: [mx - 0.2 * S, G - 0.32 * S], foot: 0 },
    },
    arms: {
      near: {
        wrist: (J) => add(J.shoulders.near, [1.5 * S, 1.0 * S]),
        bend: 'back',
        hand: { pose: 'open', rel: -25 },
      },
      far: {
        wrist: (J) => add(J.shoulders.far, [0.35 * S, 1.6 * S]),
        bend: 'back',
        hand: { pose: 'flat', rel: 30 },
      },
    },
  };
  figure(k, maya, mayaPose, { view: 'side' });
  layers.push(ctx.flush());
  // crossed-out sound symbol beside Tom's mouth
  const sx = tx + 104;
  const sy = 104;
  const ink = theme.name === 'dark' ? '#ffffff' : '#1f2a44';
  const arc = (r, op) => {
    const pts = [];
    for (let a = -45; a <= 45; a += 9)
      pts.push([
        sx + 18 + Math.cos((a * Math.PI) / 180) * r,
        sy + Math.sin((a * Math.PI) / 180) * r,
      ]);
    return `<path d="M${pts.map((p) => p.map((n) => Math.round(n * 10) / 10).join(' ')).join('L')}" fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round" stroke-opacity="${op}"/>`;
  };
  const sound =
    `<g><path d="M ${sx - 22} ${sy - 9} L ${sx - 10} ${sy - 9} L ${sx + 4} ${sy - 22} L ${sx + 4} ${sy + 22} L ${sx - 10} ${sy + 9} L ${sx - 22} ${sy + 9} Z" fill="${ink}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>` +
    arc(16, 1) +
    arc(30, 0.75) +
    `<circle cx="${sx + 2}" cy="${sy}" r="38" fill="none" stroke="#fff" stroke-width="11"/>` +
    `<circle cx="${sx + 2}" cy="${sy}" r="38" fill="none" stroke="${RED}" stroke-width="7"/>` +
    `<path d="M ${sx - 25} ${sy + 25} L ${sx + 29} ${sy - 25}" stroke="#fff" stroke-width="11" stroke-linecap="round"/>` +
    `<path d="M ${sx - 25} ${sy + 25} L ${sx + 29} ${sy - 25}" stroke="${RED}" stroke-width="7" stroke-linecap="round"/></g>`;
  const neck = [tx, hipT[1] - 2.35 * S];
  void at;
  return {
    defs: ctx.defsSvg(),
    main: layers.join('') + sound,
    number: 1,
    ring: [neck[0], neck[1] + 0.3 * S],
    inset: {
      cx: 150,
      cy: 200,
      r: 100,
      z: 1.9,
      f: [neck[0], neck[1] + 0.34 * S],
    },
    caption: {
      en: 'Can they cough, speak or breathe?',
      es: '¿Puede toser, hablar o respirar?',
    },
    groundY: G - 6,
  };
}
