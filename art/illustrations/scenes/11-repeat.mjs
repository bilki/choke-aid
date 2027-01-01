// Frame 11: "repeat until help arrives" badge. Two circular arrows joining the
// two maneuvers (5 back blows, 5 thrusts). No people, no durations.
import { makeCtx, makeKit } from '../draw.mjs';
import { hand } from '../hand.mjs';
import { CHARS } from '../palette.mjs';
import { forceArrow, RED, FONT } from '../scene.mjs';
import { rad } from '../geom.mjs';

const C = [400, 262];
const R = 172;

// Clockwise arc from a0 to a1 (degrees, sweep direction sign) whose last
// stretch is a straight tangent so the arrow head sits square on the path.
const arc = (a0, a1) => {
  const sg = Math.sign(a1 - a0);
  const aL = a1 - sg * 16;
  const pts = [];
  const n = Math.ceil(Math.abs(aL - a0) / 4);
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((aL - a0) * i) / n);
    pts.push([C[0] + Math.cos(a) * R, C[1] + Math.sin(a) * R]);
  }
  const a = rad(aL);
  const t = [-Math.sin(a) * sg, Math.cos(a) * sg];
  const P = pts[pts.length - 1];
  pts.push([P[0] + t[0] * 48, P[1] + t[1] * 48]);
  return pts;
};

export function build(theme) {
  const ctx = makeCtx(theme, 's');
  const k = makeKit(ctx, 100);
  const skin = CHARS.maya.skin;
  const dark = theme.name === 'dark';
  const edge = dark ? '#ffffff' : '#1f2a44';
  const disc = dark ? '#141d31' : '#f8fbff';
  const chip = (x) =>
    `<circle cx="${x}" cy="${C[1]}" r="72" fill="${dark ? '#1c2742' : '#ffffff'}" stroke="${edge}" stroke-width="4"/>`;
  const num = (x) =>
    `<circle cx="${x}" cy="${C[1] + 66}" r="25" fill="${RED}" stroke="#ffffff" stroke-width="4"/>` +
    `<text x="${x}" y="${C[1] + 78}" font-family="${FONT}" font-size="34" font-weight="800" fill="#fff" text-anchor="middle">5</text>`;
  const xa = C[0] - 82;
  const xb = C[0] + 82;
  // left: heel of the hand (back blows), right: fist (abdominal thrusts)
  hand(k, {
    pose: 'heel',
    x: xa - 8,
    y: C[1] + 30,
    angle: -84,
    size: 0.98,
    flipY: true,
    skin,
  });
  const left = ctx.flush();
  hand(k, {
    pose: 'fist',
    x: xb - 34,
    y: C[1] + 26,
    angle: -90,
    size: 1.4,
    flipY: true,
    skin,
  });
  const right = ctx.flush();
  const ring =
    `<circle cx="${C[0]}" cy="${C[1]}" r="${R + 6}" fill="${disc}" stroke="${edge}" stroke-width="4"/>` +
    forceArrow(arc(206, 338), { w: 26, head: 1.5, theme }) +
    forceArrow(arc(26, 158), { w: 26, head: 1.5, theme });
  const main = ring + chip(xa) + left + chip(xb) + right + num(xa) + num(xb);
  return {
    defs: ctx.defsSvg(),
    main,
    ground: '',
    number: 11,
    caption: {
      en: 'Repeat until help arrives.',
      es: 'Repite hasta que llegue la ayuda.',
    },
    groundY: 900,
  };
}
