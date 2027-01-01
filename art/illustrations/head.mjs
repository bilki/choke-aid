// v2 figure kit: head, face, ears and hair. Local units: 1 = head height, origin
// at the head centre, the face looks toward local +x in side view. yaw 0 = front,
// 40 = three quarter, 90 = profile. facing (+1/-1) mirrors the features only;
// shading keeps the light on the top left.
import { xf, pathPts, ellipse, mix, smoothPoly } from './geom.mjs';
import { solid, thin, blob } from './draw.mjs';

export const EXPRESSIONS = ['calm', 'smile', 'distressed', 'worried', 'sleepy'];

const KIND = {
  adult: {
    sx: 1,
    sy: 1,
    ex: 0.17,
    ey: 0.0,
    er: 1,
    by: -0.12,
    my: 0.3,
    cheek: 0.5,
  },
  child: {
    sx: 1.03,
    sy: 1,
    ex: 0.18,
    ey: 0.04,
    er: 1.2,
    by: -0.09,
    my: 0.31,
    cheek: 0.8,
  },
  infant: {
    sx: 1.1,
    sy: 0.98,
    ex: 0.19,
    ey: 0.08,
    er: 1.45,
    by: -0.04,
    my: 0.33,
    cheek: 1,
  },
};

const SKULL_FRONT =
  'M 0 -.5 C .26 -.5 .43 -.33 .43 -.06 C .43 .12 .38 .26 .28 .36 C .2 .45 .1 .5 0 .5 C -.1 .5 -.2 .45 -.28 .36 C -.38 .26 -.43 .12 -.43 -.06 C -.43 -.33 -.26 -.5 0 -.5 Z';
const SKULL_SIDE =
  'M -.02 -.52 C .24 -.53 .42 -.38 .45 -.15 C .46 -.08 .46 -.04 .47 0 C .49 .06 .53 .12 .56 .17 C .56 .2 .5 .21 .46 .21 C .47 .24 .48 .26 .47 .28 C .46 .3 .47 .32 .45 .33 C .44 .37 .45 .41 .4 .45 C .34 .5 .22 .5 .1 .47 C -.1 .44 -.3 .42 -.43 .3 C -.49 .2 -.5 -.1 -.44 -.3 C -.36 -.45 -.2 -.52 -.02 -.52 Z';

const CAP_FRONT =
  'M -.45 -.02 C -.49 -.38 -.27 -.6 0 -.6 C .27 -.6 .49 -.38 .45 -.02 C .42 -.2 .32 -.31 .16 -.33 C .05 -.27 -.15 -.3 -.27 -.22 C -.36 -.17 -.41 -.1 -.45 -.02 Z';
const CAP_SIDE =
  'M .45 -.2 C .45 -.42 .25 -.58 -.02 -.58 C -.36 -.58 -.57 -.36 -.54 -.04 C -.52 .13 -.45 .22 -.4 .28 C -.36 .13 -.33 .0 -.22 -.06 C -.06 -.12 .2 -.15 .31 -.24 C .37 -.27 .41 -.26 .45 -.2 Z';

