import {
  loadProtocol,
  protocolEntries,
  type ProtocolEntry,
} from '../../data/loader';
import { PROTOCOL_AGE_GROUPS, type ProtocolFile } from '../../data/schema';
import { COUNTRIES, emergencyNumberFor } from '../../domain/countries';
import { dictionaries } from '../../i18n/dictionary';
import { COUNT_INTERVAL_MS } from '../protocol/pacing';
import { deriveGuide, type GuideStepKind } from './guideData';

/** Every string of a protocol file that Guide text may be copied from. */
function jsonStrings(file: ProtocolFile): Set<string> {
  const out = new Set<string>();
  const walk = (v: unknown) => {
    if (typeof v === 'string') out.add(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  walk(file);
  return out;
}

const combos = COUNTRIES.flatMap((country) =>
  PROTOCOL_AGE_GROUPS.map((band) => [country, band] as const),
);

describe.each(combos)('guideData %s %s', (country, band) => {
  const lookup = loadProtocol(country, band);
  if (lookup.status !== 'ok') throw new Error('protocol file missing');
  const file = lookup.file;
  const guide = deriveGuide(country, band);
  const known = jsonStrings(file);

  it('derives a guide', () => {
    expect(guide).not.toBeNull();
  });

  it('copies every medical string from the protocol JSON', () => {
    if (!guide) return;
    const used: string[] = [
      guide.title,
      guide.signs.question,
      guide.signs.mild.answer,
      guide.signs.mild.text,
      ...(guide.signs.mild.note ? [guide.signs.mild.note] : []),
      guide.signs.severe.answer,
      guide.signs.severe.worsening,
      guide.signs.severe.worseningAnswer,
      ...guide.steps.flatMap((s) => [
        s.text,
        ...(s.note ? [s.note] : []),
        ...(s.setup ?? []).flatMap((x) => [
          x.text,
          ...(x.note ? [x.note] : []),
        ]),
        ...(s.condition ? [s.condition.question, s.condition.answer] : []),
      ]),
      guide.rhythm.depth,
      guide.rhythm.cprText,
      ...(guide.rhythm.cprNote ? [guide.rhythm.cprNote] : []),
      guide.rhythm.breathPhaseText,
      ...(guide.rhythm.caution ? [guide.rhythm.caution] : []),
      ...(guide.rhythm.breathCaution ? [guide.rhythm.breathCaution] : []),
      ...guide.donts.flatMap((d) => [...(d.context ? [d.context] : [])]),
      ...guide.sources.flatMap((s) => [s.title, s.url, s.publisher, s.issuer]),
    ];
    for (const text of used) expect(known.has(text)).toBe(true);
    // A Take care item may be a subset of the sentences of one JSON string.
    const sentences = new Set(
      [...known].flatMap((k) => k.split(/(?<=[.!?])\s+/)),
    );
    for (const d of guide.donts) {
      for (const sentence of d.text.split(/(?<=[.!?])\s+/)) {
        expect(sentences.has(sentence)).toBe(true);
      }
    }
    for (const n of guide.countryNotes) {
      if (n.id === 'emergencyNumber') continue;
      if (n.id === 'under18') {
        expect(
          known.has(n.text) || [...known].some((k) => n.text.startsWith(k)),
        ).toBe(true);
      } else {
        expect(known.has(n.text)).toBe(true);
      }
    }
  });

  it('takes numbers from the protocol, countries.ts and pacing.ts', () => {
    if (!guide) return;
    const cpr = file.graph.nodes.find((n) => n.kind === 'cpr');
    if (cpr?.kind !== 'cpr') throw new Error('no cpr node');
    expect(guide.emergencyNumber).toBe(emergencyNumberFor(country));
    expect(guide.rhythm).toMatchObject({
      compressions: cpr.compressions,
      breaths: cpr.breaths,
      rateMin: cpr.rateMin,
      rateMax: cpr.rateMax,
      countIntervalMs: COUNT_INTERVAL_MS,
    });
    expect(guide.pendingReview).toBe(file.reviewStatus !== 'reviewed');
    expect(
      guide.countryNotes.find((n) => n.id === 'emergencyNumber')?.text,
    ).toBe(emergencyNumberFor(country));
  });

  it('orders the steps and gives each a known kind and animation', () => {
    if (!guide) return;
    const kinds = guide.steps.map((s) => s.kind);
    expect(kinds[0]).toBe('call');
    expect(kinds.at(-1)).toBe('cpr');
    const firstUnresponsive = guide.steps.findIndex(
      (s) => s.phase === 'unresponsive',
    );
    expect(
      guide.steps
        .slice(firstUnresponsive)
        .every((s) => s.phase === 'unresponsive'),
    ).toBe(true);
    expect(
      guide.steps
        .slice(0, firstUnresponsive)
        .every((s) => s.phase === 'choking'),
    ).toBe(true);
    expect(new Set(guide.steps.map((s) => s.id)).size).toBe(guide.steps.length);
    for (const s of guide.steps) {
      expect(s.animation).not.toBe('');
      expect(s.sourceRefs.length).toBeGreaterThan(0);
    }
    const expected: GuideStepKind[] =
      band === 'infant'
        ? ['backBlows', 'chestThrusts']
        : ['backBlows', 'abdominalThrusts'];
    expect(kinds.filter((k) => expected.includes(k))).toEqual(expected);
    expect(kinds.includes('abdominalThrusts')).toBe(band !== 'infant');
    expect(kinds.includes('chestThrusts')).toBe(
      band === 'infant' || (band === 'older' && country !== 'UK'),
    );
    for (const s of guide.steps.filter((x) => x.count !== undefined)) {
      expect(s.count).toBeGreaterThan(0);
    }
  });

  it('has Take care items, country notes and resolvable sources', () => {
    if (!guide) return;
    expect(guide.donts.length).toBeGreaterThanOrEqual(3);
    expect(guide.countryNotes.length).toBeGreaterThanOrEqual(3);
    const indexes = new Set(guide.sources.map((s) => s.index));
    const refs = [
      ...guide.signs.sourceRefs,
      ...guide.steps.flatMap((s) => s.sourceRefs),
      ...guide.rhythm.sourceRefs,
      ...guide.donts.flatMap((d) => d.sourceRefs),
      ...guide.countryNotes.flatMap((n) => n.sourceRefs),
    ];
    for (const r of refs) {
      expect(indexes.has(r)).toBe(true);
      expect(file.sources[r]).toBeDefined();
    }
    for (const s of guide.sources)
      expect(file.sources[s.index].url).toBe(s.url);
  });
});

describe('guideData variants', () => {
  it('marks the thrust choice and the under 18 breaths', () => {
    const us = deriveGuide('US', 'older');
    expect(us?.steps.filter((s) => s.condition).map((s) => s.kind)).toEqual([
      'abdominalThrusts',
      'chestThrusts',
    ]);
    for (const c of ['UK', 'ES'] as const) {
      const g = deriveGuide(c, 'older');
      expect(g?.steps.filter((s) => s.condition).map((s) => s.kind)).toContain(
        'rescueBreaths',
      );
      expect(g?.countryNotes.some((n) => n.id === 'under18')).toBe(true);
    }
  });

  it('keeps the country rule for a lone rescuer', () => {
    expect(
      deriveGuide('US', 'child')?.steps.find((s) => s.kind === 'loneRescuer')
        ?.text,
    ).toContain('2 minutes');
    expect(
      deriveGuide('UK', 'child')?.steps.find((s) => s.kind === 'loneRescuer')
        ?.text,
    ).toContain('1 minute');
  });

  it('carries the setup text of every maneuver action', () => {
    const lookup = loadProtocol('US', 'infant');
    if (lookup.status !== 'ok') throw new Error('protocol file missing');
    const m = lookup.file.graph.nodes.find((n) => n.kind === 'maneuver');
    if (m?.kind !== 'maneuver') throw new Error('no maneuver');
    const steps = deriveGuide('US', 'infant')?.steps ?? [];
    for (const a of m.actions) {
      expect(steps.find((s) => s.id === `${m.id}.${a.id}`)?.setup).toEqual(
        a.setup?.map((x) => ({
          text: x.text,
          ...(x.note ? { note: x.note } : {}),
        })),
      );
    }
    expect(steps.some((s) => s.setup?.length)).toBe(true);
  });

  it('lists no sentence twice and gives the AED note its step', () => {
    for (const c of COUNTRIES) {
      for (const b of PROTOCOL_AGE_GROUPS) {
        const sentences = (deriveGuide(c, b)?.donts ?? []).flatMap((d) =>
          d.text.split(/(?<=[.!?])\s+/),
        );
        expect(new Set(sentences).size).toBe(sentences.length);
      }
    }
    const aed = deriveGuide('UK', 'older')?.donts.find((d) => d.id === 'u-aed');
    expect(aed?.context).toBeTruthy();
    expect(aed?.text).toBe('Do not fetch it yourself.');
  });

  it('returns null when a node the Guide needs is missing', () => {
    const lookup = loadProtocol('US', 'infant');
    if (lookup.status !== 'ok') throw new Error('protocol file missing');
    const entry = protocolEntries.find(
      (e) => e.result.success && e.result.data === lookup.file,
    );
    if (!entry) throw new Error('entry missing');
    const broken = structuredClone(lookup.file);
    broken.graph.nodes = broken.graph.nodes.filter((n) => n.id !== 'assess');
    expect(
      deriveGuide('US', 'infant', [
        { path: entry.path, result: { success: true, data: broken } },
      ] as ProtocolEntry[]),
    ).toBeNull();
  });

  it('returns null without a valid protocol file', () => {
    expect(deriveGuide('US', 'infant', [])).toBeNull();
  });

  it('uses only dictionary keys that exist', () => {
    for (const lang of ['en', 'es'] as const) {
      for (const k of Object.keys(dictionaries[lang]).filter((x) =>
        x.startsWith('guide'),
      )) {
        expect(
          dictionaries[lang][k as keyof (typeof dictionaries)['en']],
        ).toBeTruthy();
      }
    }
    expect(protocolEntries.length).toBe(9);
  });
});
