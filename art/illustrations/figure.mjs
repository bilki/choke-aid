// v2 figure kit: articulated figure. A pose is given as joint targets (hip,
// spine angle, wrists, ankles); two-bone IK places elbows and knees so the limbs
// always join the shoulders and hips and the wrists land on the requested points.
// Limbs, torso and clothing are tapered ribbons (variable width along the bone,
// rounded joints). Light comes from the top left. Original artwork.
import {
  add,
  sub,
  mul,
  dir,
  perp,
  dot,
  norm,
  len,
  rad,
  angOf,
  ik,
  roundPoly,
  ribbon,
  profile,
  pathPts,
  xf,
  ellipse,
  mix,
} from './geom.mjs';
import { solid, thin, blob } from './draw.mjs';
import { hand } from './hand.mjs';
import { head } from './head.mjs';

// Relative head size when figures share one scene (adult head = 1).
export const HEAD_RATIO = { adult: 1, child: 0.8, infant: 0.62 };

// Body dimensions in head heights of the figure itself.
export const DIMS = {
  adult: {
    torso: 2.35,
    crotch: 0.3,
    neckTo: 0.68,
    neckR: 0.23,
    shJ: 0.8,
    shDrop: 0.36,
    hipJ: 0.3,
    thigh: 1.85,
    shin: 1.75,
    foot: 0.32,
    up: 1.4,
    fore: 1.1,
    hand: 1,
    limb: 1,
    sleeve: 0.3,
  },
  child: {
    torso: 1.85,
    crotch: 0.25,
    neckTo: 0.64,
    neckR: 0.22,
    shJ: 0.66,
    shDrop: 0.3,
    hipJ: 0.26,
    thigh: 1.3,
    shin: 1.25,
    foot: 0.3,
    up: 1.0,
    fore: 0.84,
    hand: 0.78,
    limb: 0.98,
    sleeve: 0.32,
  },
  infant: {
    torso: 1.5,
    crotch: 0.22,
    neckTo: 0.58,
    neckR: 0.22,
    shJ: 0.58,
    shDrop: 0.26,
    hipJ: 0.24,
    thigh: 0.72,
    shin: 0.62,
    foot: 0.22,
    up: 0.62,
    fore: 0.52,
    hand: 0.5,
    limb: 1.08,
    sleeve: 0.3,
  },
};

const PROF = {
  adult: {
    wf: [
      [0, 0.5],
      [0.1, 0.66],
      [0.22, 0.64],
      [0.4, 0.52],
      [0.62, 0.62],
      [0.8, 0.78],
      [0.9, 0.86],
      [0.975, 0.62],
      [1, 0.24],
    ],
    df: [
      [0, 0.3],
      [0.1, 0.36],
      [0.25, 0.38],
      [0.4, 0.34],
      [0.62, 0.5],
      [0.82, 0.46],
      [0.93, 0.3],
      [1, 0.14],
    ],
    db: [
      [0, 0.32],
      [0.1, 0.44],
      [0.25, 0.4],
      [0.4, 0.34],
      [0.62, 0.42],
      [0.82, 0.4],
      [0.93, 0.3],
      [1, 0.14],
    ],
  },
  child: {
    wf: [
      [0, 0.45],
      [0.1, 0.58],
      [0.25, 0.58],
      [0.42, 0.5],
      [0.62, 0.54],
      [0.82, 0.6],
      [0.92, 0.7],
      [0.985, 0.45],
      [1, 0.2],
    ],
    df: [
      [0, 0.3],
      [0.1, 0.36],
      [0.3, 0.46],
      [0.45, 0.4],
      [0.65, 0.44],
      [0.85, 0.4],
      [0.93, 0.28],
      [1, 0.14],
    ],
    db: [
      [0, 0.3],
      [0.1, 0.4],
      [0.3, 0.38],
      [0.45, 0.34],
      [0.65, 0.38],
      [0.85, 0.36],
      [0.93, 0.28],
      [1, 0.14],
    ],
  },
  infant: {
    wf: [
      [0, 0.48],
      [0.12, 0.62],
      [0.3, 0.66],
      [0.55, 0.64],
      [0.8, 0.62],
      [0.92, 0.6],
      [0.985, 0.42],
      [1, 0.22],
    ],
    df: [
      [0, 0.32],
      [0.12, 0.44],
      [0.3, 0.52],
      [0.55, 0.5],
      [0.8, 0.44],
      [0.93, 0.3],
      [1, 0.16],
    ],
    db: [
      [0, 0.32],
      [0.12, 0.42],
      [0.3, 0.46],
      [0.55, 0.46],
      [0.8, 0.42],
      [0.93, 0.3],
      [1, 0.16],
    ],
  },
};

