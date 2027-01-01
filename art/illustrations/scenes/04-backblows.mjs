// Frame 4: infant back blows. Heel of the free hand between the shoulder blades.
import { forearmHold, solveHeel, backPoint } from './hold.mjs';
import { forceArrow } from '../scene.mjs';

export function build(theme) {
  let target;
  let ghostSpec;
  const h = forearmHold(theme, {
    near: ({ kB, baby }) => {
      target = backPoint(kB, baby, 0.72, 0.38);
      const arm = (wrist, rel) => ({
        wrist,
        bend: [-0.5, 1],
        hand: { pose: 'heelside', rel, size: 1.25 },
      });
      const { wrist, rel } = solveHeel(theme, arm, target, -28, 1.25);
      ghostSpec = {
        wrist: [wrist[0] + 70, wrist[1] - 105],
        bend: [-0.5, 1],
        hand: { pose: 'heelside', rel: rel + 8, size: 1.25 },
      };
      return arm(wrist, rel);
    },
  });
  h.run();
  const gh = h.ghost(ghostSpec);
  const [tx, ty] = target;
  const arrow = forceArrow(
    [
      [tx + 48, ty - 118],
      [tx + 8, ty - 40],
    ],
    { w: 14, head: 1.9, theme },
  );
  return {
    defs: h.ctx.defsSvg(),
    main: h.layers.join(''),
    over: gh + arrow,
    number: 4,
    ring: [tx, ty],
    inset: {
      cx: 660,
      cy: 165,
      r: 120,
      z: 1.75,
      f: [tx + 30, ty - 22],
      extra: arrow,
    },
    caption: {
      en: '5 firm blows between the shoulder blades.',
      es: 'Hasta 5 golpes secos entre los omóplatos.',
    },
    groundY: 900,
  };
}
