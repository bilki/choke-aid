// Magnifier art for frames 3 and 4: a clean close-up of the jaw hold. One
// simplified baby head in profile (same kit head as the main scene), the hand
// cradling the jaw with the thumb on one cheek and the fingers on the other,
// the throat left free. Drawn in circle-local coordinates (origin = circle centre).
import { makeKit, solid, blob } from '../draw.mjs';
import { head } from '../head.mjs';
import { hand } from '../hand.mjs';
import { roundPoly, ribbon, ellipse, add, mul, dir } from '../geom.mjs';
import { BEBE, MAYA } from './common.mjs';

export function jawInset(ctx, theme) {
  const S = 104;
  const k = makeKit(ctx, S);
  const A = 12;
  const c = [40, -38];
  // baby body leaving up and to the left behind the head: neck and shoulder
  const back = dir(190);
  const neckA = add(c, mul(back, 0.2 * S));
  const neckB = add(c, mul(back, 0.95 * S));
  const nr = ribbon(roundPoly([neckA, neckB], 1, 4), [
    [0, 0.2 * S],
    [1, 0.3 * S],
  ]);
  solid(k, [{ poly: nr.poly, rb: nr }], BEBE.skin.base, { shade: 1 });
  const sh = ribbon(
    roundPoly([add(c, mul(back, 0.85 * S)), add(c, mul(back, 1.7 * S))], 1, 4),
    [
      [0, 0.5 * S],
      [1, 0.6 * S],
    ],
  );
  solid(k, [{ poly: sh.poly, rb: sh }], BEBE.top, { shade: 1, sheen: true });
  head(k, {
    x: c[0],
    y: c[1],
    angle: A,
    facing: 1,
    yaw: 90,
    expr: 'worried',
    ch: BEBE,
    kind: 'infant',
    size: S / k.S,
  });
  // forearm arriving from the lower left, hand in a C round the jaw
  const wr = [-34, 34];
  const el = add(wr, [-120, 70]);
  const fa = ribbon(roundPoly([wr, el], 1, 4), [
    [0, 0.2 * S],
    [1, 0.24 * S],
  ]);
  solid(k, [{ poly: fa.poly, rb: fa }], MAYA.skin.base, { shade: 1 });
  hand(k, {
    pose: 'jaw',
    x: wr[0],
    y: wr[1],
    angle: -42,
    size: 1.1,
    flipY: false,
    skin: MAYA.skin,
    join: [{ poly: fa.poly, rb: fa }],
  });
  void blob;
  void ellipse;
  void theme;
  return `<g transform="translate(-16 30)">${ctx.flush()}</g>`;
}
