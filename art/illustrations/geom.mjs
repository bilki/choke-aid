// v2 figure kit: geometry helpers (vectors, transforms, path text, ribbons, IK).
// Original code. Screen coordinates: x right, y down, angles in degrees clockwise.

export const rad = (d) => (d * Math.PI) / 180;
export const deg = (r) => (r * 180) / Math.PI;
export const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
export const mul = (a, k) => [a[0] * k, a[1] * k];
export const len = (a) => Math.hypot(a[0], a[1]);
export const norm = (a) => mul(a, 1 / (len(a) || 1));
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
export const lerp = (a, b, t) => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];
export const dir = (angleDeg) => [
  Math.cos(rad(angleDeg)),
  Math.sin(rad(angleDeg)),
];
export const angOf = (a, b) => deg(Math.atan2(b[1] - a[1], b[0] - a[0]));
// Rotate a vector 90 degrees clockwise on screen: (0,-1) -> (1,0).
export const perp = (a) => [-a[1], a[0]];

// Light comes from the top left. Unit vector pointing toward the light.
export const LIGHT = norm([-0.55, -0.83]);

const r1 = (n) => Math.round(n * 10) / 10;
export const fmt = (p) => `${r1(p[0])} ${r1(p[1])}`;
export const polyD = (pts, close = true) =>
  `M${pts.map(fmt).join('L')}${close ? 'Z' : ''}`;

// Transform local unit coordinates (1 = one head height) to world pixels.
// flip mirrors local x before rotation (used to face left).
export function xf({ x = 0, y = 0, angle = 0, scale = 1, flip = 1 }) {
  const c = Math.cos(rad(angle));
  const s = Math.sin(rad(angle));
  return (p) => {
    const px = p[0] * scale * flip;
    const py = p[1] * scale;
    return [x + px * c - py * s, y + px * s + py * c];
  };
}

// Transform an absolute-command path string (M L C Q Z) given in local units.
export function tp(str, T) {
  const t = str.match(/[MLCQZ]|-?\d*\.?\d+/g);
  const n = { M: 1, L: 1, C: 3, Q: 2 };
  let out = '';
  let i = 0;
  while (i < t.length) {
    const c = t[i++];
    if (c === 'Z') {
      out += 'Z';
      continue;
    }
    const ps = [];
    for (let k = 0; k < n[c]; k++)
      ps.push(fmt(T([Number(t[i++]), Number(t[i++])])));
    out += c + ps.join(' ');
  }
  return out;
}

export function ellipse(c, rx, ry, n = 28, rot = 0) {
  const pts = [];
  const cr = Math.cos(rad(rot));
  const sr = Math.sin(rad(rot));
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const x = Math.cos(a) * rx;
    const y = Math.sin(a) * ry;
    pts.push([c[0] + x * cr - y * sr, c[1] + x * sr + y * cr]);
  }
  return pts;
}

// Chaikin corner cutting on a closed polygon: organic shapes from few points.
export function smoothPoly(pts, iter = 3) {
  let p = pts;
  for (let k = 0; k < iter; k++) {
    const q = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[i];
      const b = p[(i + 1) % p.length];
      q.push(lerp(a, b, 0.25), lerp(a, b, 0.75));
    }
    p = q;
  }
  return p;
}

// Two-bone IK. bend=+1 puts the joint on the clockwise side of S->W.
export function ik(S, W, l1, l2, bend = 1) {
  const d0 = len(sub(W, S));
  const d = Math.min(Math.max(d0, Math.abs(l1 - l2) + 0.5), l1 + l2 - 0.4);
  const u = norm(sub(W, S));
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const P = add(S, mul(u, a));
  const E = [P[0] - u[1] * h * bend, P[1] + u[0] * h * bend];
  return { E, W: add(S, mul(u, d)), reached: d0 <= l1 + l2 - 0.4 };
}

