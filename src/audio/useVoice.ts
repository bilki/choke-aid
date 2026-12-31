import { useEffect, useSyncExternalStore } from 'react';
import { getVoicePlayer } from './voice';

/**
 * Voice for the current step. Plays whenever `stepKey` changes, as soon as a
 * user gesture (the Start tap) has unlocked audio, and stops the previous clip
 * on cleanup. Never auto advances. Failures are silent.
 */
export function useVoice(stepKey: string, url: string | null): void {
  const voice = getVoicePlayer();
  const unlocked = useSyncExternalStore(voice.subscribe, voice.isUnlocked);

  useEffect(() => {
    if (!unlocked) return;
    void voice.play(url);
    return () => voice.stop();
    // stepKey makes consecutive steps with a shared clip play again.
  }, [voice, unlocked, url, stepKey]);
}
