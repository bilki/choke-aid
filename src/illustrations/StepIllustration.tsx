import { useT } from '../i18n/useT';
import type { TranslationKey } from '../i18n/dictionary';
import { artFor, type ArtQuery } from './frames';

/**
 * Static storyboard frame of a protocol step. Renders nothing when there is no
 * accurate art (a fallback) or the file is missing, so there is never a broken
 * image or an empty box.
 *
 * Accessibility: the frame is content, not decoration. The step text says what
 * to do, the alt text, keyed by frame, says what the drawing shows (hand position, body
 * position), which the text does not always spell out. The art has no text in
 * it. The dark file is chosen by the browser through prefers-color-scheme.
 */
export function StepIllustration({
  className = '',
  lazy = false,
  ...query
}: ArtQuery & { className?: string; lazy?: boolean }) {
  const t = useT();
  const art = artFor(query);
  if (!art) return null;
  return (
    <picture
      className={`step-illustration ${className}`.trim()}
      data-frame={art.frame}
    >
      <source srcSet={art.dark} media="(prefers-color-scheme: dark)" />
      <img
        src={art.light}
        alt={t(`frame-${art.frame}` as TranslationKey)}
        width={800}
        height={600}
        decoding="async"
        loading={lazy ? 'lazy' : undefined}
        draggable={false}
      />
    </picture>
  );
}
