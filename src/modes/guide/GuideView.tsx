import {
  useEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type KeyboardEvent,
} from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PROTOCOL_AGE_GROUPS, type ProtocolAgeGroup } from '../../data/schema';
import { emergencyNumberFor, type Country } from '../../domain/countries';
import type { TranslationKey } from '../../i18n/dictionary';
import { useT } from '../../i18n/useT';
import { StepIllustration } from '../../illustrations/StepIllustration';
import type { AnimationId } from '../../illustrations/ids';
import { useStore } from '../../storage/store';
import Icon from '../../ui/Icon';
import { ageGroupForProfile } from '../protocol/ageGroup';
import { DOCS_URL } from './docsUrl';
import {
  deriveGuide,
  type GuideCountryNoteId,
  type GuideData,
  type GuideStep,
  type GuideStepKind,
} from './guideData';
import { useInView } from './useInView';
import { useReducedMotion } from './useReducedMotion';
import '../../styles/guide.css';

export { DOCS_URL };

export const GUIDE_SECTIONS = [
  'recognise',
  'act',
  'rhythm',
  'dont',
  'country',
  'sources',
] as const;
export type GuideSection = (typeof GUIDE_SECTIONS)[number];

const SECTION_KEY: Record<GuideSection, TranslationKey> = {
  recognise: 'guideSectionRecognise',
  act: 'guideSectionAct',
  rhythm: 'guideSectionRhythm',
  dont: 'guideSectionDont',
  country: 'guideSectionCountry',
  sources: 'guideSectionSources',
};

const BAND_KEY: Record<ProtocolAgeGroup, TranslationKey> = {
  infant: 'guideBandInfant',
  child: 'guideBandChild',
  older: 'guideBandOlder',
};

const KIND_KEY: Record<GuideStepKind, TranslationKey> = {
  call: 'guideStepCall',
  shout: 'guideStepShout',
  backBlows: 'guideStepBackBlows',
  chestThrusts: 'guideStepChestThrusts',
  abdominalThrusts: 'guideStepAbdominalThrusts',
  lay: 'guideStepLay',
  aed: 'guideStepAed',
  loneRescuer: 'guideStepLoneRescuer',
  lookMouth: 'guideStepLookMouth',
  openAirway: 'guideStepOpenAirway',
  rescueBreaths: 'guideStepRescueBreaths',
  cpr: 'guideStepCpr',
};

const NOTE_KEY: Record<
  Exclude<GuideCountryNoteId, 'emergencyNumber'>,
  TranslationKey
> = {
  callExtra: 'guideNoteCallExtra',
  depth: 'guideNoteDepth',
  loneRescuer: 'guideNoteLoneRescuer',
  under18: 'guideNoteUnder18',
};

function isSection(v: string | null): v is GuideSection {
  return !!v && (GUIDE_SECTIONS as readonly string[]).includes(v);
}

function isBand(v: string | null): v is ProtocolAgeGroup {
  return !!v && (PROTOCOL_AGE_GROUPS as readonly string[]).includes(v);
}

