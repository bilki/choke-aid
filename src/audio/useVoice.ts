import { useEffect, useSyncExternalStore } from 'react';
import { getVoicePlayer, type VoiceStatus } from './voice';

/**
 * Voice for the current step. Plays whenever `stepKey` changes, as soon as a
 * user gesture (the Start tap) has unlocked audio, and stops the previous clip
 * on cleanup. Never auto advances. Failures are silent. `enabled` false leaves
 * the voice to another hook (the loop screens).
 */
export function useVoice(
  stepKey: string,
  url: string | null,
  enabled = true,
): void {
  const voice = getVoicePlayer();
  const unlocked = useSyncExternalStore(voice.subscribe, voice.isUnlocked);

  useEffect(() => {
    if (!unlocked || !enabled) return;
    void voice.play(url);
    return () => voice.stop();
    // stepKey makes consecutive steps with a shared clip play again.
  }, [voice, unlocked, enabled, url, stepKey]);
}

/**
 * Voice of a loop screen: plays `urls` in order whenever `partKey` changes.
 * An empty list plays nothing and leaves a clip that is still playing alone.
 * The voice stops when the screen goes away.
 */
export function useVoiceSequence(
  partKey: string,
  urls: Array<string | null>,
): void {
  const voice = getVoicePlayer();
  const unlocked = useSyncExternalStore(voice.subscribe, voice.isUnlocked);
  const list = urls.filter((u): u is string => !!u).join('|');

  useEffect(() => {
    if (!unlocked || !list) return;
    void voice.playAll(list.split('|'));
    // partKey makes the same clips play again in the next part.
  }, [voice, unlocked, list, partKey]);

  useEffect(() => () => voice.stop(), [voice]);
}

/** Status of the shared voice player, live. */
export function useVoiceStatus(): VoiceStatus {
  const voice = getVoicePlayer();
  return useSyncExternalStore(voice.subscribe, voice.getStatus);
}
