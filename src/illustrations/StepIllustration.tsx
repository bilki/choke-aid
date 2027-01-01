import { useT } from '../i18n/useT';
import type { TranslationKey } from '../i18n/dictionary';
import { frameUrl, resolveFrame, type ArtQuery } from './frames';

/**
 * Static storyboard frame of a protocol step. Renders nothing when there is no
 * accurate art (a fallback) or the file is missing, so there is never a broken
 * image or an empty box.
 *
 * Accessibility: the frame is content, not decoration. The step text says what
 * to do, the alt text says what the drawing shows (hand position, body
 * position), which the text does not always spell out. The art has no text in
 * it. The dark file is chosen by the browser through prefers-color-scheme.
 */
export function StepIllustration({
  className = '',
  lazy = false,
  ...query
}: ArtQuery & { className?: string; lazy?: boolean }) {
  const t = useT();
  const result = resolveFrame(query);
  if (result.kind === 'fallback') return null;
  const light = frameUrl(result.frame, 'light');
  if (!light) return null;
  const dark = frameUrl(result.frame, 'dark') ?? light;
  return (
    <picture
      className={`step-illustration ${className}`.trim()}
      data-frame={result.frame}
    >
      <source srcSet={dark} media="(prefers-color-scheme: dark)" />
      <img
        src={light}
        alt={t(`anim-${query.animation}` as TranslationKey)}
        width={800}
        height={600}
        decoding="async"
        loading={lazy ? 'lazy' : undefined}
        draggable={false}
      />
    </picture>
  );
}
