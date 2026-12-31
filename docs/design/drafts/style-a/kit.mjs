// Style A character kit: flat, outlined, friendly semi-realistic figures.
// Every limb is a stroked path drawn twice (outline, then fill) with round caps,
// so arms, legs and hands read as continuous shapes. Original artwork.

export const PAL = {
  navy: '#1f2a44',
  skin: '#f8cfae',
  skinShade: '#dfa07a',
  blue: '#4f77b0',
  blueDark: '#34527f',
  teal: '#3f9d8f',
  tealDark: '#2c7a6f',
  yellow: '#f2b84b',
  yellowDark: '#d89a2b',
  cream: '#fff1d0',
  trousers: '#3d4b6e',
  shoe: '#2b3350',
  red: '#B00020',
  hair1: '#5b3f31',
  hair2: '#c9893f',
  hair3: '#2d2a33',
};

const f = (n) => Math.round(n * 10) / 10;
export const rad = (d) => (d * Math.PI) / 180;
export const polar = (c, r, deg) => [
  c[0] + r * Math.cos(rad(deg)),
  c[1] + r * Math.sin(rad(deg)),
];
export const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
export const mul = (a, k) => [a[0] * k, a[1] * k];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
export const len = (a) => Math.hypot(a[0], a[1]);
export const norm = (a) => mul(a, 1 / len(a));
export const lerp = (a, b, t) => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];
export const ang = (a, b) =>
  (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;

// Two-bone IK. bend=+1 puts the elbow on the clockwise (screen) side of S->W.
export function ik(S, W, l1, l2, bend = 1) {
  const d = len(sub(W, S));
  const dd = Math.min(d, l1 + l2 - 0.5);
  const u = norm(sub(W, S));
  const a = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const P = add(S, mul(u, a));
  const E = [P[0] - u[1] * h * bend, P[1] + u[0] * h * bend];
  const Wc = add(S, mul(u, dd));
  return { E, W: Wc };
}

const pts = (p) => p.map((q) => `${f(q[0])} ${f(q[1])}`);
const pathD = (p) => `M${pts(p).join(' L')}`;

export function makeKit(theme) {
  const OL = theme.ol;
  const OW = 4;

  const limb = (p, w, fill, extra = '') =>
    `<path d="${pathD(p)}" fill="none" stroke="${OL}" stroke-width="${f(w + 2 * OW)}" stroke-linecap="round" stroke-linejoin="round"${extra}/>` +
    `<path d="${pathD(p)}" fill="none" stroke="${fill}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;

  // A soft shade stroke laid along a limb, offset to one side.
  const shade = (p, w, color, off) => {
    const n = [-(p[1][1] - p[0][1]), p[1][0] - p[0][0]];
    const k = off / (len(n) || 1);
    const q = p.map((pt) => [pt[0] + n[0] * k, pt[1] + n[1] * k]);
    return `<path d="${pathD(q)}" fill="none" stroke="${color}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/>`;
  };

  const shape = (d, fill, sw = OW, extra = '') =>
    `<path d="${d}" fill="${fill}" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
  const line = (a, b, sw = 3) =>
    `<path d="M${f(a[0])} ${f(a[1])} L${f(b[0])} ${f(b[1])}" stroke="${OL}" stroke-width="${sw}" stroke-linecap="round" fill="none"/>`;

  // ---------------------------------------------------------------- hands
  // Local frame: wrist at origin, fingers along +x, thumb on +y side.
  function hand(W, angle, kind = 'open', { s = 1, flip = false } = {}) {
    const sk = PAL.skin;
    let g = '';
    if (kind === 'open') {
      g += shape('M-6 -15 H44 a15 15 0 0 1 0 30 H-6 Z', sk);
      g += line([30, -5], [58, -5], 2.5) + line([30, 3], [58, 3], 2.5);
      g += limb(
        [
          [8, 14],
          [34, 24],
        ],
        13,
        sk,
      );
    } else if (kind === 'fist') {
      g += shape(
        'M-4 -17 H20 a16 16 0 0 1 16 16 V1 a16 16 0 0 1 -16 16 H-4 Z',
        sk,
      );
      g +=
        line([16, -9], [32, -9], 2.5) +
        line([16, -1], [34, -1], 2.5) +
        line([16, 7], [32, 7], 2.5);
      g += limb(
        [
          [8, 16],
          [30, 17],
        ],
        12,
        sk,
      );
    } else if (kind === 'two') {
      g += shape(
        'M-6 -14 H28 a14 14 0 0 1 14 14 a14 14 0 0 1 -14 14 H-6 Z',
        sk,
      );
      g += limb(
        [
          [26, -5],
          [66, -5],
        ],
        11,
        sk,
      );
      g += limb(
        [
          [26, 5],
          [60, 5],
        ],
        11,
        sk,
      );
      g += limb(
        [
          [6, 17],
          [24, 18],
        ],
        11,
        sk,
      );
    } else if (kind === 'cup') {
      // flat supporting hand, fingers curled up slightly
      g += shape('M-6 -13 H40 a13 13 0 0 1 0 26 H-6 Z', sk);
      g += line([28, -4], [52, -4], 2.5) + line([28, 4], [52, 4], 2.5);
      g += limb(
        [
          [6, -14],
          [30, -24],
        ],
        12,
        sk,
      );
    } else if (kind === 'stack') {
      // two hands stacked, heel on the chest, fingers interlaced forward
      g += shape('M-8 -18 H40 a18 18 0 0 1 0 36 H-8 Z', sk);
      g +=
        line([22, -9], [52, -9], 2.5) +
        line([22, 0], [56, 0], 2.5) +
        line([22, 9], [52, 9], 2.5);
      g += shape('M-8 -18 H40', 'none', 0);
    }
    return `<g transform="translate(${f(W[0])} ${f(W[1])}) rotate(${f(angle)}) scale(${s} ${flip ? -s : s})">${g}</g>`;
  }

  // ---------------------------------------------------------------- faces
  function face(r, o = {}) {
    const { eyes = 'dot', mouth = 'smile', brows = 'none' } = o;
    let g = '';
    const ex = r * 0.4,
      ey = r * 0.02;
    if (eyes === 'dot') {
      g += `<circle cx="${-ex}" cy="${ey}" r="${r * 0.085}" fill="${OL}"/><circle cx="${ex}" cy="${ey}" r="${r * 0.085}" fill="${OL}"/>`;
    } else if (eyes === 'wide') {
      for (const sx of [-1, 1]) {
        g += `<circle cx="${sx * ex}" cy="${ey}" r="${r * 0.17}" fill="#fff" stroke="${OL}" stroke-width="2.5"/><circle cx="${sx * ex}" cy="${ey + r * 0.02}" r="${r * 0.075}" fill="${OL}"/>`;
      }
    } else if (eyes === 'closed') {
      for (const sx of [-1, 1])
        g += `<path d="M${sx * ex - r * 0.13} ${ey} q${r * 0.13} ${r * 0.12} ${r * 0.26} 0" stroke="${OL}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    }
    if (brows === 'worry') {
      g += `<path d="M${-ex - r * 0.17} ${ey - r * 0.2} L${-ex + r * 0.15} ${ey - r * 0.34}" stroke="${OL}" stroke-width="3.5" stroke-linecap="round"/>`;
      g += `<path d="M${ex + r * 0.17} ${ey - r * 0.2} L${ex - r * 0.15} ${ey - r * 0.34}" stroke="${OL}" stroke-width="3.5" stroke-linecap="round"/>`;
    }
    const my = r * 0.5;
    if (mouth === 'smile')
      g += `<path d="M${-r * 0.2} ${my} q${r * 0.2} ${r * 0.16} ${r * 0.4} 0" stroke="${OL}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    else if (mouth === 'flat')
      g += `<path d="M${-r * 0.16} ${my} h${r * 0.32}" stroke="${OL}" stroke-width="3" stroke-linecap="round"/>`;
    else if (mouth === 'open')
      g += `<ellipse cx="0" cy="${my}" rx="${r * 0.2}" ry="${r * 0.27}" fill="${OL}"/><ellipse cx="0" cy="${my + r * 0.15}" rx="${r * 0.12}" ry="${r * 0.1}" fill="#e46b7b"/>`;
    else if (mouth === 'frown')
      g += `<path d="M${-r * 0.2} ${my + r * 0.1} q${r * 0.2} ${-r * 0.16} ${r * 0.4} 0" stroke="${OL}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    g += `<circle cx="${-r * 0.62}" cy="${r * 0.38}" r="${r * 0.14}" fill="#f2a08f" opacity="0.5"/><circle cx="${r * 0.62}" cy="${r * 0.38}" r="${r * 0.14}" fill="#f2a08f" opacity="0.5"/>`;
    return g;
  }

  // Front-facing head centred at c.
  function headFront(c, r, o = {}) {
    const { hair = PAL.hair1, style = 'short' } = o;
    let g = `<g transform="translate(${f(c[0])} ${f(c[1])})">`;
    if (style === 'bun')
      g += `<circle cx="0" cy="${-r * 1.08}" r="${r * 0.36}" fill="${hair}" stroke="${OL}" stroke-width="${OW}"/>`;
    g += `<circle cx="${-r * 0.98}" cy="${r * 0.12}" r="${r * 0.2}" fill="${PAL.skin}" stroke="${OL}" stroke-width="${OW}"/><circle cx="${r * 0.98}" cy="${r * 0.12}" r="${r * 0.2}" fill="${PAL.skin}" stroke="${OL}" stroke-width="${OW}"/>`;
    g += `<circle r="${r}" fill="${PAL.skin}" stroke="${OL}" stroke-width="${OW}"/>`;
    g += face(r, o);
    const hd = `M${-r * 1.03} ${r * 0.0} C${-r * 1.25} ${-r * 1.5} ${r * 1.25} ${-r * 1.5} ${r * 1.03} ${r * 0.0} C${r * 0.85} ${-r * 0.35} ${r * 0.5} ${-r * 0.62} ${r * 0.1} ${-r * 0.55} C${-r * 0.3} ${-r * 0.45} ${-r * 0.8} ${-r * 0.35} ${-r * 1.03} ${r * 0.0} Z`;
    g += shape(hd, hair);
    return g + '</g>';
  }

  // Profile head (faces +x by default). rot rotates the whole head (deg, clockwise).
  function headSide(c, r, o = {}) {
    const {
      hair = PAL.hair1,
      rot = 0,
      dir = 1,
      bald = false,
      eyes = 'dot',
      mouth = 'flat',
      brows = 'none',
      cheek = true,
    } = o;
    let g = `<g transform="translate(${f(c[0])} ${f(c[1])}) rotate(${rot}) scale(${dir} 1)">`;
    g += `<circle cx="${r * 0.98}" cy="${r * 0.2}" r="${r * 0.16}" fill="${PAL.skin}" stroke="${OL}" stroke-width="${OW}"/>`; // nose
    g += `<circle r="${r}" fill="${PAL.skin}" stroke="${OL}" stroke-width="${OW}"/>`;
    g += `<circle cx="${r * 0.97}" cy="${r * 0.2}" r="${r * 0.12}" fill="${PAL.skin}"/>`;
    g += `<circle cx="${-r * 0.12}" cy="${r * 0.12}" r="${r * 0.2}" fill="${PAL.skin}" stroke="${OL}" stroke-width="3"/>`; // ear
    const ex = r * 0.5,
      ey = -r * 0.06;
    if (eyes === 'dot')
      g += `<circle cx="${ex}" cy="${ey}" r="${r * 0.09}" fill="${OL}"/>`;
    else if (eyes === 'wide')
      g += `<circle cx="${ex}" cy="${ey}" r="${r * 0.17}" fill="#fff" stroke="${OL}" stroke-width="2.5"/><circle cx="${ex + r * 0.03}" cy="${ey + r * 0.01}" r="${r * 0.075}" fill="${OL}"/>`;
    else if (eyes === 'closed')
      g += `<path d="M${ex - r * 0.12} ${ey} q${r * 0.12} ${r * 0.12} ${r * 0.24} 0" stroke="${OL}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    if (brows === 'worry')
      g += `<path d="M${ex - r * 0.18} ${ey - r * 0.3} L${ex + r * 0.2} ${ey - r * 0.18}" stroke="${OL}" stroke-width="3.5" stroke-linecap="round"/>`;
    if (mouth === 'flat')
      g += `<path d="M${r * 0.5} ${r * 0.5} h${r * 0.26}" stroke="${OL}" stroke-width="3" stroke-linecap="round"/>`;
    else if (mouth === 'smile')
      g += `<path d="M${r * 0.42} ${r * 0.46} q${r * 0.14} ${r * 0.16} ${r * 0.34} ${r * 0.02}" stroke="${OL}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    else if (mouth === 'open')
      g += `<ellipse cx="${r * 0.62}" cy="${r * 0.5}" rx="${r * 0.13}" ry="${r * 0.16}" fill="${OL}"/>`;
    if (cheek)
      g += `<circle cx="${r * 0.38}" cy="${r * 0.36}" r="${r * 0.14}" fill="#f2a08f" opacity="0.5"/>`;
    if (!bald) {
      const R = r * 1.04,
        p = (a) => [R * Math.cos(rad(-a)), R * Math.sin(rad(-a))];
      const a1 = p(48),
        a2 = p(205);
      g += shape(
        `M${f(a1[0])} ${f(a1[1])} A${f(R)} ${f(R)} 0 0 0 ${f(a2[0])} ${f(a2[1])} C${-r * 0.55} ${r * 0.2} ${-r * 0.2} ${-r * 0.12} ${r * 0.15} ${-r * 0.2} C${r * 0.45} ${-r * 0.3} ${r * 0.65} ${-r * 0.45} ${f(a1[0])} ${f(a1[1])} Z`,
        hair,
      );
    } else {
      g += `<path d="M${-r * 0.05} ${-r * 0.98} q${r * 0.2} ${-r * 0.3} ${r * 0.36} ${-r * 0.08}" stroke="${OL}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    }
    return g + '</g>';
  }

  // ---------------------------------------------------------------- arms
  function arm(S, Wt, o = {}) {
    const {
      l1,
      l2,
      w = 36,
      sleeve = PAL.blue,
      bend = 1,
      skin = PAL.skin,
      sleeveFrac = 1,
    } = o;
    const { E, W } = ik(S, Wt, l1, l2, bend);
    let g = limb([E, W], w * 0.88, skin);
    g += limb([S, E], w, sleeve);
    return { svg: g, E, W };
  }

  // ---------------------------------------------------------------- arrows
  function arrow(d, tip, angle, { w = 14, head = 38 } = {}) {
    const a = rad(angle);
    const hl = head,
      hw = head * 0.62;
    const bx = tip[0] - Math.cos(a) * hl,
      by = tip[1] - Math.sin(a) * hl;
    const nx = -Math.sin(a),
      ny = Math.cos(a);
    const tri = `${f(tip[0])},${f(tip[1])} ${f(bx + nx * hw)},${f(by + ny * hw)} ${f(bx - nx * hw)},${f(by - ny * hw)}`;
    return (
      `<g stroke-linejoin="round" stroke-linecap="round">` +
      `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w + 10}"/>` +
      `<polygon points="${tri}" fill="#fff" stroke="#fff" stroke-width="10"/>` +
      `<path d="${d}" fill="none" stroke="${PAL.red}" stroke-width="${w}"/>` +
      `<polygon points="${tri}" fill="${PAL.red}" stroke="${PAL.red}" stroke-width="2"/></g>`
    );
  }

  const badge = (n) =>
    `<circle cx="88" cy="88" r="32" fill="${PAL.red}" stroke="#fff" stroke-width="5"/>` +
    `<text x="88" y="101" text-anchor="middle" font-family="Helvetica, Arial, 'DejaVu Sans', sans-serif" font-weight="700" font-size="40" fill="#fff">${n}</text>`;

  function frame(n, body, { floor = 520, ground = true } = {}) {
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">` +
      `<defs><clipPath id="plate"><rect x="36" y="36" width="728" height="528" rx="40"/></clipPath></defs>` +
      `<rect x="36" y="36" width="728" height="528" rx="40" fill="${theme.plate}"/>` +
      (ground
        ? `<g clip-path="url(#plate)"><rect x="0" y="${floor}" width="800" height="100" fill="${theme.ground}"/></g>`
        : '') +
      body +
      badge(n) +
      `</svg>\n`
    );
  }

  return {
    limb,
    shade,
    shape,
    line,
    hand,
    headFront,
    headSide,
    arm,
    arrow,
    frame,
    OL,
    face,
    theme,
  };
}
