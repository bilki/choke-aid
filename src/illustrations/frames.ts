import type { Country } from '../domain/countries';
import type { ProtocolAgeGroup } from '../data/schema';
import type { AnimationId } from './ids';

/**
 * Static illustration frames. The art is the text-free v2 storyboard set
 * (art/illustrations), built into src/assets/illustrations by
 * `npm run illustrations`. Every frame is a placeholder until an illustrator
 * redraws it and a clinician reviews it (docs/design/illustrations.md).
 */
export const FRAME_KEYS = [
  'check',
  'call',
  'forearm',
  'back-blows-infant',
  'chest-thrusts-infant',
  'cpr-infant',
  'back-blows-child',
  'abdominal-thrusts',
  'cpr-adult',
  'lower',
  'repeat',
] as const;
export type FrameKey = (typeof FRAME_KEYS)[number];

export type Theme = 'light' | 'dark';

/** Where in a node the art is shown. `setup` is a positioning step of a maneuver action. */
export type ArtRole = 'step' | 'setup' | 'action';

export type FrameResult =
  | { kind: 'frame'; frame: FrameKey }
  /** No accurate art: the UI shows nothing or a neutral plate. */
  | { kind: 'fallback'; reason: string };

export interface ArtQuery {
  animation: AnimationId;
  band: ProtocolAgeGroup;
  country: Country;
  /** Node id, for the few nodes whose text does not match the art of their animation id. */
  nodeId?: string;
  role?: ArtRole;
}

const fallback = (reason: string): FrameResult => ({
  kind: 'fallback',
  reason,
});
const frame = (f: FrameKey): FrameResult => ({ kind: 'frame', frame: f });

/**
 * Nodes whose text is about the person lying on their back (alone, look in
 * the mouth, airway, breaths). They take the supine CPR frame of their band.
 */
const SUPINE_NODES = new Set([
  'u-alone',
  'u-look',
  'u-airway',
  'u-airway5',
  'u-breaths',
  'u-breaths5',
]);

/** The supine frame for a band: a baby on a flat surface, or an adult on the floor (also used for a child). */
const supine = (band: ProtocolAgeGroup): FrameResult =>
  frame(band === 'infant' ? 'cpr-infant' : 'cpr-adult');

/**
 * Picks the frame for a node, action, setup step or breath phase. Returns a
 * fallback (with the reason) when no accurate art exists. Country is part of
 * the key for future regional art; today no frame differs by country because
 * the art carries no numbers, durations or emergency numbers.
 */
export function resolveFrame(q: ArtQuery): FrameResult {
  if (q.nodeId && SUPINE_NODES.has(q.nodeId)) return supine(q.band);
  switch (q.animation) {
    case 'none':
      return fallback('Node has no art');
    case 'check-response':
    case 'check-breathing':
      return frame('check');
    case 'cough-encourage':
      return frame('check');
    case 'call-emergency':
      return frame('call');
    case 'back-blows-infant':
      return frame(q.role === 'setup' ? 'forearm' : 'back-blows-infant');
    case 'back-blows-child':
      return frame('back-blows-child');
    case 'abdominal-thrusts':
      return frame('abdominal-thrusts');
    case 'chest-thrusts-infant':
      return frame('chest-thrusts-infant');
    case 'chest-thrusts-adult':
      return fallback(
        'Chest thrusts for late pregnancy or a belly that cannot be reached are only an optional variant in the v2 notes, not drawn',
      );
    case 'lay-on-back':
      return q.band === 'older' ? frame('lower') : supine(q.band);
    case 'cpr-compressions-infant':
      return frame('cpr-infant');
    case 'cpr-compressions-child':
    case 'cpr-compressions-adult':
      return frame('cpr-adult');
    case 'look-in-mouth':
    case 'rescue-breaths':
      return supine(q.band);
    case 'recovered':
      return fallback('No frame for a recovered person');
    case 'help-arrives':
      return frame('call');
  }
}

const urls = import.meta.glob('../assets/illustrations/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

/** URL of a frame asset, or undefined when the file is missing from the bundle. */
export function frameUrl(key: FrameKey, theme: Theme): string | undefined {
  return urls[`../assets/illustrations/${key}-${theme}.webp`];
}

export interface Art {
  frame: FrameKey;
  light: string;
  dark: string;
}

/**
 * The frame to show for a query, or null when there is a fallback or the
 * file is missing from the bundle. The one check shared by the renderer and
 * the layout that decides whether to reserve a media box.
 */
export function artFor(q: ArtQuery): Art | null {
  const result = resolveFrame(q);
  if (result.kind === 'fallback') return null;
  const light = frameUrl(result.frame, 'light');
  if (!light) return null;
  return {
    frame: result.frame,
    light,
    dark: frameUrl(result.frame, 'dark') ?? light,
  };
}
