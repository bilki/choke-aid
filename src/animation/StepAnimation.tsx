import './animation.css';
import { useT } from '../i18n/useT';
import type { TranslationKey } from '../i18n/dictionary';
import type { AnimationId } from '../illustrations/ids';
import { SCENES } from './scenes';
import { useReducedMotion } from './useReducedMotion';

export interface StepAnimationProps {
  id: AnimationId | string;
  /** Overrides the prefers-reduced-motion media query (mainly for tests). */
  reducedMotion?: boolean;
  /** Freezes the animation on its current frame. */
  paused?: boolean;
  className?: string;
}

function isSceneId(id: string): id is keyof typeof SCENES {
  return Object.prototype.hasOwnProperty.call(SCENES, id);
}

/**
 * Looping vector illustration of a protocol step. With reduced motion it is a
 * still pose; arrows are drawn in both modes so motion is never the only cue.
 * Renders nothing for `none` or an unknown id.
 */
export function StepAnimation({
  id,
  reducedMotion,
  paused = false,
  className = '',
}: StepAnimationProps) {
  const t = useT();
  const mediaReduced = useReducedMotion();
  if (!isSceneId(id)) return null;
  const Scene = SCENES[id];
  const animated = !(reducedMotion ?? mediaReduced);
  const classes = [
    'step-animation',
    animated ? 'sa-animated' : 'sa-static',
    paused ? 'sa-paused' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <svg
      className={classes}
      viewBox="0 0 200 140"
      role="img"
      aria-label={t(`anim-${id}` as TranslationKey)}
      focusable="false"
      data-animation={id}
    >
      <Scene />
    </svg>
  );
}
