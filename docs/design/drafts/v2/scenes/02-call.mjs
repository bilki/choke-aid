// Frame 2: call emergency services on speaker while the hold continues.
import { forearmHold } from './hold.mjs';
import { xf, rad } from '../geom.mjs';
import { THEMES } from '../palette.mjs';

const path = (pts) =>
  'M' +
  pts.map((p) => p.map((n) => Math.round(n * 10) / 10).join(' ')).join('L') +
  'Z';

// A phone lying on the hand, screen up, seen from the side and slightly above.
export function phone(theme, x, y, angle, s = 1) {
  const T = xf({ x, y, angle, scale: s });
  const ol = theme.name === 'dark' ? '#ffffff' : '#1f2a44';
  const body = [
    [-34, -9],
    [34, -9],
    [38, -5],
    [38, 5],
    [34, 9],
    [-34, 9],
    [-38, 5],
    [-38, -5],
  ].map(T);
  const screen = [
    [-31, -6.5],
    [31, -6.5],
    [34, -3.5],
    [34, 3.5],
    [31, 6.5],
    [-31, 6.5],
    [-34, 3.5],
    [-34, -3.5],
  ].map(T);
  const glow = [
    [-28, -5],
    [28, -5],
    [28, 5],
    [-28, 5],
  ].map(T);
  const wave = (r) => {
    const pts = [];
    for (let a = -50; a <= 50; a += 10)
      pts.push(T([-4 + Math.cos(rad(a)) * r, Math.sin(rad(a)) * r]));
    return (
      'M' +
      pts.map((p) => p.map((n) => Math.round(n * 10) / 10).join(' ')).join('L')
    );
  };
  return (
    `<path d="${path(body)}" fill="#25304d" stroke="${ol}" stroke-width="3" stroke-linejoin="round"/>` +
    `<path d="${path(screen)}" fill="#3a4a74"/>` +
    `<path d="${path(glow)}" fill="#46d39a" fill-opacity="0.9"/>` +
    // speaker symbol on the screen
    `<path d="${path(
      [
        [-18, -2],
        [-14, -2],
        [-9, -5.5],
        [-9, 5.5],
        [-14, 2],
        [-18, 2],
      ].map(T),
    )}" fill="#12352a"/>` +
    `<path d="${wave(5)}" fill="none" stroke="#12352a" stroke-width="1.6" stroke-linecap="round"/>` +
    `<path d="${wave(9)}" fill="none" stroke="#12352a" stroke-width="1.6" stroke-linecap="round"/>`
  );
}

export function waves(theme, cx, cy, s = 1) {
  const c = theme.name === 'dark' ? '#ffffff' : '#1f2a44';
  let out = '';
  [22, 38, 54].forEach((r, i) => {
    const pts = [];
    for (let a = -42; a <= 42; a += 6)
      pts.push([cx + Math.cos(rad(a)) * r * s, cy + Math.sin(rad(a)) * r * s]);
    out += `<path d="M${pts.map((p) => p.map((n) => Math.round(n * 10) / 10).join(' ')).join('L')}" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-opacity="${theme.name === 'dark' ? 0 : 0.7}"/>`;
    out += `<path d="M${pts.map((p) => p.map((n) => Math.round(n * 10) / 10).join(' ')).join('L')}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-opacity="${1 - i * 0.22}"/>`;
  });
  return out;
}

export function build(theme) {
  const h = forearmHold(theme, {
    near: () => ({
      wrist: [384, 292],
      bend: [-0.4, 1],
      hand: { pose: 'flat', rel: 38 },
    }),
  });
  h.run();
  const px = 424;
  const py = 268;
  const main =
    h.layers.join('') +
    phone(theme, px, py, -6, 1.25) +
    waves(theme, px + 62, py - 16, 1);
  void THEMES;
  return {
    defs: h.ctx.defsSvg(),
    main,
    number: 2,
    ring: [px, py],
    inset: { cx: 650, cy: 330, r: 105, z: 2.3, f: [px + 12, py - 6] },
    caption: {
      en: 'Call 911 on speaker. Shout for help.',
      es: 'Llama al 112 en manos libres. Pide ayuda.',
    },
    groundY: 900,
  };
}
