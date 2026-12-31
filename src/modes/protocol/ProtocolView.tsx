import { useEffect, useState } from 'react';
import { clipUrl } from '../../audio/manifest';
import { getTicker } from '../../audio/ticker';
import { getVoicePlayer } from '../../audio/voice';
import { loadProtocol } from '../../data/loader';
import { PROTOCOL_AGE_GROUPS } from '../../data/schema';
import type { Country } from '../../domain/countries';
import { useNow } from '../../domain/useNow';
import { useT } from '../../i18n/useT';
import { dismissUpdate } from '../../pwa/updates';
import { useStore } from '../../storage/store';
import EmergencyBar from './EmergencyBar';
import Player from './Player';
import StartScreen, { type Run } from './StartScreen';
import { useWakeLock } from './useWakeLock';

export default function ProtocolView({
  country,
  now: fixedNow,
}: {
  country: Country;
  /** Injected for tests. Without it the date follows the clock. */
  now?: Date;
}) {
  const t = useT();
  const { data, setLastUsed } = useStore();
  // Only the start screen reads the date. A run keeps what it captured.
  const now = useNow(fixedNow);
  const [run, setRun] = useState<Run | null>(null);
  // Voice mute of the run. Not stored: a new run starts with the voice on.
  const [muted, setMuted] = useState(false);

  // The screen stays awake for the whole run.
  useWakeLock(run !== null);

  // The voice player is shared by the app, so it is set directly as well, at
  // once, not only through the next render (the dialer opens right after).
  const setVoiceMuted = (next: boolean) => {
    getVoicePlayer().setMuted(next);
    setMuted(next);
  };
  useEffect(() => () => getVoicePlayer().setMuted(false), []);

  const start = (next: Run) => {
    setVoiceMuted(false);
    // Inside the tap, so mobile browsers allow the first clip and the beat.
    getVoicePlayer().unlock();
    getTicker().resume();
    dismissUpdate();
    if (next.profileId) setLastUsed(next.profileId);
    setRun(next);
  };

  // Warm the first clip of every age group while the start screen is open, so
  // the first step does not wait for the network after the Start tap.
  useEffect(() => {
    if (run) return;
    getVoicePlayer().preload(
      PROTOCOL_AGE_GROUPS.flatMap((g) => {
        const l = loadProtocol(country, g);
        return l.status === 'ok'
          ? [clipUrl(country, g, l.file.graph.entry)]
          : [];
      }),
    );
  }, [run, country]);

  const lookup = run ? loadProtocol(country, run.group) : null;

  return (
    <div className="protocol">
      <EmergencyBar country={country} onCall={() => setVoiceMuted(true)} />
      {!run && (
        <StartScreen
          country={country}
          profiles={data.profiles}
          lastUsedProfileId={data.lastUsedProfileId}
          now={now}
          onStart={start}
        />
      )}
      {run && lookup?.status === 'ok' && (
        <Player
          file={lookup.file}
          country={country}
          group={run.group}
          ageMonths={run.ageMonths}
          canCall={run.canCall}
          muted={muted}
          onToggleMute={() => setVoiceMuted(!muted)}
          onLeave={() => {
            setVoiceMuted(false);
            setRun(null);
          }}
        />
      )}
      {run && lookup?.status === 'unavailable' && (
        <section className="fallback">
          <h2>{t('unavailableTitle')}</h2>
          <p className="step-text">{t('unavailableBody')}</p>
          <button
            type="button"
            className="big-button big-button-primary"
            onClick={() => setRun(null)}
          >
            {t('startOver')}
          </button>
        </section>
      )}
    </div>
  );
}
