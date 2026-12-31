import { useEffect } from 'react';

/** The emergency red of the protocol bar (docs/design/palette.md). */
export const EMERGENCY_COLOR = '#b00020';

/**
 * Colours the browser UI (Android address bar, installed app status bar) red
 * while the protocol is on screen, so it continues the emergency bar. The
 * per scheme colours of index.html come back on every other screen.
 */
export function useThemeColor(emergency: boolean) {
  useEffect(() => {
    if (!emergency) return;
    const metas = [
      ...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]'),
    ];
    const saved = metas.map((m) => m.content);
    for (const m of metas) m.content = EMERGENCY_COLOR;
    return () => metas.forEach((m, i) => (m.content = saved[i]));
  }, [emergency]);
}
