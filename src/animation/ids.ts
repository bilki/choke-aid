/**
 * Ids of the first aid animations a protocol node can show. Each protocol
 * node names one in its `animation` field. The animation component itself is
 * implemented separately; `none` means nothing fits the node.
 */
export const ANIMATION_IDS = [
  'check-response',
  'check-breathing',
  'cough-encourage',
  'call-emergency',
  'back-blows-child',
  'back-blows-infant',
  'abdominal-thrusts',
  'chest-thrusts-adult',
  'chest-thrusts-infant',
  'look-in-mouth',
  'lay-on-back',
  'cpr-compressions-adult',
  'cpr-compressions-child',
  'cpr-compressions-infant',
  'rescue-breaths',
  'recovered',
  'help-arrives',
  'none',
] as const;

export type AnimationId = (typeof ANIMATION_IDS)[number];
