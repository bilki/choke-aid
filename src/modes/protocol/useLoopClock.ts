import { useEffect, useRef, useState } from 'react';

function isVisible(): boolean {
  return (
    typeof document === 'undefined' || document.visibilityState !== 'hidden'
  );
}

/** True while the page is visible. Updates on `visibilitychange`. */
export function usePageVisible(): boolean {
  const [visible, setVisible] = useState(isVisible);
  useEffect(() => {
    const on = () => setVisible(isVisible());
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);
  return visible;
}

export interface LoopClock {
  /** Nothing is scheduled while false. */
  active: boolean;
  /** Milliseconds from the previous firing (or from now) to the next one. */
  delayMs: number;
  /**
   * Changes whenever the caller's state moved, so the next firing is planned
   * again. The clock never re-plans on its own: it fires once per plan.
   */
  runKey: unknown;
  /**
   * Firings are scheduled from the previous target time, so lateness never
   * accumulates. A new `anchorKey` forgets that time and starts from now.
   */
  anchorKey: string;
  onFire: () => void;
}

/**
 * A drift free one shot clock for the hands free screens. The caller plans
 * the next firing from its state (`delayMs`) and changes `runKey` when the
 * state changed. The reducer has no timers, this hook is the only clock.
 *
 * Firings that are more than one period late (a frozen page) are not
 * replayed: the clock starts again from now. When the page is hidden nothing
 * is scheduled, and it starts again from the time the page is visible.
 */
export function useLoopClock({
  active,
  delayMs,
  runKey,
  anchorKey,
  onFire,
}: LoopClock): void {
  const fire = useRef(onFire);
  useEffect(() => {
    fire.current = onFire;
  });
  const anchor = useRef<{ key: string; at: number | null }>({
    key: anchorKey,
    at: null,
  });
  const visible = usePageVisible();

  useEffect(() => {
    if (!active || !visible) {
      anchor.current = { key: anchorKey, at: null };
      return;
    }
    if (anchor.current.key !== anchorKey) {
      anchor.current = { key: anchorKey, at: null };
    }
    const now = Date.now();
    let base = anchor.current.at ?? now;
    if (base + delayMs < now - delayMs) base = now;
    const target = base + delayMs;
    const id = setTimeout(
      () => {
        anchor.current.at = target;
        fire.current();
      },
      Math.max(0, target - now),
    );
    return () => clearTimeout(id);
    // runKey is the caller's signal that its state moved.
  }, [active, visible, delayMs, runKey, anchorKey]);
}

/**
 * A voice clip that never ends (a stuck audio element) must not stop a hands
 * free screen: after `maxMs` of `playing` the clip is stopped.
 */
export function useVoiceWatchdog(
  playing: boolean,
  partKey: string,
  maxMs: number,
  stop: () => void,
): void {
  const stopRef = useRef(stop);
  useEffect(() => {
    stopRef.current = stop;
  });
  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => stopRef.current(), maxMs);
    return () => clearTimeout(id);
  }, [playing, partKey, maxMs]);
}
