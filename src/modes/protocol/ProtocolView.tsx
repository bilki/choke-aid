import { useMemo, useState } from 'react';
import { isPendingReview, loadProtocol } from '../../data/loader';
import {
  PROTOCOL_AGE_GROUPS,
  autoAnswerTarget,
  type ProtocolAgeGroup,
  type ProtocolFile,
} from '../../data/schema';
import type { Country } from '../../domain/countries';
import type { TranslationKey } from '../../i18n/dictionary';
import { useT } from '../../i18n/useT';
import { dismissUpdate } from '../../pwa/updates';
import { useStore } from '../../storage/store';
import { ageGroupForProfile, ageMonthsForProfile } from './ageGroup';
import EmergencyBar from './EmergencyBar';

const GROUP_KEYS: Record<ProtocolAgeGroup, TranslationKey> = {
  infant: 'groupInfant',
  child: 'groupChild',
  older: 'groupOlder',
};

function Flow({
  file,
  ageMonths,
}: {
  file: ProtocolFile;
  /** Age of the active profile, or null when none (anonymous age group). */
  ageMonths: number | null;
}) {
  const t = useT();
  const nodes = useMemo(
    () => new Map(file.graph.nodes.map((n) => [n.id, n])),
    [file],
  );
  // Skips decisions that the profile's age already answers. Skipped nodes are
  // never put in the history, so Back skips them too.
  const resolve = (id: string): string => {
    let current = id;
    for (let i = 0; i < nodes.size; i++) {
      const node = nodes.get(current);
      const target = node ? autoAnswerTarget(node, ageMonths) : null;
      if (target === null) break;
      current = target;
    }
    return current;
  };
  const [history, setHistory] = useState<string[]>(() => [
    resolve(file.graph.entry),
  ]);
  const nodeId = history[history.length - 1];
  const node = nodes.get(nodeId);
  if (!node) return null;

  const go = (next: string) => setHistory((h) => [...h, resolve(next)]);

  return (
    <section aria-labelledby="protocol-step" className="protocol-step">
      <h2 id="protocol-step" className="protocol-title">
        {file.title}
      </h2>
      <p className={`step-text step-${node.kind}`}>{node.text}</p>
      {node.note && <p className="step-note">{node.note}</p>}
      <div className="big-buttons">
        {node.kind === 'decision' &&
          node.options.map((o) => (
            <button
              key={o.label}
              type="button"
              className="big-button"
              onClick={() => go(o.next)}
            >
              {o.label}
            </button>
          ))}
        {(node.kind === 'step' || node.kind === 'cpr') && (
          <button
            type="button"
            className="big-button"
            onClick={() => go(node.next)}
          >
            {t('next')}
          </button>
        )}
        {history.length > 1 && (
          <button
            type="button"
            className="big-button big-button-secondary"
            onClick={() => setHistory((h) => h.slice(0, -1))}
          >
            {t('back')}
          </button>
        )}
        {(node.kind === 'terminal' || history.length > 1) && (
          <button
            type="button"
            className="big-button big-button-secondary"
            onClick={() => setHistory([resolve(file.graph.entry)])}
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
    () => (profile ? ageGroupForProfile(profile, entryTime, country) : null),
    [profile, entryTime, country],
  );
  const group = override ?? profileGroup;
  // Only a stored profile gives an age. The anonymous age group buttons do not.
  const ageMonths =
    !override && profile ? ageMonthsForProfile(profile, entryTime) : null;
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
      {lookup?.status === 'ok' && isPendingReview(lookup.file) && (
        <p role="note" className="placeholder-banner">
          {t('reviewBanner')}
        </p>
      )}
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
        <Flow
          key={`${country}-${group}-${ageMonths}`}
          file={lookup.file}
          ageMonths={ageMonths}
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
