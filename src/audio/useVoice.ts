import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { getVoicePlayer } from './voice';
import { readMuted, writeMuted } from './storage';

/**
 * Voice for the current step. Autoplays whenever `stepKey` changes, once a user
 * gesture has unlocked audio and the voice is not muted. Never auto advances.
 */
export function useVoice(stepKey: string, url: string | null) {
  const voice = getVoicePlayer();
  const unlocked = useSyncExternalStore(voice.subscribe, voice.isUnlocked);
  const status = useSyncExternalStore(voice.subscribe, voice.getStatus);
  const [muted, setMuted] = useState(readMuted);

  useEffect(() => {
    if (!unlocked || muted) return;
    void voice.play(url);
    return () => voice.stop();
    // stepKey makes consecutive steps with a shared clip play again.
  }, [voice, unlocked, muted, url, stepKey]);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      writeMuted(!m);
      return !m;
    });
  }, []);

  /** Plays the current clip now, even when muted (explicit request). */
  const play = useCallback(() => {
    voice.unlock();
    // The first tap unlocked audio and the autoplay effect plays the step.
    if (!unlocked && !muted) return;
    void voice.play(url);
  }, [voice, url, unlocked, muted]);

  return { unlocked, muted, status, toggleMute, play };
}
