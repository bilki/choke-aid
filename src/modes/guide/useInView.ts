import { useEffect, useState, type RefObject } from 'react';

/** True when the browser can tell us what is on screen. */
export function canObserve(): boolean {
  return typeof IntersectionObserver !== 'undefined';
}

/**
 * Watches every `[data-reveal]` element under the root. It only toggles two
 * classes, no layout work:
 * - `is-in`: added once the element was on screen (or scrolled past). Drives
 *   the staggered reveal.
 * - `is-live`: on while the element is on screen. Looping art pauses without it.
 * Also pauses all looping art while the tab is hidden (`guide-hidden` on root).
 * Returns false (and does nothing) when there is no IntersectionObserver or
 * when `enabled` is false, so the CSS leaves everything visible and running.
 * The initial value is already true when it can observe, so the hidden start
 * state is on the first paint and content does not flash before it hides.
 */
export function useInView(
  rootRef: RefObject<HTMLElement | null>,
  enabled: boolean,
  dep: unknown,
): boolean {
  const [active, setActive] = useState(() => enabled && canObserve());

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !enabled || !canObserve()) {
      setActive(false);
      return;
    }
    setActive(true);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const el = e.target as HTMLElement;
          el.classList.toggle('is-live', e.isIntersecting);
          if (e.isIntersecting || e.boundingClientRect.top < 0) {
            el.classList.add('is-in');
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    );
    root
      .querySelectorAll<HTMLElement>('[data-reveal]')
      .forEach((el) => io.observe(el));
    const onVisibility = () =>
      root.classList.toggle('guide-hidden', document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      root.classList.remove('guide-hidden');
    };
  }, [rootRef, enabled, dep]);

  return active;
}
