// Frame 3: infant forearm hold. Baby face down along the forearm resting on the
// thigh, head lower than the chest, jaw held between thumb and fingers.
import { forearmHold } from './hold.mjs';
import { forceArrow } from '../scene.mjs';
import { MAYA, BEBE } from './common.mjs';
import { jawInset } from './inset-jaw.mjs';

export function build(theme) {
  const h = forearmHold(theme, {
    near: () => ({
      wrist: [262, 414],
      bend: 'back',
      hand: { pose: 'flat', rel: -70 },
    }),
  });
  h.run();
  const hc = h.bh.hc;
  const jaw = h.bh.T([0.7, 0.3]);
  const lvl = '#e03a2f';
  // dashed level line at chest height and a red arrow down to the head
  const x = 548;
  const yChest = hc[1] - 44;
  const y0 = yChest;
  const y1 = hc[1] + 6;
  const guide =
    `<path d="M ${x - 150} ${y0} L ${x + 22} ${y0}" stroke="${theme.name === 'dark' ? '#ffd9d5' : '#b3261e'}" stroke-width="3" stroke-dasharray="9 7" stroke-linecap="round"/>` +
    forceArrow(
      [
        [x, y0 + 4],
        [x, y1],
      ],
      { w: 11, head: 2.0, theme },
    );
  const custom = jawInset(h.ctx, theme);
  void MAYA;
  void BEBE;
  void lvl;
  return {
    defs: h.ctx.defsSvg(),
    main: h.layers.join(''),
    over: guide,
    number: 3,
    ring: jaw,
    inset: { cx: 650, cy: 160, r: 118, custom },
    caption: {
      en: 'Face down, head lower. Support the jaw.',
      es: 'Boca abajo, cabeza más baja. Sujeta la cabeza.',
    },
    groundY: 900,
  };
}