export function head(
  k,
  {
    x,
    y,
    angle = 0,
    facing = 1,
    yaw = 0,
    expr = 'calm',
    ch,
    kind = 'adult',
    size = 1,
  },
) {
  const S = k.S * size;
  const side = yaw >= 70;
  const three = !side && yaw >= 25;
  const P = KIND[kind];
  const sk = ch.skin;
  const ow = k.ow;
  const lw = Math.max(1, S * 0.026); // feature line width
  const Tm0 = xf({ x, y, angle, scale: S, flip: facing });
  const sxm = side ? 1 : P.sx;
  const Tm = (p) => Tm0([p[0] * sxm, p[1] * P.sy]);
  const Tn0 = xf({ x, y, angle, scale: S });
  const Tn = (p) => Tn0([p[0] * P.sx, p[1] * P.sy]);
  const hairC = ch.hair.color;
  const browC = mix(hairC, '#000000', 0.15);
  const feat = three ? 0.13 : 0; // three quarter: features slide toward the facing side

  // --- ear (behind the skull)
  const ear = (cx, cy) => {
    const poly = ellipse(Tm([cx, cy]), 0.075 * S, 0.12 * S, 20, angle);
    solid(k, [{ poly }], sk.base, { shade: 0.6, hi: 0 });
    thin(
      k,
      pathPts(
        `M ${cx - 0.01} ${cy - 0.05} Q ${cx + 0.025} ${cy} ${cx - 0.01} ${cy + 0.06}`,
        Tm,
      ),
      sk.line,
      lw * 0.6,
      0.7,
    );
  };
  if (!side) {
    if (!three) ear(-0.43, 0.06);
    ear(three ? -0.41 : 0.43, 0.06);
  }

  // --- hair behind (bun)
  const hs = ch.hair.style;
  const hairParts = [];
  const bunAt = side ? [-0.4, -0.5] : [0, -0.66];
  if (hs === 'bun') {
    hairParts.push({ poly: ellipse(Tm(bunAt), 0.2 * S, 0.19 * S, 24) });
  }
  if (hs === 'curly') {
    const n = side ? 9 : 9;
    for (let i = 0; i < n; i++) {
      const a = Math.PI * (1.08 + (0.84 * i) / (n - 1));
      const r = 0.5;
      hairParts.push({
        poly: ellipse(
          Tm([Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95 - 0.02]),
          0.17 * S,
          0.17 * S,
          16,
        ),
      });
    }
  }
  if (hairParts.length && hs === 'bun')
    solid(k, hairParts, hairC, { shade: 0.8, hi: 0, sheen: true });

  // --- skull
  const skullPts = side
    ? pathPts(SKULL_SIDE, Tm)
    : pathPts(SKULL_FRONT, (p) => Tm([p[0] * (three ? 0.95 : 1), p[1]]));
  solid(k, [{ poly: skullPts }], sk.base, { shade: 0, hi: 0, sheen: true });
  // jaw / cheek shade on the lower right, blush, chin
  blob(
    k,
    pathPts(
      'M -.3 .34 C -.1 .46 .15 .48 .3 .3 C .2 .5 -.1 .53 -.3 .34 Z',
      Tn,
      6,
    ),
    sk.line,
    0.0,
  );
  const shadeCrescent = side
    ? 'M .42 .3 C .3 .48 .05 .5 -.2 .42 C -.05 .52 .3 .55 .42 .3 Z'
    : 'M .3 -.25 C .47 -.05 .42 .28 .2 .44 C .08 .5 -.08 .5 -.2 .44 C .12 .46 .34 .3 .3 -.25 Z';
  blob(k, pathPts(shadeCrescent, Tn, 8), '#2a1a3d', 0.1);

  // --- features
  const fx = (p) => Tm([p[0] + feat, p[1]]);
  const eyeAt = (cx, cy, sq) => {
    const rx = 0.095 * P.er * sq;
    let ry = 0.068 * P.er;
    if (expr === 'distressed') ry *= 1.22;
    if (expr === 'sleepy') ry *= 0.35;
    const c = fx([cx, cy]);
    const poly = ellipse(c, rx * S * 0.9, ry * S, 22, angle);
    if (expr === 'sleepy') {
      thin(
        k,
        pathPts(
          `M ${cx - rx * 0.9} ${cy} Q ${cx} ${cy + 0.06} ${cx + rx * 0.9} ${cy}`,
          fx,
        ),
        k.theme.ol,
        lw * 1.2,
      );
      return;
    }
    blob(k, poly, '#ffffff');
    const ir = Math.min(0.062 * P.er, ry * 0.98) * S;
    const ic = fx([cx + (side ? 0.03 : three ? 0.015 : 0), cy + 0.004]);
    blob(k, ellipse(ic, ir * sq, ir, 16, angle), ch.eye);
    blob(k, ellipse(ic, ir * 0.45 * sq, ir * 0.45, 12, angle), '#120c10');
    blob(
      k,
      ellipse(
        fx([cx - 0.02 + (side ? 0.03 : 0), cy - 0.02]),
        ir * 0.28,
        ir * 0.28,
        8,
      ),
      '#ffffff',
    );
    thin(
      k,
      pathPts(
        `M ${cx - rx * 0.9} ${cy + 0.005} Q ${cx} ${cy - ry * 1.55} ${cx + rx * 0.9} ${cy + 0.005}`,
        fx,
      ),
      k.theme.ol,
      lw * 1.15,
    );
    thin(
      k,
      pathPts(
        `M ${cx - rx * 0.8} ${cy + ry * 0.7} Q ${cx} ${cy + ry * 1.2} ${cx + rx * 0.8} ${cy + ry * 0.7}`,
        fx,
      ),
      sk.line,
      lw * 0.5,
      0.6,
    );
  };
  const browAt = (cx, cy, inner, outer, arch, flip = 1) => {
    // inner = end nearest the nose
    const pIn = [cx - 0.09 * flip, cy - inner];
    const pOut = [cx + 0.1 * flip, cy - outer];
    const pm = [cx, cy - (inner + outer) / 2 - arch];
    thin(
      k,
      pathPts(
        `M ${pIn[0]} ${pIn[1]} Q ${pm[0]} ${pm[1]} ${pOut[0]} ${pOut[1]}`,
        fx,
      ),
      browC,
      lw * 1.35,
    );
  };
  const B = {
    calm: [0.005, -0.005, 0.02],
    smile: [0.0, 0.0, 0.028],
    distressed: [0.07, -0.025, 0.0],
    worried: [0.045, -0.015, 0.005],
    sleepy: [0.0, -0.01, 0.015],
  }[expr];
  const M = {
    calm: 'M -.08 .0 Q 0 .03 .08 .0',
    smile: 'M -.1 -.015 Q 0 .07 .1 -.015',
    sleepy: 'M -.06 .0 Q 0 .035 .06 .0',
    worried: 'M -.08 .03 Q -.03 -.015 0 .005 Q .03 .02 .08 -.02',
    distressed: 'O',
  }[expr];
  const mouth = (mx, my) => {
    if (M === 'O') {
      const c = fx([mx, my + 0.02]);
      blob(k, ellipse(c, 0.065 * S, 0.085 * S, 18, angle), '#6b2430');
      blob(
        k,
        ellipse(fx([mx, my + 0.065]), 0.04 * S, 0.028 * S, 12, angle),
        '#d9707a',
      );
      thin(
        k,
        pathPts(
          `M ${mx - 0.065} ${my + 0.02} C ${mx - 0.065} ${my - 0.08} ${mx + 0.065} ${my - 0.08} ${mx + 0.065} ${my + 0.02} C ${mx + 0.065} ${my + 0.11} ${mx - 0.065} ${my + 0.11} ${mx - 0.065} ${my + 0.02} Z`,
          fx,
        ),
        k.theme.ol,
        lw * 0.9,
      );
      return;
    }
    const d = M.replace(
      /(-?\d*\.\d+|-?\d+)\s+(-?\d*\.\d+|-?\d+)/g,
      (_, a, b) => `${Number(a) + mx} ${Number(b) + my}`,
    );
    thin(k, pathPts(d, fx), mix(sk.line, '#000000', 0.4), lw * 1.2);
  };

  if (side) {
    eyeAt(0.3, P.ey - 0.01, 1);
    browAt(0.3, P.by, B[0], B[1], B[2]);
    mouth(0.385, P.my - 0.015);
    // nostril and cheek
    thin(k, pathPts('M .5 .2 Q .47 .19 .455 .2', Tm), sk.line, lw * 0.7, 0.7);
    blob(
      k,
      ellipse(
        Tm([0.22, 0.17]),
        0.075 * S * P.cheek + 2,
        0.05 * S * P.cheek + 1.5,
        14,
      ),
      sk.blush,
      0.3 * P.cheek + 0.15,
    );
    // ear
    const e = ellipse(Tm([-0.06, 0.06]), 0.075 * S, 0.12 * S, 20, angle);
    solid(k, [{ poly: e }], sk.base, { shade: 0.6, hi: 0 });
    thin(
      k,
      pathPts('M -.07 .02 Q -.03 .06 -.07 .11', Tm),
      sk.line,
      lw * 0.6,
      0.7,
    );
  } else {
    const sqF = three ? 0.82 : 1; // far eye squeezed in three quarter
    eyeAt(-P.ex * (three ? 0.95 : 1), P.ey, 1);
    eyeAt(P.ex * (three ? 0.92 : 1), P.ey, sqF);
    browAt(-P.ex, P.by, B[0], B[1], B[2], -1);
    browAt(P.ex, P.by, B[0], B[1], B[2], 1);
    mouth(0, P.my);
    // nose
    const nx = three ? 0.02 : 0;
    thin(
      k,
      pathPts(
        `M ${nx - 0.01} .06 Q ${nx - 0.025} .15 ${nx - 0.035} .18 Q ${nx} .215 ${nx + 0.04} .18`,
        fx,
      ),
      sk.line,
      lw * 0.9,
      0.85,
    );
    blob(
      k,
      ellipse(fx([nx + 0.01, 0.13]), 0.02 * S, 0.035 * S, 10),
      '#ffffff',
      0.18,
    );
    const ck = 0.07 * P.cheek + 0.03;
    for (const sgn of three ? [-1] : [-1, 1])
      blob(
        k,
        ellipse(
          fx([sgn * 0.27 * (three ? 0.85 : 1), P.ey + 0.17]),
          ck * S * 1.1,
          ck * S * 0.8,
          14,
        ),
        sk.blush,
        0.32 * P.cheek + 0.12,
      );
  }

  // --- hair cap
  const cap = side ? CAP_SIDE : CAP_FRONT;
  if (hs === 'short' || hs === 'bun') {
    const poly = pathPts(
      cap,
      (p) => Tm([p[0] * (three ? 0.95 : 1) + (three ? 0.04 : 0), p[1]]),
      8,
    );
    solid(k, [{ poly }], hairC, { shade: 0.8, hi: 0, sheen: true });
    // parting / sheen line
    thin(
      k,
      pathPts(
        side ? 'M .3 -.3 Q .05 -.42 -.2 -.36' : 'M -.2 -.42 Q 0 -.5 .2 -.42',
        Tm,
      ),
      mix(hairC, '#ffffff', 0.35),
      lw * 1.1,
      0.7,
    );
  } else if (hs === 'curly') {
    const poly = pathPts(cap, (p) => Tm([p[0] * (three ? 0.95 : 1), p[1]]), 8);
    solid(k, [{ poly }, ...hairParts], hairC, {
      shade: 0.8,
      hi: 0,
      sheen: true,
    });
    for (let i = 0; i < 5; i++) {
      const c = Tm([-0.3 + i * 0.15, -0.36 - (i % 2) * 0.05]);
      thin(
        k,
        ellipse(c, 0.05 * S, 0.04 * S, 10).slice(0, 7),
        mix(hairC, '#ffffff', 0.3),
        lw * 0.7,
        0.6,
      );
    }
  } else if (hs === 'wisp') {
    const w = hairC;
    thin(
      k,
      pathPts(
        'M -.02 -.5 C -.04 -.66 .1 -.7 .14 -.6 C .16 -.54 .08 -.52 .06 -.57',
        Tm,
      ),
      w,
      lw * 1.7,
    );
    thin(
      k,
      pathPts('M -.14 -.48 C -.2 -.58 -.1 -.64 -.06 -.58', Tm),
      w,
      lw * 1.3,
    );
    thin(k, pathPts('M .12 -.48 C .2 -.55 .26 -.5 .24 -.44', Tm), w, lw * 1.3);
  }
  void smoothPoly;
}
