// Magnifier art for frame 8: the fist against the belly, drawn large in circle
// local coordinates (origin = circle centre). Side view of Tom's belly on the
// left, Maya's forearms arriving from the left, the fist with its thumb side
// against the belly and the other hand over the fist. Landmarks: breastbone
// tip (white dot), navel (dark dot), red bracket for "well below the
// breastbone".
import { makeKit, solid, thin, blob } from '../draw.mjs';
import { hand } from '../hand.mjs';
import { smoothPoly, roundPoly, ribbon, ellipse } from '../geom.mjs';
import { RED } from '../scene.mjs';
import { CHARS } from '../palette.mjs';

export function fistInset(ctx, theme, { fistAngle = -90 } = {}) {
  const S = 104;
  const k = makeKit(ctx, S);
  const tom = CHARS.tom;
  const maya = CHARS.maya;
  const ink = theme.name === 'dark' ? '#ffffff' : '#1f2a44';
  // jeans under the shirt
  solid(
    k,
    [
      {
        poly: smoothPoly(
          [
            [-150, 84],
            [22, 84],
            [24, 150],
            [-150, 150],
          ],
          1,
        ),
      },
    ],
    tom.pants,
    { shade: 0, hi: 0, sheen: true },
  );
  // shirt: the belly profile bulges slightly toward the right
  const belly = smoothPoly(
    [
      [-150, -150],
      [6, -150],
      [10, -100],
      [16, -50],
      [24, 0],
      [30, 50],
      [28, 92],
      [-150, 92],
    ],
    3,
  );
  solid(k, [{ poly: belly }], tom.top, { shade: 0, hi: 0, sheen: true });
  thin(
    k,
    [
      [-150, 88],
      [28, 88],
    ],
    tom.topTrim,
    4,
    0.9,
  );
  // costal margin, converging on the breastbone tip
  thin(
    k,
    [
      [-60, -120],
      [-22, -96],
      [12, -76],
    ],
    tom.topTrim,
    3,
    0.55,
  );
  thin(
    k,
    [
      [12, -76],
      [6, -118],
    ],
    tom.topTrim,
    3,
    0.55,
  );
  const dot = (p, r, fill) =>
    blob(k, ellipse(p, r, r, 20), fill) ||
    thin(k, ellipse(p, r, r, 20).concat([ellipse(p, r, r, 20)[0]]), ink, 2.4);
  dot([14, -76], 7, '#ffffff');
  dot([29, 70], 5, tom.topTrim);
  // forearms: both arrive from the left and cross the belly
  const arm = (a, b, r0, r1) => {
    const rb = ribbon(roundPoly([a, b], 1, 4), [
      [0, r0],
      [1, r1],
    ]);
    return { poly: rb.poly, rb };
  };
  const fistC = [50, -2];
  // lower forearm ends at the fist; the fist stands on it, thumb side to the belly
  const low = arm([-150, 44], [fistC[0] - 6, fistC[1] + 26], 21, 17);
  solid(k, [low], maya.skin.base, { shade: 1 });
  hand(k, {
    pose: 'fist',
    x: fistC[0],
    y: fistC[1] + 22,
    angle: fistAngle,
    size: 1.7,
    flipY: true,
    skin: maya.skin,
  });
  // the other hand grasps the fist from above, its forearm arriving from the left
  const up = arm([-150, -44], [fistC[0] - 22, fistC[1] - 14], 19, 14);
  solid(k, [up], maya.skin.base, { shade: 1 });
  hand(k, {
    pose: 'flat',
    x: fistC[0] - 22,
    y: fistC[1] - 14,
    angle: 34,
    size: 1.3,
    flipY: false,
    skin: maya.skin,
  });
  // bracket: fist well below the breastbone, above the navel
  const bx = 96;
  k.ctx.body.push(
    `<path d="M ${bx} -76 L ${bx} 70" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none"/>` +
      `<path d="M ${bx} -76 L ${bx} 70" stroke="${RED}" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round" fill="none"/>` +
      `<path d="M ${bx - 8} -76 L ${bx + 8} -76 M ${bx - 8} 70 L ${bx + 8} 70" stroke="${RED}" stroke-width="4" stroke-linecap="round"/>`,
  );
  void dot;
  return ctx.flush();
}