const ARM_ST = [
  [0, 0.225],
  [0.25, 0.21],
  [0.5, 0.16],
  [0.62, 0.165],
  [0.8, 0.13],
  [1, 0.105],
];
const LEG_ST = [
  [0, 0.34],
  [0.3, 0.3],
  [0.5, 0.2],
  [0.6, 0.19],
  [0.72, 0.19],
  [0.9, 0.125],
  [1, 0.11],
];

// Sub-ribbon of a ribbon between sample indices, optionally fattened.
function slice(
  rb,
  i0,
  i1,
  { mult = 1, pad = 0, capStart = 'round', capEnd = 'round' } = {},
) {
  const c = rb.c.slice(i0, i1 + 1);
  const s0 = rb.u[i0];
  const span = rb.u[i1] - s0 || 1;
  const st = c.map((_, j) => [
    (rb.u[i0 + j] - s0) / span,
    rb.rl[i0 + j] * mult + pad,
    rb.rr[i0 + j] * mult + pad,
  ]);
  return ribbon(c, st, { capStart, capEnd });
}
const idxAt = (rb, u) => {
  let i = 0;
  while (i < rb.u.length - 1 && rb.u[i] < u) i++;
  return i;
};

function bendSign(S, W, hint, facingVec) {
  const u = norm(sub(W, S));
  const p = perp(u);
  if (hint === 'front') return dot(p, facingVec) >= 0 ? 1 : -1;
  if (hint === 'back') return dot(p, facingVec) >= 0 ? -1 : 1;
  if (Array.isArray(hint)) return dot(p, hint) >= 0 ? 1 : -1;
  return hint ?? 1;
}

export function mirrorPose(pose, cx) {
  const fx = (p) => (p ? [2 * cx - p[0], p[1]] : p);
  const out = JSON.parse(JSON.stringify(pose));
  out.hip = fx(pose.hip);
  out.spine = 180 - pose.spine;
  for (const grp of ['arms', 'legs'])
    for (const s of ['near', 'far'])
      if (out[grp]?.[s]) {
        const o = out[grp][s];
        if (o.wrist) o.wrist = fx(o.wrist);
        if (o.ankle) o.ankle = fx(o.ankle);
        if (Array.isArray(o.bend)) o.bend = [-o.bend[0], o.bend[1]];
        if (o.hand?.rel !== undefined) o.hand.rel = -o.hand.rel;
        if (o.foot !== undefined) o.foot = 180 - o.foot;
      }
  out.facing = -(pose.facing ?? 1);
  return out;
}

