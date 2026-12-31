import { useCallback, useState } from 'react';
import { getVoicePlayer } from '../../audio/voice';
import { isPendingReview, loadProtocol } from '../../data/loader';
import { PROTOCOL_AGE_GROUPS, type ProtocolAgeGroup } from '../../data/schema';
import type { Country } from '../../domain/countries';
import { useNow } from '../../domain/useNow';
import type { TranslationKey } from '../../i18n/dictionary';
import { useT } from '../../i18n/useT';
import { dismissUpdate } from '../../pwa/updates';
import type { Profile } from '../../storage/schema';
import { useStore } from '../../storage/store';
import { ageGroupForProfile, ageMonthsForProfile } from './ageGroup';
import EmergencyBar from './EmergencyBar';
import Player from './Player';

const GROUP_KEYS: Record<ProtocolAgeGroup, TranslationKey> = {
  infant: 'groupInfant',
  child: 'groupChild',
  older: 'groupOlder',
};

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
  // Refreshed on visibilitychange, focus, pageshow and at local midnight.
  const now = useNow(fixedNow);
  const [override, setOverride] = useState<ProtocolAgeGroup | null>(null);
  const [midFlow, setMidFlow] = useState(false);

  const profile: Profile | null =
    data.profiles.find((p) => p.id === data.lastUsedProfileId) ??
    data.profiles[0] ??
    null;
  const liveGroup =
    override ?? (profile ? ageGroupForProfile(profile, now, country) : null);
  // Only a stored profile gives an age. The anonymous age group buttons do not.
  const ageMonths =
    !override && profile ? ageMonthsForProfile(profile, now) : null;

  // The group the player shows. It follows the live group (profile age, date)
  // at the first step. Mid flow it stays put and a banner offers the switch.
  const [shown, setShown] = useState<ProtocolAgeGroup | null>(liveGroup);
  if (shown !== liveGroup && !midFlow) setShown(liveGroup);
  const group = shown;
  const lookup = group ? loadProtocol(country, group) : null;
  const pendingSwitch = shown !== liveGroup && liveGroup !== null;

  const groupFor = (p: Profile): ProtocolAgeGroup | null =>
    ageGroupForProfile(p, now, country);

  const who = group
    ? override || !profile
      ? t(GROUP_KEYS[group])
      : `${profile.name || t('unnamed')}, ${t(GROUP_KEYS[group])}`
    : null;

  const playerKey = `${country}-${group}-${override ? 'anon' : (profile?.id ?? 'anon')}`;
  const onMidFlow = useCallback((m: boolean) => setMidFlow(m), []);
  const reviewPending = lookup?.status === 'ok' && isPendingReview(lookup.file);

  return (
    <div
      className="protocol"
      onClickCapture={(e) => {
        if (!(e.target as Element).closest?.('button, a')) return;
        // Pressing any protocol button or link hides a pending update toast.
        dismissUpdate();
        // The first tap unlocks bundled voice playback (autoplay policies).
        getVoicePlayer().unlock();
      }}
    >
      <EmergencyBar country={country} />
      {reviewPending && (
        <p role="note" className="placeholder-banner">
          {t('reviewBanner')}
        </p>
      )}
      <div className="protocol-select">
        {who && <p className="showing">{t('showing', { who })}</p>}
        {data.profiles.length > 1 && (
          <div
            className="segmented"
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
                  setShown(groupFor(p));
                  setLastUsed(p.id);
                }}
              >
                {p.name || t('unnamed')}
              </button>
            ))}
          </div>
        )}
        <div
          className="segmented"
          role="group"
          aria-label={t('ageGroupsLabel')}
        >
          {PROTOCOL_AGE_GROUPS.map((g) => (
            <button
              key={g}
              type="button"
              className="big-button"
              aria-pressed={g === group}
              onClick={() => {
                setOverride(g);
                setShown(g);
              }}
            >
              {t(GROUP_KEYS[g])}
            </button>
          ))}
        </div>
      </div>
      {pendingSwitch && liveGroup && (
        <button
          type="button"
          className="big-button age-changed"
          onClick={() => setShown(liveGroup)}
        >
          {t('ageChanged', { group: t(GROUP_KEYS[liveGroup]) })}
        </button>
      )}
      {!group && <p className="step-text">{t('chooseGroup')}</p>}
      {group && lookup?.status === 'ok' && (
        <Player
          key={playerKey}
          file={lookup.file}
          country={country}
          group={group}
          ageMonths={ageMonths}
          onMidFlow={onMidFlow}
        />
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
