import { useEffect, useState } from 'react';

/** Milliseconds until the next local midnight (at least 1 s, so it never spins). */
export function msUntilMidnight(now: Date): number {
  const next = new Date(now);
  next.setHours(24, 0, 0, 0);
  return Math.max(1000, next.getTime() - now.getTime());
}

/**
 * Current date, refreshed when the page comes back (visibilitychange, focus,
 * pageshow) and at the next local midnight, so values derived from the date
 * such as an age band never go stale in a long open page. Passing `fixed`
 * returns it unchanged (used by tests).
 */
export function useNow(fixed?: Date): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    if (fixed) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const refresh = () => {
      const current = new Date();
      setNow(current);
      clearTimeout(timer);
      timer = setTimeout(refresh, msUntilMidnight(current));
    };
    const onVisibility = () => {
      if (document.visibilityState !== 'hidden') refresh();
    };
    refresh();
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', refresh);
    window.addEventListener('pageshow', refresh);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', refresh);
      window.removeEventListener('pageshow', refresh);
    };
  }, [fixed]);
  return fixed ?? now;
}