export function figure(k, ch, pose, { view = 'side', only = null } = {}) {
  const S = k.S;
  const D = DIMS[ch.kind];
  const facing = pose.facing ?? 1;
  const yaw = pose.yaw ?? { front: 0, three: 40, side: 90 }[view];
  const cy = Math.cos(rad(yaw));
  const sy = Math.sin(rad(yaw));
  const sa = pose.spine ?? -90;
  const su = dir(sa);
  const nf = perp(su);
  const nF = facing > 0 ? nf : mul(nf, -1);
  const hip = pose.hip;
  const crotch = sub(hip, mul(su, D.crotch * S));
  const neck = add(hip, mul(su, D.torso * S));
  const total = (D.torso + D.crotch) * S;
  const ow = k.ow;
  const sk = ch.skin;
  const P = PROF[ch.kind];

  // ----- torso centre line (slight curve) and ribbons
  const curve = (pose.curve ?? 0) * S;
  const ctrl = add(lerp2(crotch, neck), mul(nF, curve));
  const cl = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const a = mul(crotch, (1 - t) * (1 - t));
    const b = mul(ctrl, 2 * (1 - t) * t);
    const c = mul(neck, t * t);
    cl.push(add(add(a, b), c));
  }
  const wf = profile(P.wf);
  const df = profile(P.df);
  const db = profile(P.db);
  const torsoAt = (u) => {
    const w = wf(u)[0] * cy;
    const f = Math.hypot(w, df(u)[0] * sy);
    const b = Math.hypot(w, db(u)[0] * sy);
    return facing > 0 ? [f, b] : [b, f];
  };
  const torsoStations = (u0, u1, pad) =>
    Array.from({ length: 16 }, (_, j) => {
      const t = j / 15;
      const [l, r] = torsoAt(u0 + (u1 - u0) * t);
      return [t, l * S + pad * S, r * S + pad * S];
    });
  const torsoRib = (u0, u1, pad = 0, caps = {}) => {
    const n = cl.length - 1;
    const c = cl.slice(Math.floor(u0 * n), Math.ceil(u1 * n) + 1);
    return ribbon(c, torsoStations(u0, u1, pad), caps);
  };
  const uShoulder = 1 - D.shDrop / (D.torso + D.crotch);
  const shoulderPt = (sgn) => {
    // sgn -1 near (back side toward viewer), +1 far
    const base = sub(neck, mul(su, D.shDrop * S));
    return add(base, mul(nF, sgn * D.shJ * cy * S));
  };
  const hipPt = (sgn) => add(hip, mul(nF, sgn * D.hipJ * cy * S));
  const J = {
    hip,
    neck,
    crotch,
    shoulders: { near: shoulderPt(-1), far: shoulderPt(1) },
    hips: { near: hipPt(-1), far: hipPt(1) },
  };

  // ----- limbs
  const armOf = (name) => {
    const spec = pose.arms?.[name] ?? {};
    const sj = J.shoulders[name];
    const l1 = D.up * S;
    const l2 = D.fore * S;
    const target =
      (typeof spec.wrist === 'function' ? spec.wrist(J) : spec.wrist) ??
      add(
        sj,
        mul(norm([0.06 * (name === 'near' ? -1 : 1), 1]), (l1 + l2) * 0.975),
      );
    const bend = bendSign(
      sj,
      target,
      typeof spec.bend === 'function' ? spec.bend(J) : (spec.bend ?? 'back'),
      nF,
    );
    const r = ik(sj, target, l1, l2, bend);
    J[`elbow_${name}`] = r.E;
    J[`wrist_${name}`] = r.W;
    const samples = roundPoly([sj, r.E, r.W], 0.2 * S, Math.max(1, S * 0.05));
    const st = ARM_ST.map(([u, r0]) => [u, r0 * D.limb * S]);
    const rb = ribbon(samples, st, { capStart: 'round', capEnd: 'round' });
    return { spec, rb, E: r.E, W: r.W, sj };
  };
  const legOf = (name) => {
    const spec = pose.legs?.[name] ?? {};
    const hj = J.hips[name];
    const l1 = D.thigh * S;
    const l2 = D.shin * S;
    const target =
      (typeof spec.ankle === 'function' ? spec.ankle(J) : spec.ankle) ??
      add(hj, [0, (l1 + l2) * 0.995]);
    const bend = bendSign(hj, target, spec.bend ?? 'front', nF);
    const r = ik(hj, target, l1, l2, bend);
    J[`knee_${name}`] = r.E;
    J[`ankle_${name}`] = r.W;
    const samples = roundPoly([hj, r.E, r.W], 0.25 * S, Math.max(1, S * 0.05));
    const st = LEG_ST.map(([u, r0]) => [u, r0 * D.limb * S]);
    const rb = ribbon(samples, st, { capStart: 'round', capEnd: 'round' });
    return { spec, rb, K: r.E, A: r.W, hj, name };
  };

  const drawArmSkin = (a) => {
    const h = a.spec.hand ?? {};
    if (h.pose === 'none') {
      // the scene draws its own hand (for example the jaw hold)
      solid(k, [{ poly: a.rb.poly, rb: a.rb }], sk.base, { shade: 1 });
      return;
    }
    const fa = angOf(a.E, a.W);
    hand(k, {
      pose: h.pose ?? 'flat',
      x: a.W[0],
      y: a.W[1],
      angle: fa + (h.rel ?? 0),
      size: h.size ?? D.hand,
      flipY: h.flipY ?? false,
      skin: sk,
      join: [{ poly: a.rb.poly, rb: a.rb }],
    });
  };
  const drawSleeve = (a) => {
    const i1 = idxAt(a.rb, D.sleeve);
    const sl = slice(a.rb, 0, i1, {
      mult: 1.09,
      pad: 0.02 * S,
      capEnd: 'flat',
    });
    solid(k, [{ poly: sl.poly, rb: sl }], ch.top, { shade: 1.2, sheen: true });
    const n = sl.c.length - 1;
    thin(k, [sl.L[n], sl.R[n]], ch.topTrim, ow * 1.1);
    thin(
      k,
      [
        add(sl.L[n], mul(sl.tg[n], -0.1 * S)),
        add(sl.R[n], mul(sl.tg[n], -0.1 * S)),
      ],
      ch.topTrim,
      ow * 0.5,
      0.7,
    );
  };
  const legTrousers = (l) => {
    const trousers = ch.kind !== 'infant';
    const i1 = idxAt(l.rb, trousers ? 0.93 : 0.36);
    return slice(l.rb, 0, i1, {
      mult: trousers ? 1.15 : 1.1,
      pad: 0.015 * S,
      capEnd: 'flat',
    });
  };
  const hem = (tr) => {
    const n = tr.c.length - 1;
    thin(k, [tr.L[n], tr.R[n]], ch.topTrim, ow * 0.6, 0.6);
  };
  const drawShoe = (l) => {
    const foot = l.spec.foot ?? (facing > 0 ? 0 : 180);
    const front = yaw < 50;
    const A = l.A;
    const fs = ch.kind === 'infant' ? 0.7 : 1;
    const dirF = Math.cos(rad(foot)) >= 0 ? 1 : -1;
    const T = front
      ? xf({
          x: A[0],
          y: A[1],
          scale: S * fs,
          angle: l.name === 'near' ? 8 : -8,
        })
      : xf({
          x: A[0],
          y: A[1],
          scale: S * fs,
          flip: dirF,
          angle: dirF > 0 ? foot : foot - 180,
        });
    const up = ch.shoe;
    const bare = ch.kind === 'infant';
    const SIDE_UP =
      'M -.17 -.24 L .12 -.24 C .16 -.12 .3 -.08 .5 -.04 C .74 0 .88 .08 .88 .2 L .88 .27 L -.24 .27 C -.31 .24 -.31 .06 -.24 -.04 Z';
    const SIDE_SOLE =
      'M -.25 .22 L .88 .22 L .88 .3 C .86 .35 .8 .36 .7 .36 L -.18 .36 C -.27 .36 -.29 .28 -.25 .22 Z';
    const FRONT_UP =
      'M -.16 -.24 L .16 -.24 C .19 -.04 .24 .12 .24 .22 C .24 .32 .14 .36 0 .36 C -.14 .36 -.24 .32 -.24 .22 C -.24 .12 -.19 -.04 -.16 -.24 Z';
    const FRONT_SOLE =
      'M -.24 .24 C -.22 .34 -.14 .4 0 .4 C .14 .4 .22 .34 .24 .24 L .24 .3 C .2 .42 .1 .44 0 .44 C -.1 .44 -.2 .42 -.24 .3 Z';
    solid(k, [{ poly: pathPts(front ? FRONT_UP : SIDE_UP, T, 8) }], up, {
      shade: 0,
      hi: 0,
      sheen: true,
    });
    solid(
      k,
      [{ poly: pathPts(front ? FRONT_SOLE : SIDE_SOLE, T, 8) }],
      ch.sole,
      { shade: 0, hi: 0 },
    );
    if (!bare) {
      if (front) {
        thin(
          k,
          pathPts('M -.08 -.02 L .08 -.02 M -.09 .06 L .09 .06', T),
          ch.lace,
          ow * 0.7,
        );
        blob(k, ellipse(T([0, 0.2]), 0.14 * S, 0.1 * S, 16), '#ffffff', 0.14);
      } else {
        thin(
          k,
          pathPts(
            'M .16 -.1 L .22 -.16 M .26 -.07 L .33 -.12 M .37 -.04 L .44 -.08',
            T,
          ),
          ch.lace,
          ow * 0.7,
        );
        thin(
          k,
          pathPts('M .66 .04 C .78 .06 .84 .14 .84 .2', T),
          mix(up, '#000000', 0.4),
          ow * 0.6,
          0.7,
        );
        blob(
          k,
          pathPts(
            'M .45 -.02 C .62 .0 .78 .05 .82 .14 C .7 .08 .55 .06 .4 .0 Z',
            T,
            6,
          ),
          '#ffffff',
          0.2,
        );
      }
    }
  };

  // ----- draw order
  const arms = { near: armOf('near'), far: armOf('far') };
  if (only) {
    // Arm-only render (used for dashed "ghost" poses of the motion start).
    for (const name of only) {
      drawArmSkin(arms[name]);
      drawSleeve(arms[name]);
    }
    return J;
  }
  const legs = { near: legOf('near'), far: legOf('far') };
  const behindArm = (a, name) => a.spec.behind ?? (yaw >= 60 && name === 'far');
  const frontal = yaw < 50;
  const trF = legTrousers(legs.far);
  const trN = legTrousers(legs.near);
  const pel = torsoRib(0, ch.kind === 'infant' ? 0.4 : 0.36, 0.03, {
    capStart: 'round',
    capEnd: 'flat',
  });
  const part = (r) => ({ poly: r.poly, rb: r });
  const drawBehind = () => {
    for (const name of ['far', 'near'])
      if (!arms[name].spec.skip && behindArm(arms[name], name)) {
        drawArmSkin(arms[name]);
        drawSleeve(arms[name]);
      }
  };
  const bareLegs = ch.kind === 'infant';
  const legSkin = (...ls) =>
    bareLegs &&
    solid(
      k,
      ls.map((l) => part(l.rb)),
      sk.base,
      { shade: 1 },
    );
  if (frontal) {
    legSkin(legs.far, legs.near);
    drawBehind();
    solid(k, [part(trF), part(trN), part(pel)], ch.pants, {
      shade: 1.1,
      sheen: true,
    });
    hem(trF);
    hem(trN);
    // inseam between the legs
    const m = lerp2(J.hips.near, J.hips.far);
    const kn = lerp2(legs.near.K, legs.far.K);
    thin(
      k,
      [add(crotch, mul(su, -0.02 * S)), lerp2(m, kn), kn],
      mix(ch.pants, '#10162a', 0.5),
      ow * 0.8,
      0.8,
    );
    drawShoe(legs.far);
    drawShoe(legs.near);
  } else {
    legSkin(legs.far);
    solid(k, [part(trF)], ch.pants, { shade: 1.2, sheen: true });
    hem(trF);
    drawShoe(legs.far);
    drawBehind();
    legSkin(legs.near);
    solid(k, [part(trN), part(pel)], ch.pants, { shade: 1.1, sheen: true });
    hem(trN);
    drawShoe(legs.near);
  }
  // neck is drawn after the shirt; shirt first
  const shirt = torsoRib(ch.kind === 'infant' ? 0.08 : 0.17, 1, 0.035, {
    capStart: 'flat',
    capEnd: 'flat',
  });
  solid(k, [{ poly: shirt.poly, rb: shirt }], ch.top, {
    shade: 1.2,
    sheen: true,
  });
  // hem and waist details
  thin(k, [shirt.L[0], shirt.R[0]], ch.topTrim, ow * 0.9, 0.9);
  // neck + scoop
  const headDirA = sa + (pose.head?.tilt ?? 0) * facing;
  const hc = add(neck, mul(dir(headDirA), D.neckTo * S));
  J.head = hc;
  const nbase = sub(neck, mul(su, 0.1 * S));
  const nsamples = roundPoly([nbase, hc], 1, Math.max(1, S * 0.05));
  const neckRb = ribbon(
    nsamples,
    [
      [0, D.neckR * S * 1.04],
      [1, D.neckR * S * 0.92],
    ],
    { capStart: 'flat', capEnd: 'round' },
  );
  const scW = (0.12 + 0.07 * cy) * S;
  const scH = 0.17 * S;
  const sc = ellipse(sub(neck, mul(su, 0.02 * S)), scW, scH, 24, sa + 90);
  const scoop = sc.filter((p) => dot(sub(p, neck), su) <= 0.04 * S);
  solid(k, [{ poly: neckRb.poly, rb: neckRb }, { poly: scoop }], sk.base, {
    shade: 1,
  });
  // head
  head(k, {
    x: hc[0],
    y: hc[1],
    angle: headDirA + 90,
    facing,
    yaw: pose.head?.yaw ?? yaw,
    expr: pose.head?.expr ?? 'calm',
    ch,
    kind: ch.kind,
  });
  // scenes may draw other people or props between the body and the front arms
  if (pose.mid) pose.mid(J);
  // arms in front
  for (const name of ['far', 'near'])
    if (!arms[name].spec.skip && !behindArm(arms[name], name)) {
      drawArmSkin(arms[name]);
      drawSleeve(arms[name]);
    }
  J.u = (u) => add(crotch, mul(su, u * total));
  J.tor = { su, nF, total, yaw };
  return J;
}

const lerp2 = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

// Stand a figure on the ground line so its shoes touch it.
export function standHip(ch, x, groundY, S) {
  const D = DIMS[ch.kind];
  return [x, groundY - (D.thigh + D.shin + D.foot) * S * 0.995];
}

void len;
