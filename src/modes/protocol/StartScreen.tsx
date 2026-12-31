import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PROTOCOL_AGE_GROUPS, type ProtocolAgeGroup } from '../../data/schema';
import type { Country } from '../../domain/countries';
import type { TranslationKey } from '../../i18n/dictionary';
import { useT } from '../../i18n/useT';
import type { Profile } from '../../storage/schema';
import { ageGroupForProfile, ageMonthsForProfile } from './ageGroup';

export const GROUP_KEYS: Record<ProtocolAgeGroup, TranslationKey> = {
  infant: 'groupInfant',
  child: 'groupChild',
  older: 'groupOlder',
};

/** Everything fixed when a run starts. It never changes during the run. */
export interface Run {
  group: ProtocolAgeGroup;
  /** Whole months of the picked profile, or null for an anonymous group. */
  ageMonths: number | null;
  profileId: string | null;
  canCall: boolean;
}

/**
 * Where the protocol begins: the phone question (Yes preselected, asked per
 * run and never stored) and who needs help. Every choice starts the run at
 * once. The last used profile comes first so one tap is enough.
 */
export default function StartScreen({
  country,
  profiles,
  lastUsedProfileId,
  now,
  onStart,
}: {
  country: Country;
  profiles: Profile[];
  lastUsedProfileId: string | null;
  now: Date;
  /** Called synchronously from the tap, so it can unlock audio. */
  onStart: (run: Run) => void;
}) {
  const t = useT();
  const [canCall, setCanCall] = useState(true);

  const usable = profiles
    .map((p) => ({ p, group: ageGroupForProfile(p, now, country) }))
    .filter((x): x is { p: Profile; group: ProtocolAgeGroup } => !!x.group);
  const lastIndex = usable.findIndex((x) => x.p.id === lastUsedProfileId);
  const ordered =
    lastIndex > 0
      ? [usable[lastIndex], ...usable.filter((_, i) => i !== lastIndex)]
      : usable;

  return (
    <div className="start-screen">
      <div
        className="start-phone"
        role="group"
        aria-labelledby="start-phone-question"
      >
        <p id="start-phone-question" className="start-question">
          {t('phoneQuestion')}
        </p>
        <div className="start-yesno">
          <button
            type="button"
            className="big-button"
            aria-pressed={canCall}
            onClick={() => setCanCall(true)}
          >
            {t('phoneYes')}
          </button>
          <button
            type="button"
            className="big-button"
            aria-pressed={!canCall}
            onClick={() => setCanCall(false)}
          >
            {t('phoneNo')}
          </button>
        </div>
      </div>
      <h2 className="start-heading">{t('startWho')}</h2>
      <div className="start-who">
        {ordered.map(({ p, group }, i) => (
          <button
            key={p.id}
            type="button"
            className={`big-button ${i === 0 ? 'big-button-primary' : 'big-button-start'}`}
            onClick={() =>
              onStart({
                group,
                ageMonths: ageMonthsForProfile(p, now),
                profileId: p.id,
                canCall,
              })
            }
          >
            {t('startButton', {
              who: `${p.name || t('unnamed')}, ${t(GROUP_KEYS[group])}`,
            })}
          </button>
        ))}
        {PROTOCOL_AGE_GROUPS.map((g) => (
          <button
            key={g}
            type="button"
            className={`big-button ${ordered.length === 0 && g === 'infant' ? 'big-button-primary' : 'big-button-start'}`}
            onClick={() =>
              onStart({ group: g, ageMonths: null, profileId: null, canCall })
            }
          >
            {t('startButton', { who: t(GROUP_KEYS[g]) })}
          </button>
        ))}
      </div>
      <p className="start-home">
        <Link to="/">{t('backHome')}</Link>
      </p>
    </div>
  );
}
