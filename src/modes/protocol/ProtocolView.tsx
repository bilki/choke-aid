import { useMemo, useState } from 'react';
import { loadProtocol } from '../../data/loader';
import {
  PROTOCOL_AGE_GROUPS,
  type ProtocolAgeGroup,
  type ProtocolFile,
} from '../../data/schema';
import type { Country } from '../../domain/countries';
import type { TranslationKey } from '../../i18n/dictionary';
import { useT } from '../../i18n/useT';
import { dismissUpdate } from '../../pwa/updates';
import { useStore } from '../../storage/store';
import PlaceholderBanner from '../PlaceholderBanner';
import { ageGroupForProfile } from './ageGroup';
import EmergencyBar from './EmergencyBar';

const GROUP_KEYS: Record<ProtocolAgeGroup, TranslationKey> = {
  infant: 'groupInfant',
  child: 'groupChild',
  older: 'groupOlder',
};

function Steps({ file }: { file: ProtocolFile }) {
  const t = useT();
  const [stepId, setStepId] = useState(file.steps[0].id);
  const index = file.steps.findIndex((s) => s.id === stepId);
  const step = file.steps[index];
  const following = file.steps[index + 1];

  return (
    <section aria-labelledby="protocol-step" className="protocol-step">
      <h2 id="protocol-step" className="protocol-title">
        {file.title}
      </h2>
      <p className="step-count">
        {t('stepCount', { i: index + 1, n: file.steps.length })}
      </p>
      <p className="step-text">{step.text}</p>
      <div className="big-buttons">
        {step.options?.length ? (
          step.options.map((o) => (
            <button
              key={o.label}
              type="button"
              className="big-button"
              onClick={() => setStepId(o.next)}
            >
              {o.label}
            </button>
          ))
        ) : following ? (
          <button
            type="button"
            className="big-button"
            onClick={() => setStepId(following.id)}
          >
            {t('next')}
          </button>
        ) : (
          <button
            type="button"
            className="big-button"
            onClick={() => setStepId(file.steps[0].id)}
          >
            {t('startOver')}
          </button>
        )}
      </div>
    </section>
  );
}

export default function ProtocolView({
  country,
  now,
}: {
  country: Country;
  /** Injected for tests. */
  now?: Date;
}) {
  const t = useT();
  const { data, setLastUsed } = useStore();
  // Recomputed on every entry to protocol mode (this component mounting).
  const [entryTime] = useState(() => now ?? new Date());
  const [override, setOverride] = useState<ProtocolAgeGroup | null>(null);

  const profile =
    data.profiles.find((p) => p.id === data.lastUsedProfileId) ??
    data.profiles[0] ??
    null;
  const profileGroup = useMemo(
    () => (profile ? ageGroupForProfile(profile, entryTime) : null),
    [profile, entryTime],
  );
  const group = override ?? profileGroup;
  const lookup = group ? loadProtocol(country, group) : null;

  const who = group
    ? override || !profile
      ? t(GROUP_KEYS[group])
      : `${profile.name || t('unnamed')}, ${t(GROUP_KEYS[group])}`
    : null;

  return (
    <div
      className="protocol"
      onClickCapture={(e) => {
        // Pressing any protocol button or link hides a pending update toast.
        if ((e.target as Element).closest?.('button, a')) dismissUpdate();
      }}
    >
      <EmergencyBar country={country} />
      <PlaceholderBanner />
      {who && (
        <p className="showing" aria-live="polite">
          {t('showing', { who })}
        </p>
      )}
      {data.profiles.length > 1 && (
        <div
          className="big-buttons row"
          role="group"
          aria-label={t('profilesLabel')}
        >
          {data.profiles.map((p) => (
            <button
              key={p.id}
              type="button"
              className="big-button"
              aria-pressed={!override && p.id === profile?.id}
              onClick={() => {
                setOverride(null);
                setLastUsed(p.id);
              }}
            >
              {p.name || t('unnamed')}
            </button>
          ))}
        </div>
      )}
      <div
        className="big-buttons row"
        role="group"
        aria-label={t('ageGroupsLabel')}
      >
        {PROTOCOL_AGE_GROUPS.map((g) => (
          <button
            key={g}
            type="button"
            className="big-button"
            aria-pressed={g === group}
            onClick={() => setOverride(g)}
          >
            {t(GROUP_KEYS[g])}
          </button>
        ))}
      </div>
      {!group && <p className="step-text">{t('chooseGroup')}</p>}
      {lookup?.status === 'ok' && (
        <Steps key={`${country}-${group}`} file={lookup.file} />
      )}
      {lookup?.status === 'unavailable' && (
        <section className="fallback">
          <h2>{t('unavailableTitle')}</h2>
          <p className="step-text">{t('unavailableBody')}</p>
        </section>
      )}
    </div>
  );
}
