// Frame 6: infant CPR. Baby on a firm flat table, head neutral and toward the
// rescuer, two thumbs on the lower breastbone, fingers wrapped round the chest,
// about one third of the chest depth.
import { figure, standHip } from '../figure.mjs';
import { add, mul, dir, mix } from '../geom.mjs';
import { topChest } from '../holds.mjs';
import { forceArrow, RED } from '../scene.mjs';
import { solveHand } from './hold.mjs';
import { THUMB_TIP } from './05-thrusts.mjs';
import { newScene, mayaPose, MAYA, BEBE, SB, SA } from './common.mjs';
import { babySupine } from './baby.mjs';
import { makeKit, solid, thin, floorShadow } from '../draw.mjs';

const TABLE_Y = 452;

function table(k, theme) {
  const wood = theme.name === 'dark' ? '#b98a5a' : '#c99a64';
  const rect = (x, y, w, h, r = 5) => [
    [x + r, y],
    [x + w - r, y],
    [x + w, y + r],
    [x + w, y + h - r],
    [x + w - r, y + h],
    [x + r, y + h],
    [x, y + h - r],
    [x, y + r],
  ];
  solid(
    k,
    [{ poly: rect(330, TABLE_Y + 24, 460, 120, 4) }],
    mix(wood, '#000000', 0.25),
    { shade: 0, hi: 0 },
  );
  solid(k, [{ poly: rect(316, TABLE_Y, 490, 28, 9) }], wood, {
    shade: 0,
    hi: 0,
    sheen: true,
  });
  thin(
    k,
    [
      [330, TABLE_Y + 4],
      [790, TABLE_Y + 4],
    ],
    '#ffffff',
    1.6,
    0.4,
  );
}

export function build(theme) {
  const { ctx, kA, kB } = newScene(theme);
  const layers = [];
  const flush = () => layers.push(ctx.flush());
  table(kA, theme);
  flush();
  const baby = babySupine(kB, {
    hip: [600, TABLE_Y - 37],
    spine: 180,
    dirX: -1,
    expr: 'calm',
  });
  baby.legs.near.ankle = [600 + SB * 0.95, TABLE_Y - 37 - 0.3 * SB];
  baby.legs.far.ankle = [600 + SB * 1.05, TABLE_Y - 37 - 0.2 * SB];
  const su = dir(baby.spine);
  const nUp = [0, -1];
  const chest = add(
    add(baby.hip, mul(su, 0.66 * 1.5 * SB)),
    mul(nUp, 0.46 * SB),
  );
  const hip = [300, TABLE_Y];
  const base = (arms) =>
    mayaPose(arms, {
      hip,
      spine: -66,
      legs: {
        near: { ankle: [hip[0] + 4, hip[1] + 370], bend: 'front', foot: 0 },
        far: { ankle: [hip[0] - 10, hip[1] + 370], bend: 'front', foot: 0 },
      },
      head: { expr: 'calm', tilt: 14 },
    });
  const arm = (wrist, rel) => ({
    wrist,
    bend: 'back',
    hand: { pose: 'open', rel },
  });
  const { wrist, rel } = solveHand(theme, arm, chest, 96, THUMB_TIP, {
    poseOf: (near) => base({ near }),
  });
  const pose = base({
    near: arm(wrist, rel),
    far: { ...arm(add(wrist, [7, 3]), rel), behind: false },
  });
  pose.mid = () => {
    flush();
    figure(kB, BEBE, baby, { view: 'side' });
    flush();
  };
  figure(kA, MAYA, pose, { view: 'side' });
  flush();
  const arrow = forceArrow([add(chest, [12, -128]), add(chest, [5, -40])], {
    w: 14,
    head: 1.9,
    theme,
  });
  // depth gauge: side profile of the chest, the top third pressed down
  const gx = 700;
  const gy = 300;
  const edge = theme.name === 'dark' ? '#ffffff' : '#1f2a44';
  const gauge =
    `<g><rect x="${gx}" y="${gy}" width="78" height="66" rx="14" fill="${BEBE.top}" stroke="${edge}" stroke-width="3"/>` +
    `<rect x="${gx + 3}" y="${gy + 3}" width="72" height="20" rx="9" fill="${RED}" fill-opacity="0.32"/>` +
    `<path d="M ${gx - 6} ${gy + 22} L ${gx + 84} ${gy + 22}" stroke="${RED}" stroke-width="3.2" stroke-dasharray="7 5"/>` +
    `<path d="M ${gx + 39} ${gy - 34} L ${gx + 39} ${gy + 8}" stroke="#fff" stroke-width="13" stroke-linecap="round"/>` +
    `<path d="M ${gx + 39} ${gy - 34} L ${gx + 39} ${gy + 8}" stroke="${RED}" stroke-width="7" stroke-linecap="round"/>` +
    `<path d="M ${gx + 27} ${gy + 2} L ${gx + 39} ${gy + 20} L ${gx + 51} ${gy + 2} Z" fill="${RED}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></g>`;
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
  void standHip;
  void SA;
  void floorShadow;
  return {
    defs: ctx.defsSvg(),
    main: layers.join(''),
    over: arrow + gauge,
    number: 6,
    ring: chest,
    inset: { cx: 640, cy: 150, r: 118, custom },
    caption: {
      en: '30 pushes, two thumbs on the lower breastbone.',
      es: '30 compresiones con los pulgares en la mitad inferior del esternón.',
    },
    groundY: 900,
  };
}
