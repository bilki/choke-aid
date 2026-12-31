import { useState } from 'react';
import { getTicker } from '../../audio/ticker';
import { getVoicePlayer } from '../../audio/voice';
import { loadProtocol } from '../../data/loader';
import type { Country } from '../../domain/countries';
import { useNow } from '../../domain/useNow';
import { useT } from '../../i18n/useT';
import { dismissUpdate } from '../../pwa/updates';
import { useStore } from '../../storage/store';
import EmergencyBar from './EmergencyBar';
import Player from './Player';
import StartScreen, { type Run } from './StartScreen';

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

  const start = (next: Run) => {
    // Inside the tap, so mobile browsers allow the first clip and the beat.
    getVoicePlayer().unlock();
    getTicker().resume();
    dismissUpdate();
    if (next.profileId) setLastUsed(next.profileId);
    setRun(next);
  };

  const lookup = run ? loadProtocol(country, run.group) : null;

  return (
    <div className="protocol">
      <EmergencyBar country={country} />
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
          onLeave={() => setRun(null)}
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
