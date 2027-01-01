// v2 frame assembly: background, red force arrows, dashed ghosts, numbered
// badge, circular magnifier with leader line and the baked caption.
// A scene module returns { main, number, caption, inset, ring, extra } where
// `main` is the flushed artwork (without arrows); arrows and ghosts are
// built with the helpers below in scene coordinates so the magnifier (a clipped
// <use> of the same artwork) shows them enlarged too.
import { polyD } from './geom.mjs';

export const W = 800;
export const H = 600;
export const SCENE_H = 528;
export const RED = '#e03a2f';
export const FONT = "'Noto Sans','Helvetica Neue',Helvetica,Arial,sans-serif";

const r1 = (n) => Math.round(n * 10) / 10;

// Red force arrow along a polyline (last segment carries the head). A light
// underlay keeps it readable on both themes.
export function forceArrow(
  pts,
  { w = 13, head = 2.3, theme, dashed = false } = {},
) {
  const n = pts.length;
  const a = pts[n - 2];
  const b = pts[n - 1];
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  const p = [-u[1], u[0]];
  const hl = w * head;
  const hw = w * 1.35;
  const base = [b[0] - u[0] * hl, b[1] - u[1] * hl];
  const shaft = [...pts.slice(0, n - 1), base];
  const tri = [
    [base[0] + p[0] * hw, base[1] + p[1] * hw],
    b,
    [base[0] - p[0] * hw, base[1] - p[1] * hw],
  ];
  const under = theme.name === 'dark' ? '#ffffff' : '#ffffff';
  const sd = polyD(shaft, false);
  const da = dashed ? ` stroke-dasharray="${w * 0.9} ${w * 0.7}"` : '';
  return (
    `<g stroke-linecap="round" stroke-linejoin="round">` +
    `<path d="${sd}" fill="none" stroke="${under}" stroke-width="${r1(w + 7)}"${da}/>` +
    `<path d="${polyD(tri)}" fill="${under}" stroke="${under}" stroke-width="7"/>` +
    `<path d="${sd}" fill="none" stroke="${RED}" stroke-width="${w}"${da}/>` +
    `<path d="${polyD(tri)}" fill="${RED}" stroke="${RED}" stroke-width="1"/>` +
    `</g>`
  );
}

// Dashed curved path from a ghost pose to the real pose, with a small head.
export function motionDash(pts, { theme, color } = {}) {
  const c = color ?? (theme.name === 'dark' ? '#ffd9d5' : '#b3261e');
  const n = pts.length;
  const a = pts[n - 2];
  const b = pts[n - 1];
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  const p = [-u[1], u[0]];
  const tri = [
    [b[0] - u[0] * 13 + p[0] * 7, b[1] - u[1] * 13 + p[1] * 7],
    b,
    [b[0] - u[0] * 13 - p[0] * 7, b[1] - u[1] * 13 - p[1] * 7],
  ];
  return (
    `<g fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">` +
    `<path d="${polyD(pts, false)}" stroke-dasharray="2 9"/>` +
    `<path d="${polyD(tri, false)}"/></g>`
  );
}

export const ghost = (svg) => `<g opacity="0.38">${svg}</g>`;

export const badge = (theme, n, x = 50, y = 50) =>
  `<g><circle cx="${x}" cy="${y + 3}" r="30" fill="#000" fill-opacity="${theme.name === 'dark' ? 0.5 : 0.18}"/>` +
  `<circle cx="${x}" cy="${y}" r="30" fill="${RED}" stroke="#ffffff" stroke-width="4"/>` +
  `<text x="${x}" y="${y + 13}" font-family="${FONT}" font-size="38" font-weight="800" fill="#ffffff" text-anchor="middle">${n}</text></g>`;

let clipN = 0;

// Magnifier: circle at (cx, cy, r) showing the artwork #scene zoomed by z around
// the scene point f. `inner` is extra artwork in scene coordinates (already
// enlarged with the scene), `custom` replaces the zoom with bespoke art drawn in
// circle-local coordinates (origin at the circle centre).
export function magnifier(
  theme,
  { cx, cy, r, z, f, custom = null, extra = '', ring, ringR = 26 },
) {
  const id = `mag${clipN++}`;
  const edge = theme.name === 'dark' ? '#ffffff' : '#1f2a44';
  const bg = theme.name === 'dark' ? '#141d31' : '#f8fbff';
  // leader line from the ring on the scene to the circle edge
  const dx = cx - ring[0];
  const dy = cy - ring[1];
  const d = Math.hypot(dx, dy);
  const ux = dx / d;
  const uy = dy / d;
  const p0 = [ring[0] + ux * ringR, ring[1] + uy * ringR];
  const p1 = [cx - ux * (r + 2), cy - uy * (r + 2)];
  const lead =
    `<path d="M${r1(p0[0])} ${r1(p0[1])}L${r1(p1[0])} ${r1(p1[1])}" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>` +
    `<path d="M${r1(p0[0])} ${r1(p0[1])}L${r1(p1[0])} ${r1(p1[1])}" stroke="${edge}" stroke-width="3.2" stroke-linecap="round"/>` +
    `<circle cx="${ring[0]}" cy="${ring[1]}" r="${ringR}" fill="none" stroke="#ffffff" stroke-width="7"/>` +
    `<circle cx="${ring[0]}" cy="${ring[1]}" r="${ringR}" fill="none" stroke="${edge}" stroke-width="3.2" stroke-dasharray="7 5"/>`;
  const inside = custom
    ? `<g transform="translate(${cx} ${cy})">${custom}</g>`
    : `<g transform="translate(${cx} ${cy}) scale(${z}) translate(${-f[0]} ${-f[1]})"><use xlink:href="#scene"/>${extra}</g>`;
  return (
    lead +
    `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>` +
    `<circle cx="${cx}" cy="${cy}" r="${r + 5}" fill="#000" fill-opacity="${theme.name === 'dark' ? 0.5 : 0.2}"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${bg}"/>` +
    `<g clip-path="url(#${id})">${inside}</g>` +
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#ffffff" stroke-width="9"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${edge}" stroke-width="4"/>`
  );
}

const esc = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function caption(theme, text) {
  const n = text.length;
  const size = n > 44 ? 23 : n > 36 ? 26 : 28;
  return `<text x="${W / 2}" y="${SCENE_H + 50}" font-family="${FONT}" font-size="${size}" font-weight="700" fill="${theme.text}" text-anchor="middle">${esc(text)}</text>`;
}

// Assemble one frame. `s` comes from a scene module (see scenes/*.mjs).
export function assemble(theme, s, { notext = false, lang = 'en' } = {}) {
  const ground =
    s.ground ??
    `<rect x="0" y="${s.groundY ?? 500}" width="${W}" height="${SCENE_H - (s.groundY ?? 500)}" fill="${theme.ground}"/>`;
  const capBg = `<rect x="0" y="${SCENE_H}" width="${W}" height="${H - SCENE_H}" fill="${theme.strip}"/>`;
  const mag = s.inset ? magnifier(theme, { ...s.inset, ring: s.ring }) : '';
  const cap = notext ? '' : caption(theme, s.caption[lang] ?? s.caption.en);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` +
    s.defs +
    `<rect width="${W}" height="${H}" fill="${theme.bg}"/>` +
    `<g id="scene">${s.backdrop ?? ''}${ground}${s.main}</g>` +
    (s.over ?? '') +
    capBg +
    mag +
    badge(theme, s.number) +
    cap +
    `</svg>\n`
  );
}
