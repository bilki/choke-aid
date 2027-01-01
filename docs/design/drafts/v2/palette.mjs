// v2 figure kit: skin tones, characters and themes. Original colours.
import { mix } from './geom.mjs';

const skin = (base, lineTo = '#4a2418') => ({
  base,
  line: mix(base, lineTo, 0.55),
  deep: mix(base, lineTo, 0.22),
  light: mix(base, '#ffffff', 0.3),
  blush: mix(base, '#d8484e', 0.35),
});

export const SKIN = {
  light: skin('#f4c9a6'),
  olive: skin('#dfaa7e'),
  medium: skin('#c68a5e'),
  deep: skin('#8a583a', '#2a120a'),
};

// Same four characters are reused in every frame.
export const CHARS = {
  maya: {
    name: 'Maya (adult rescuer)',
    kind: 'adult',
    skin: SKIN.medium,
    hair: { style: 'bun', color: '#2d1f2e' },
    eye: '#2f2019',
    top: '#2f9e91',
    topTrim: '#237a70',
    pants: '#3b4a70',
    shoe: '#f3f6fc',
    sole: '#b5c1dc',
    lace: '#2f9e91',
  },
  tom: {
    name: 'Tom (adult casualty)',
    kind: 'adult',
    skin: SKIN.light,
    hair: { style: 'short', color: '#6a4631' },
    eye: '#3f6a8f',
    top: '#eaa93e',
    topTrim: '#c4851f',
    pants: '#5576a9',
    shoe: '#7b5137',
    sole: '#3a2a20',
    lace: '#d9c2a4',
  },
  noa: {
    name: 'Noa (child)',
    kind: 'child',
    skin: SKIN.deep,
    hair: { style: 'curly', color: '#1b1620' },
    eye: '#24160f',
    top: '#8d7bd6',
    topTrim: '#6a58b5',
    pants: '#c9a56b',
    shoe: '#3f86d6',
    sole: '#f3f6fc',
    lace: '#f3f6fc',
  },
  bebe: {
    name: 'Bebe (infant)',
    kind: 'infant',
    skin: SKIN.olive,
    hair: { style: 'wisp', color: '#5a3b2a' },
    eye: '#3a2a22',
    top: '#f6dc7c',
    topTrim: '#dcb94a',
    pants: '#f6dc7c',
    shoe: '#cdeee2',
    sole: '#8cc9b4',
    lace: '#8cc9b4',
  },
};

export const THEMES = {
  light: {
    name: 'light',
    ol: '#1f2a44',
    halo: null,
    bg: '#eaf0fb',
    ground: '#d6dff2',
    strip: '#dfe7f7',
    text: '#1f2a44',
    shadowColor: '#1f2a44',
    shadowOp: 0.22,
  },
  // Dark: same dark outline plus a light rim so shoes and trousers never vanish.
  dark: {
    name: 'dark',
    ol: '#1f2a44',
    halo: '#dfe8fb',
    bg: '#0f1626',
    ground: '#18223a',
    strip: '#0a101d',
    text: '#e6ecfb',
    shadowColor: '#000000',
    shadowOp: 0.5,
  },
};

export const SHADE = '#2a1a3d';
