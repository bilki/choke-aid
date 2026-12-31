import { useEffect } from 'react';

interface Sentinel extends EventTarget {
  released: boolean;
  release(): Promise<void>;
}

interface WakeLockApi {
  request(type: 'screen'): Promise<Sentinel>;
}

/**
 * Keeps the screen awake while `active` (the whole protocol run). Requests the
 * Screen Wake Lock, asks again when the page becomes visible and the lock was
 * released (the browser drops it when the page is hidden), and releases it on
 * cleanup. Unsupported browsers and every error are ignored: the lock is a
 * convenience, never a requirement. Supported in Chrome and Edge on Android
 * and in Safari from iOS 16.4.
 */
export function useWakeLock(active: boolean): void {
  useEffect(() => {
    if (!active) return;
    let sentinel: Sentinel | null = null;
    let alive = true;

    const acquire = async () => {
      try {
        const api = (navigator as unknown as { wakeLock?: WakeLockApi })
          .wakeLock;
        if (!api || typeof api.request !== 'function') return;
        const next = await api.request('screen');
        if (!alive) {
          void next.release().catch(() => {});
          return;
        }
        sentinel = next;
      } catch {
        // Denied, low battery, unsupported: carry on without it.
      }
    };

    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      if (!sentinel || sentinel.released) void acquire();
    };

    void acquire();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      alive = false;
      document.removeEventListener('visibilitychange', onVisible);
      const s = sentinel;
      sentinel = null;
      if (s && !s.released) {
        try {
          void s.release().catch(() => {});
        } catch {
          // Ignore.
        }
      }
    };
  }, [active]);
}