/** A circle with a slash over it. Decoration beside each "do not" text. */
function DontMark() {
  return (
    <svg
      className="guide-dont-mark"
      viewBox="0 0 48 48"
      aria-hidden="true"
      focusable="false"
    >
      <circle
        cx="24"
        cy="24"
        r="20"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
      />
      <path
        d="M10 38L38 10"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Position in a stagger: a CSS variable the reveal delay reads. */
function stagger(i: number): CSSProperties {
  return { '--i': i } as CSSProperties;
}

function AgeBandControl({
  band,
  onChange,
}: {
  band: ProtocolAgeGroup;
  onChange: (b: ProtocolAgeGroup) => void;
}) {
  const t = useT();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = PROTOCOL_AGE_GROUPS.length;
    let next = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % n;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp')
      next = (i + n - 1) % n;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = n - 1;
    if (next < 0) return;
    e.preventDefault();
    onChange(PROTOCOL_AGE_GROUPS[next]);
    refs.current[next]?.focus();
  };
  return (
    <div
      className="guide-bands"
      role="radiogroup"
      aria-label={t('guideAgeLabel')}
    >
      {PROTOCOL_AGE_GROUPS.map((b, i) => (
        <button
          key={b}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="button"
          role="radio"
          aria-checked={b === band}
          tabIndex={b === band ? 0 : -1}
          className="guide-band"
          onClick={() => onChange(b)}
          onKeyDown={(e) => onKey(e, i)}
        >
          {t(BAND_KEY[b])}
        </button>
      ))}
    </div>
  );
}

function Signs({ guide }: { guide: GuideData }) {
  const { signs } = guide;
  return (
    <>
      <p className="guide-lead">{signs.question}</p>
      <div className="guide-signs">
        <article
          className="guide-card guide-card-mild"
          data-reveal
          style={stagger(0)}
        >
          <h4>{signs.mild.answer}</h4>
          <p>{signs.mild.text}</p>
          {signs.mild.note && <p className="guide-note">{signs.mild.note}</p>}
        </article>
        <article
          className="guide-card guide-card-severe"
          data-reveal
          style={stagger(1)}
        >
          <h4>{signs.severe.answer}</h4>
          <p>
            {signs.severe.worsening}{' '}
            <strong>{signs.severe.worseningAnswer}</strong>
          </p>
        </article>
      </div>
    </>
  );
}

function StepItem({
  step,
  number,
  index,
  band,
  country,
}: {
  step: GuideStep;
  number: number;
  index: number;
  band: ProtocolAgeGroup;
  country: Country;
}) {
  const t = useT();
  return (
    <li className="guide-step" data-reveal style={stagger(index)}>
      <span className="guide-step-num" aria-hidden="true">
        {number}
      </span>
      <div className="guide-step-card">
        <StepIllustration
          className="guide-panel-art"
          animation={step.animation as AnimationId}
          band={band}
          country={country}
          nodeId={step.id}
          role="action"
          lazy
        />
        <div className="guide-step-body">
          <h4>
            {t(KIND_KEY[step.kind])}
            {step.count !== undefined && (
              <span className="guide-count" aria-hidden="true">
                {' '}
                ×{step.count}
              </span>
            )}
          </h4>
          {step.condition && (
            <p className="guide-if">
              {t('guideIf', {
                question: step.condition.question,
                answer: step.condition.answer,
              })}
            </p>
          )}
          {step.setup && (
            <ul className="guide-setup">
              {step.setup.map((x) => (
                <li key={x.text}>
                  {x.text}
                  {x.note && <span className="guide-note"> {x.note}</span>}
                </li>
              ))}
            </ul>
          )}
          <p>{step.text}</p>
          {step.note && <p className="guide-note">{step.note}</p>}
        </div>
      </div>
    </li>
  );
}

function Act({ guide }: { guide: GuideData }) {
  const t = useT();
  const phases = (['choking', 'unresponsive'] as const).map((phase) => ({
    phase,
    steps: guide.steps.filter((s) => s.phase === phase),
  }));
  let n = 0;
  return (
    <>
      {phases.map(({ phase, steps }) => {
        if (steps.length === 0) return null;
        const start = n + 1;
        n += steps.length;
        return (
          <div className="guide-phase" key={phase} data-phase={phase}>
            <h4 className="guide-phase-title">
              {t(
                phase === 'choking'
                  ? 'guidePhaseChoking'
                  : 'guidePhaseUnresponsive',
              )}
            </h4>
            <ol className="guide-steps" start={start}>
              {steps.map((s, i) => (
                <StepItem
                  key={s.id}
                  step={s}
                  number={start + i}
                  index={i}
                  band={guide.band}
                  country={guide.country}
                />
              ))}
            </ol>
          </div>
        );
      })}
    </>
  );
}

function Rhythm({ guide }: { guide: GuideData }) {
  const t = useT();
  const r = guide.rhythm;
  const mid = (r.rateMin + r.rateMax) / 2;
  const beat = 60 / mid;
  const style = {
    '--beat': `${beat.toFixed(3)}s`,
    '--cycle': `${(beat * r.compressions).toFixed(3)}s`,
  } as CSSProperties;
  return (
    <div className="guide-rhythm" style={style}>
      <div className="guide-beat" data-reveal aria-hidden="true">
        <div className="guide-beat-dial">
          <span className="guide-beat-ring" />
          <span className="guide-beat-core">{r.compressions}</span>
        </div>
        <div className="guide-beat-dots">
          {Array.from({ length: r.compressions }, (_, i) => (
            <span
              key={i}
              className="guide-dot"
              style={{ animationDelay: `${(i * beat).toFixed(3)}s` }}
            />
          ))}
          {Array.from({ length: r.breaths }, (_, i) => (
            <span key={`b${i}`} className="guide-dot guide-dot-breath" />
          ))}
        </div>
      </div>
      <ul className="guide-numerals" data-reveal style={stagger(1)}>
        <li>
          <span className="guide-numeral" aria-hidden="true">
            {r.compressions}
          </span>
          <span>{t('guideRhythmCompressions', { n: r.compressions })}</span>
        </li>
        <li>
          <span className="guide-numeral" aria-hidden="true">
            {r.breaths}
          </span>
          <span>{t('guideRhythmBreaths', { n: r.breaths })}</span>
        </li>
        <li>
          <span className="guide-numeral" aria-hidden="true">
            {r.rateMin}-{r.rateMax}
          </span>
          <span>
            {t('guideRhythmRate', { min: r.rateMin, max: r.rateMax })}
          </span>
        </li>
      </ul>
      <div className="guide-card" data-reveal style={stagger(2)}>
        <p>{r.cprText}</p>
        {r.cprNote && <p className="guide-note">{r.cprNote}</p>}
        <p className="guide-answer">
          {t('guideRhythmDepth', { depth: r.depth })}
        </p>
        <p>{r.breathPhaseText}</p>
        {r.breathCaution && <p className="guide-note">{r.breathCaution}</p>}
      </div>
      {r.caution && (
        <p className="guide-repeat" data-reveal>
          <span className="guide-repeat-badge" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="28" height="28" focusable="false">
              <path
                d="M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span>{r.caution}</span>
        </p>
      )}
    </div>
  );
}

export interface GuideViewProps {
  country: Country;
}

export default function GuideView({ country }: GuideViewProps) {
  const t = useT();
  const { data } = useStore();
  const reduced = useReducedMotion();
  const [params, setParams] = useSearchParams();
  const rootRef = useRef<HTMLDivElement>(null);

  const profileBand = useMemo(() => {
    const p = data.profiles.find((x) => x.id === data.lastUsedProfileId);
    return p ? ageGroupForProfile(p, new Date(), country) : null;
  }, [data.profiles, data.lastUsedProfileId, country]);

  const bandParam = params.get('band');
  const band: ProtocolAgeGroup = isBand(bandParam)
    ? bandParam
    : (profileBand ?? 'infant');
  const guide = useMemo(() => deriveGuide(country, band), [country, band]);

  const sectionParam = params.get('section');
  const section = isSection(sectionParam) ? sectionParam : null;

  const observing = useInView(rootRef, !reduced, guide);

  const scrollTo = (s: GuideSection) => {
    document.getElementById(`guide-${s}`)?.scrollIntoView?.({
      behavior: reduced ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  useEffect(() => {
    if (section) scrollTo(section);
    // Only when the deep link changes, not when the band does.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section]);

  const setBand = (b: ProtocolAgeGroup) => {
    const next = new URLSearchParams(params);
    next.set('band', b);
    setParams(next, { replace: true });
  };

  const sectionLink = (s: GuideSection) => {
    const next = new URLSearchParams(params);
    next.set('section', s);
    return `?${next.toString()}`;
  };

  const number = emergencyNumberFor(country);
  // guide-static and guide-animated are state markers (tests, devtools), not styled.
  const classes = [
    'guide',
    reduced ? 'guide-static' : 'guide-animated',
    observing ? 'guide-observe' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} ref={rootRef} data-band={band}>
      <header className="guide-hero">
        <span
          className="guide-hero-blob guide-hero-blob-a"
          aria-hidden="true"
        />
        <span
          className="guide-hero-blob guide-hero-blob-b"
          aria-hidden="true"
        />
        <h2 className="guide-hero-title">{t('guideTitle')}</h2>
        <p className="guide-hero-intro">{t('guideIntro')}</p>
        <a className="guide-hero-call" href={`tel:${number}`}>
          <Icon name="phone" size={22} />
          <span className="guide-hero-number">{number}</span>
          <span className="guide-hero-call-label">
            {t('guideCtaCall', { n: number })}
          </span>
        </a>
      </header>

      <aside className="guide-notice" role="note">
        <p>{t('disclaimerBody')}</p>
      </aside>

      <AgeBandControl band={band} onChange={setBand} />

      <nav className="guide-jump" aria-label={t('guideJump')}>
        {GUIDE_SECTIONS.map((s) => (
          <Link
            key={s}
            className="guide-chip"
            replace
            to={sectionLink(s)}
            aria-current={section === s ? 'location' : undefined}
            onClick={() => scrollTo(s)}
          >
            {t(SECTION_KEY[s])}
          </Link>
        ))}
      </nav>

      {!guide && (
        <p className="guide-notice" role="alert">
          {t('guideUnavailable')}
        </p>
      )}

      {guide && (
        <>
          <section
            id="guide-recognise"
            className="guide-section"
            aria-labelledby="guide-h-recognise"
          >
            <h3 id="guide-h-recognise" className="guide-h">
              <span className="guide-h-num" aria-hidden="true">
                1
              </span>
              {t('guideSectionRecognise')}
            </h3>
            <Signs guide={guide} />
          </section>

          <section
            id="guide-act"
            className="guide-section"
            aria-labelledby="guide-h-act"
          >
            <h3 id="guide-h-act" className="guide-h">
              <span className="guide-h-num" aria-hidden="true">
                2
              </span>
              {t('guideSectionAct')}
            </h3>
            <Act guide={guide} />
          </section>

          <section
            id="guide-rhythm"
            className="guide-section"
            aria-labelledby="guide-h-rhythm"
          >
            <h3 id="guide-h-rhythm" className="guide-h">
              <span className="guide-h-num" aria-hidden="true">
                3
              </span>
              {t('guideSectionRhythm')}
            </h3>
            <Rhythm guide={guide} />
          </section>

          {guide.donts.length > 0 && (
            <section
              id="guide-dont"
              className="guide-section"
              aria-labelledby="guide-h-dont"
            >
              <h3 id="guide-h-dont" className="guide-h">
                <span className="guide-h-num" aria-hidden="true">
                  4
                </span>
                {t('guideSectionDont')}
              </h3>
              <ul className="guide-donts">
                {guide.donts.map((d, i) => (
                  <li
                    key={d.id}
                    className="guide-dont"
                    data-reveal
                    style={stagger(i)}
                  >
                    <DontMark />
                    <span>
                      {d.context && <strong>{d.context} </strong>}
                      {d.text}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section
            id="guide-country"
            className="guide-section"
            aria-labelledby="guide-h-country"
          >
            <h3 id="guide-h-country" className="guide-h">
              <span className="guide-h-num" aria-hidden="true">
                5
              </span>
              {t('guideSectionCountry')}
            </h3>
            <ul className="guide-notes">
              {guide.countryNotes.map((n, i) => (
                <li
                  key={n.id}
                  className={`guide-country-note guide-country-${n.id}`}
                  data-reveal
                  style={stagger(i)}
                >
                  {n.id === 'emergencyNumber' ? (
                    <>
                      <span className="guide-bignum" aria-hidden="true">
                        {n.text}
                      </span>
                      <span>
                        {t('guideNoteEmergencyNumber', { text: n.text })}
                      </span>
                    </>
                  ) : (
                    <>
                      <strong>{t(NOTE_KEY[n.id])}</strong>
                      <span>{n.text}</span>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <section
            id="guide-sources"
            className="guide-section"
            aria-labelledby="guide-h-sources"
          >
            <h3 id="guide-h-sources" className="guide-h">
              <span className="guide-h-num" aria-hidden="true">
                6
              </span>
              {t('guideSectionSources')}
            </h3>
            <details className="guide-sources">
              <summary>
                {t('guideSourcesCount', { n: guide.sources.length })}
              </summary>
              <ol>
                {guide.sources.map((s) => (
                  <li key={s.index}>
                    <a href={s.url} target="_blank" rel="noreferrer">
                      {s.title}
                    </a>{' '}
                    <span className="secondary">{s.publisher}</span>
                  </li>
                ))}
              </ol>
            </details>
          </section>
        </>
      )}

      <section className="guide-cta" data-reveal>
        <Link
          className="btn btn-primary btn-block guide-cta-btn"
          to="/protocol"
        >
          {t('guideCtaProtocol')}
        </Link>
        <a className="btn btn-block guide-cta-call" href={`tel:${number}`}>
          {t('guideCtaCall', { n: number })}
        </a>
      </section>

      <p className="guide-version">
        {guide &&
          t('guideVersion', {
            version: guide.contentVersion,
            date: guide.contentDate,
          })}
      </p>
      <ul className="list">
        <li>
          <a
            className="list-row list-row-link"
            href={DOCS_URL}
            target="_blank"
            rel="noreferrer"
          >
            <span>{t('guideDocsLink')}</span>
            <Icon name="chevronRight" size={18} />
          </a>
        </li>
      </ul>
    </div>
  );
}