// Dense samples along a polyline with rounded corners (quadratic blends).
export function roundPoly(pts, cr, step = 2.5) {
  const out = [];
  const line = (a, b) => {
    const n = Math.max(1, Math.ceil(len(sub(b, a)) / step));
    for (let i = 0; i <= n; i++) out.push(lerp(a, b, i / n));
  };
  const quad = (a, c, b) => {
    const n = 10;
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      out.push([
        (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0],
        (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1],
      ]);
    }
  };
  let cur = pts[0];
  for (let i = 1; i < pts.length - 1; i++) {
    const din = norm(sub(pts[i], pts[i - 1]));
    const dout = norm(sub(pts[i + 1], pts[i]));
    const d = Math.min(
      cr,
      len(sub(pts[i], pts[i - 1])) / 2.2,
      len(sub(pts[i + 1], pts[i])) / 2.2,
    );
    const a = sub(pts[i], mul(din, d));
    const b = add(pts[i], mul(dout, d));
    line(cur, a);
    quad(a, pts[i], b);
    cur = b;
  }
  line(cur, pts[pts.length - 1]);
  // drop near-duplicates
  return out.filter((p, i) => i === 0 || len(sub(p, out[i - 1])) > 0.05);
}

// Smooth interpolation (cubic Hermite, Catmull tangents) through stations.
export function profile(stations) {
  const st = stations.map((s) => s.slice());
  return (u) => {
    if (u <= st[0][0]) return st[0].slice(1);
    const last = st[st.length - 1];
    if (u >= last[0]) return last.slice(1);
    let i = 0;
    while (u > st[i + 1][0]) i++;
    const p0 = st[i];
    const p1 = st[i + 1];
    const pm = st[i - 1] ?? p0;
    const pn = st[i + 2] ?? p1;
    const h = p1[0] - p0[0];
    const t = (u - p0[0]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    const out = [];
    for (let k = 1; k < p0.length; k++) {
      const m0 = ((p1[k] - pm[k]) / (p1[0] - pm[0] || 1)) * h;
      const m1 = ((pn[k] - p0[k]) / (pn[0] - p0[0] || 1)) * h;
      out.push(
        (2 * t3 - 3 * t2 + 1) * p0[k] +
          (t3 - 2 * t2 + t) * m0 +
          (-2 * t3 + 3 * t2) * p1[k] +
          (t3 - t2) * m1,
      );
    }
    return out;
  };
}

// Ribbon: a tapered shape along a centre line. stations: [u, left, right?]
// where u runs 0..1 along arc length. Caps: 'round' | 'flat'.
export function ribbon(
  samples,
  stations,
  { capStart = 'round', capEnd = 'round' } = {},
) {
  const n = samples.length;
  const s = [0];
  for (let i = 1; i < n; i++)
    s.push(s[i - 1] + len(sub(samples[i], samples[i - 1])));
  const total = s[n - 1] || 1;
  const f = profile(stations);
  const c = samples;
  const tg = [];
  const nr = [];
  const rl = [];
  const rr = [];
  const u = [];
  for (let i = 0; i < n; i++) {
    const a = c[Math.max(0, i - 1)];
    const b = c[Math.min(n - 1, i + 1)];
    const t = norm(sub(b, a));
    tg.push(t);
    nr.push(perp(t));
    u.push(s[i] / total);
    const v = f(s[i] / total);
    rl.push(v[0]);
    rr.push(v[1] ?? v[0]);
  }
  const L = c.map((p, i) => add(p, mul(nr[i], rl[i])));
  const R = c.map((p, i) => sub(p, mul(nr[i], rr[i])));
  const poly = [...L];
  const cap = (i, sign) => {
    const r = (rl[i] + rr[i]) / 2;
    const pts = [];
    for (let k = 1; k < 9; k++) {
      const th = (k / 9) * Math.PI;
      const nn = mul(
        nr[i],
        Math.cos(th) * r * (Math.cos(th) > 0 ? rl[i] / r : rr[i] / r),
      );
      const tt = mul(tg[i], Math.sin(th) * r * sign);
      pts.push(add(c[i], add(nn, tt)));
    }
    return pts;
  };
  if (capEnd === 'round') poly.push(...cap(n - 1, 1));
  poly.push(...R.slice().reverse());
  if (capStart === 'round') {
    // from R start going around behind to L start
    const i = 0;
    const r = (rl[i] + rr[i]) / 2;
    for (let k = 1; k < 9; k++) {
      const th = (k / 9) * Math.PI;
      const nn = mul(
        nr[i],
        -Math.cos(th) * r * (Math.cos(th) > 0 ? rr[i] / r : rl[i] / r),
      );
      const tt = mul(tg[i], -Math.sin(th) * r);
      poly.push(add(c[i], add(nn, tt)));
    }
  }
  return { c, nr, tg, rl, rr, u, L, R, poly, total };
}

// Bands along one side of a ribbon, following the centre line. side: +1 left
// (toward +normal), -1 right. f0..f1 are fractions of the local radius.
export function band(rb, i0, i1, side, f0, f1, taper = 3) {
  const A = [];
  const B = [];
  for (let i = i0; i <= i1; i++) {
    const k = Math.min(1, (i - i0) / taper, (i1 - i) / taper);
    const r = side > 0 ? rb.rl[i] : rb.rr[i];
    const g0 = f1 - (f1 - f0) * Math.max(0.15, k);
    const nrm = mul(rb.nr[i], side);
    A.push(add(rb.c[i], mul(nrm, r * f1)));
    B.push(add(rb.c[i], mul(nrm, r * g0)));
  }
  return [...A, ...B.reverse()];
}

// Runs of samples that share a shade side (away from the light).
export function shadeRuns(rb) {
  const runs = [];
  let side = 0;
  let start = 0;
  for (let i = 0; i < rb.c.length; i++) {
    const d = dot(rb.nr[i], LIGHT);
    let sd = side;
    if (d > 0.12)
      sd = -1; // left side lit, shade on the right
    else if (d < -0.12) sd = 1;
    else if (!side) sd = d > 0 ? -1 : 1;
    if (i === 0) side = sd;
    if (sd !== side) {
      runs.push([start, i - 1, side]);
      start = i;
      side = sd;
    }
  }
  runs.push([start, rb.c.length - 1, side]);
  return runs.filter((r) => r[1] - r[0] >= 3);
}

export function mix(a, b, t) {
  const pa = a.match(/\w\w/g).map((h) => parseInt(h, 16));
  const pb = b.match(/\w\w/g).map((h) => parseInt(h, 16));
  return `#${pa
    .map((v, i) =>
      Math.round(v + (pb[i] - v) * t)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
}

// Sample a local-unit path string (M L C Q Z, one sub-path) into world points.
export function pathPts(str, T, n = 10) {
  const t = str.match(/[MLCQZ]|-?\d*\.?\d+/g);
  const cnt = { M: 1, L: 1, C: 3, Q: 2 };
  const out = [];
  let cur = null;
  let i = 0;
  while (i < t.length) {
    const c = t[i++];
    if (c === 'Z') continue;
    const ps = [];
    for (let k = 0; k < cnt[c]; k++) ps.push([Number(t[i++]), Number(t[i++])]);
    if (c === 'M' || c === 'L') {
      out.push(T(ps[0]));
    } else if (c === 'C') {
      for (let j = 1; j <= n; j++) {
        const u = j / n;
        const v = 1 - u;
        out.push(
          T([
            v * v * v * cur[0] +
              3 * v * v * u * ps[0][0] +
              3 * v * u * u * ps[1][0] +
              u * u * u * ps[2][0],
            v * v * v * cur[1] +
              3 * v * v * u * ps[0][1] +
              3 * v * u * u * ps[1][1] +
              u * u * u * ps[2][1],
          ]),
        );
      }
    } else {
      for (let j = 1; j <= n; j++) {
        const u = j / n;
        const v = 1 - u;
        out.push(
          T([
            v * v * cur[0] + 2 * v * u * ps[0][0] + u * u * ps[1][0],
            v * v * cur[1] + 2 * v * u * ps[0][1] + u * u * ps[1][1],
          ]),
        );
      }
    }
    cur = ps[ps.length - 1];
  }
  return out;
}
