export const MUTE_KEY = 'choke-aid:v1:audio-muted';

/** Persisted voice mute flag. Storage errors read as "not muted". */
export function readMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function writeMuted(muted: boolean): void {
  try {
    if (muted) localStorage.setItem(MUTE_KEY, '1');
    else localStorage.removeItem(MUTE_KEY);
  } catch {
    // Storage unavailable: the choice only lasts for this session.
  }
}
