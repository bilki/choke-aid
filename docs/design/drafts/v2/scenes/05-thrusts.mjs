// Frame 5: infant chest thrusts. Baby face up along the thighs, head supported
// and lower than the chest, two thumbs on the lower breastbone with the fingers
// wrapped round the chest.
import { figure } from '../figure.mjs';
import { add, mul, dir } from '../geom.mjs';
import { SKIN } from '../palette.mjs';
import { topChest } from '../holds.mjs';
import { forceArrow, ghost } from '../scene.mjs';
import { solveHand } from './hold.mjs';
import { newScene, chair, mayaPose, MAYA, BEBE, SB } from './common.mjs';
import { babySupine } from './baby.mjs';
import { makeKit } from '../draw.mjs';

export const THUMB_TIP = [0.47, 0.4];

export function build(theme) {
  const { ctx, kA, kB } = newScene(theme);
  const layers = [];
  const flush = () => layers.push(ctx.flush());
  chair(kA, theme);
  const baby = babySupine(kB, { hip: [262, 336], spine: 21 });
  const su = dir(baby.spine);
  const nUp = [su[1], -su[0]];
  // sternum: lower half of the breastbone, on the skin
  const chest = add(
    add(baby.hip, mul(su, 0.66 * 1.5 * SB)),
    mul(nUp, 0.46 * SB),
  );
  const arm = (wrist, rel) => ({
    wrist,
    bend: 'back',
    hand: { pose: 'open', rel, flipY: true },
  });
  const { wrist, rel } = solveHand(theme, arm, chest, 78, THUMB_TIP, {
    flipY: true,
  });
  // head rests in the far hand
  const headC = add(baby.hip, mul(su, (1.5 + 0.58) * SB));
  const pose = mayaPose(
    {
      far: {
        wrist: [350, 420],
        bend: [-0.3, 1],
        hand: { pose: 'flat', rel: -38 },
        skip: true,
      },
      near: arm(wrist, rel),
    },
    {
      mid: () => {
        flush();
        figure(kA, MAYA, pose, { view: 'side', only: ['far'] });
        figure(kB, BEBE, baby, { view: 'side' });
        flush();
      },
    },
  );
  figure(kA, MAYA, pose, { view: 'side' });
  flush();
  // ghost: the hand one step up (start of the push)
  const up = add(mul(nUp, 34), [14, 0]);
  const gp = mayaPose({ near: arm(add(wrist, up), rel) });
  figure(kA, MAYA, gp, { view: 'side', only: ['near'] });
  const gh = ghost(ctx.flush());
  const arrow = forceArrow(
    [
      add(chest, add(mul(nUp, 118), [48, 0])),
      add(chest, add(mul(nUp, 34), [8, 0])),
    ],
    { w: 14, head: 1.9, theme },
  );
  // inset: top view of the chest with two thumbs
  const kI = makeKit(ctx, 150);
  topChest(kI, {
    x: 0,
    y: 22,
    size: 0.78,
    top: BEBE.top,
    trim: BEBE.topTrim,
    skin: BEBE.skin,
    theme,
  });
  const custom = ctx.flush();
  void SKIN;
  return {
    defs: ctx.defsSvg(),
    main: layers.join(''),
    over: gh + arrow,
    number: 5,
    ring: chest,
    inset: { cx: 650, cy: 160, r: 120, custom },
    caption: {
      en: 'Face up. Two thumbs on the lower breastbone.',
      es: 'Boca arriba. Dos pulgares en el esternón inferior.',
    },
    groundY: 900,
  };
}
