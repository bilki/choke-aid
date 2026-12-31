import sourcesMd from '../../docs/SOURCES.md?raw';
import { spokenUnits } from '../../scripts/spoken.mjs';
import { COUNTRY_INFO, type Country } from '../domain/countries';
import {
  loadProtocol,
  protocolEntries,
  protocolGroupForMonths,
} from './loader';
import {
  PROTOCOL_AGE_GROUPS,
  ProtocolFileSchema,
  autoAnswerTarget,
  findDeadEnds,
  findNodesWithoutExit,
  findUnreachable,
  nodeSourceRefs,
  type ProtocolFile,
} from './schema';

/** Countries the full coverage matrix must hold for. */
const EXPECTED_COUNTRIES: readonly Country[] = ['US', 'UK', 'ES'];

const MAX_MONTHS = 18 * 12;

const files: ProtocolFile[] = protocolEntries.flatMap((e) =>
  e.result.success ? [e.result.data] : [],
);

function clone(file: ProtocolFile): ProtocolFile {
  return structuredClone(file);
}

function usInfant(): ProtocolFile {
  const r = loadProtocol('US', 'infant');
  if (r.status !== 'ok') throw new Error('US infant fixture missing');
  return clone(r.file);
}

describe('protocol data', () => {
  it('bundles files and every file validates against the schema', () => {
    expect(protocolEntries.length).toBeGreaterThan(0);
    for (const e of protocolEntries) {
      expect(
        e.result.success,
        `${e.path}: ${e.result.success ? '' : e.result.error.message}`,
      ).toBe(true);
    }
  });

  it('file names match country, band and language', () => {
    for (const e of protocolEntries) {
      if (!e.result.success) continue;
      const f = e.result.data;
      expect(e.path).toMatch(
        new RegExp(
          `/${f.country.toLowerCase()}/${f.ageBand}\\.${f.language}\\.json$`,
        ),
      );
    }
  });

  it('language matches the country (ES Spanish, US and UK English)', () => {
    for (const f of files) {
      expect(f.language, `${f.country} ${f.ageBand}`).toBe(
        COUNTRY_INFO[f.country].language,
      );
    }
  });

  it('every file is flagged pending clinician review', () => {
    for (const f of files) {
      expect(f.reviewStatus, `${f.country} ${f.ageBand}`).toBe(
        'pending-clinician-review',
      );
    }
  });
});

describe('age coverage', () => {
  it.each(EXPECTED_COUNTRIES)(
    '%s: every month from 0 to 18 years maps to exactly one band with a protocol',
    (country) => {
      for (let month = 0; month < MAX_MONTHS; month++) {
        const group = protocolGroupForMonths(country, month);
        const lookup = loadProtocol(country, group);
        expect(lookup.status, `${country} month ${month}`).toBe('ok');
        const covering = PROTOCOL_AGE_GROUPS.filter((g) => {
          const l = loadProtocol(country, g);
          return (
            l.status === 'ok' &&
            month >= l.file.ageCoverage.minMonths &&
            month < l.file.ageCoverage.maxMonths
          );
        });
        expect(covering, `${country} month ${month}`).toEqual([group]);
      }
    },
  );

  it('file coverage metadata is contiguous from 0 to 18 years', () => {
    for (const country of EXPECTED_COUNTRIES) {
      const ranges = PROTOCOL_AGE_GROUPS.map((g) => {
        const l = loadProtocol(country, g);
        if (l.status !== 'ok') throw new Error(`${country} ${g} missing`);
        return l.file.ageCoverage;
      });
      expect(ranges[0].minMonths).toBe(0);
      for (let i = 1; i < ranges.length; i++) {
        expect(ranges[i].minMonths).toBe(ranges[i - 1].maxMonths);
      }
      expect(ranges[ranges.length - 1].maxMonths).toBe(MAX_MONTHS);
    }
  });

  it.each(['US', 'UK', 'ES'] as const)(
    '%s: routing boundaries (11 vs 12 months, 7y11m vs 8y0m, 17y11m, adults)',
    (country) => {
      const g = (m: number) => protocolGroupForMonths(country, m);
      expect(g(0)).toBe('infant');
      expect(g(11)).toBe('infant');
      expect(g(12)).toBe('child');
      expect(g(7 * 12 + 11)).toBe('child');
      expect(g(8 * 12)).toBe('older');
      expect(g(17 * 12 + 11)).toBe('older');
      expect(g(18 * 12)).toBe('older'); // adults share the oldest band
      expect(g(60 * 12)).toBe('older');
    },
  );
});

describe('graph integrity', () => {
  it('no dead ends, no trapped cycles, nothing unreachable', () => {
    for (const f of files) {
      const label = `${f.country} ${f.ageBand}`;
      expect(findDeadEnds(f.graph), label).toEqual([]);
      expect(findNodesWithoutExit(f.graph), label).toEqual([]);
      expect(findUnreachable(f.graph), label).toEqual([]);
    }
  });

  it('every node cites at least one valid source', () => {
    for (const f of files) {
      for (const n of f.graph.nodes) {
        expect(
          n.sourceRefs.length,
          `${f.country} ${f.ageBand} ${n.id}`,
        ).toBeGreaterThan(0);
        for (const ref of n.sourceRefs) {
          expect(ref).toBeLessThan(f.sources.length);
        }
      }
    }
  });

  it('every listed source is cited by at least one node', () => {
    for (const f of files) {
      const cited = new Set(f.graph.nodes.flatMap(nodeSourceRefs));
      f.sources.forEach((s, i) => {
        expect(cited.has(i), `${f.country} ${f.ageBand}: ${s.url}`).toBe(true);
      });
    }
  });

  it('every source URL is https and listed in docs/SOURCES.md', () => {
    for (const f of files) {
      for (const s of f.sources) {
        expect(s.url.startsWith('https://'), s.url).toBe(true);
        expect(
          sourcesMd.includes(s.url),
          `${s.url} missing from SOURCES.md`,
        ).toBe(true);
      }
    }
  });

  it('every flow ends in the emergency services and recovered outcomes and contains CPR', () => {
    for (const f of files) {
      const kinds = f.graph.nodes.map((n) => n.kind);
      const outcomes = f.graph.nodes.flatMap((n) =>
        n.kind === 'terminal' ? [n.outcome] : [],
      );
      expect(outcomes).toContain('emergency-services');
      expect(outcomes).toContain('recovered');
      expect(kinds).toContain('cpr');
    }
  });

  it('CPR nodes carry numbers inside the sourced ranges', () => {
    for (const f of files) {
      for (const n of f.graph.nodes) {
        if (n.kind !== 'cpr') continue;
        expect(n.rateMin).toBe(100);
        expect(n.rateMax).toBe(120);
        expect(n.compressions).toBe(30);
        expect(n.breaths).toBe(2);
      }
    }
  });
});

describe('maneuver and cpr nodes', () => {
  const fixture = () =>
    clone(
      files.find(
        (f) => f.country === 'US' && f.ageBand === 'older',
      ) as ProtocolFile,
    );
  const ok = (f: ProtocolFile) => ProtocolFileSchema.safeParse(f).success;
  type Loose = Record<string, unknown> & { exits?: Record<string, unknown> };
  const node = (f: ProtocolFile, kind: string) =>
    f.graph.nodes.find((n) => n.kind === kind) as unknown as Loose;

  it('accepts the real files', () => {
    expect(ok(fixture())).toBe(true);
  });

  it('rejects a loop without exits or with a missing exit', () => {
    const none = fixture();
    delete node(none, 'maneuver').exits;
    expect(ok(none)).toBe(false);
    const partial = fixture();
    delete node(partial, 'maneuver').exits?.unresponsive;
    expect(ok(partial)).toBe(false);
  });

  it('rejects a loop without actions or with a zero count', () => {
    const none = fixture();
    node(none, 'maneuver').actions = [];
    expect(ok(none)).toBe(false);
    const zero = fixture();
    const m = zero.graph.nodes.find((n) => n.kind === 'maneuver');
    if (m?.kind === 'maneuver') m.actions[0].count = 0;
    expect(ok(zero)).toBe(false);
  });

  it('rejects unknown exit targets and exits to the wrong terminal', () => {
    const unknown = fixture();
    const m = unknown.graph.nodes.find((n) => n.kind === 'maneuver');
    if (m?.kind === 'maneuver') m.exits.unresponsive.next = 'nowhere';
    expect(ok(unknown)).toBe(false);
    const wrong = fixture();
    const w = wrong.graph.nodes.find((n) => n.kind === 'maneuver');
    if (w?.kind === 'maneuver') w.exits.recovered.next = 'emergency-services';
    expect(ok(wrong)).toBe(false);
  });

  it('rejects duplicate action ids', () => {
    const f = fixture();
    const m = f.graph.nodes.find((n) => n.kind === 'maneuver');
    if (m?.kind === 'maneuver') m.actions[1].id = m.actions[0].id;
    expect(ok(f)).toBe(false);
  });

  it('rejects a cpr node without exits or with an unknown or wrong exit', () => {
    const none = fixture();
    delete node(none, 'cpr').exits;
    expect(ok(none)).toBe(false);
    const unknown = fixture();
    const c = unknown.graph.nodes.find((n) => n.kind === 'cpr');
    if (c?.kind === 'cpr') c.exits.helpArrives.next = 'nowhere';
    expect(ok(unknown)).toBe(false);
    const wrong = fixture();
    const w = wrong.graph.nodes.find((n) => n.kind === 'cpr');
    if (w?.kind === 'cpr') w.exits.helpArrives.next = 'recovered';
    expect(ok(wrong)).toBe(false);
  });

  it('rejects a cpr node without a breath phase and a bad part source ref', () => {
    const none = fixture();
    delete node(none, 'cpr').breathPhase;
    expect(ok(none)).toBe(false);
    const ref = fixture();
    const c = ref.graph.nodes.find((n) => n.kind === 'cpr');
    if (c?.kind === 'cpr') c.breathPhase.sourceRefs = [99];
    expect(ok(ref)).toBe(false);
  });

  it('every loop and cpr node of the real files has both exits', () => {
    for (const f of files) {
      for (const n of f.graph.nodes) {
        if (n.kind === 'maneuver') {
          expect(Object.keys(n.exits).sort(), n.id).toEqual([
            'recovered',
            'unresponsive',
          ]);
        }
        if (n.kind === 'cpr') {
          expect(Object.keys(n.exits).sort(), n.id).toEqual([
            'helpArrives',
            'recovered',
          ]);
        }
      }
    }
  });
});

describe('schema rejects bad files', () => {
  const rejects = (f: unknown) =>
    expect(ProtocolFileSchema.safeParse(f).success).toBe(false);

  it('accepts the unmodified fixture', () => {
    expect(ProtocolFileSchema.safeParse(usInfant()).success).toBe(true);
  });

  it('accepts step `when` values and rejects others or `when` on other kinds', () => {
    const ok = usInfant();
    const step = ok.graph.nodes.find((x) => x.kind === 'step');
    if (step?.kind === 'step') step.when = 'cannot-call';
    expect(ProtocolFileSchema.safeParse(ok).success).toBe(true);
    const bad = usInfant();
    const s2 = bad.graph.nodes.find((x) => x.kind === 'step');
    if (s2?.kind === 'step') (s2 as { when?: string }).when = 'sometimes';
    rejects(bad);
    // Only steps carry `when`: zod strips it elsewhere, it is not part of the type.
    const dec = ProtocolFileSchema.parse(usInfant()).graph.nodes.find(
      (x) => x.kind === 'decision',
    );
    expect(dec && 'when' in dec).toBe(false);
  });

  it('unknown next target', () => {
    const f = usInfant();
    const n = f.graph.nodes.find((x) => x.kind === 'step');
    if (n?.kind === 'step') n.next = 'missing';
    rejects(f);
  });

  it('unknown decision target', () => {
    const f = usInfant();
    const n = f.graph.nodes.find((x) => x.kind === 'decision');
    if (n?.kind === 'decision') n.options[0].next = 'missing';
    rejects(f);
  });

  it('missing or invalid source refs', () => {
    const none = usInfant();
    none.graph.nodes[0].sourceRefs = [];
    rejects(none);
    const bad = usInfant();
    bad.graph.nodes[0].sourceRefs = [99];
    rejects(bad);
  });

  it('unreachable node', () => {
    const f = usInfant();
    f.graph.nodes.push({
      id: 'orphan',
      kind: 'terminal',
      text: 'x',
      spoken: 'x',
      animation: 'none',
      sourceRefs: [0],
      outcome: 'recovered',
    });
    rejects(f);
  });

  it('cycle that cannot exit', () => {
    const f = usInfant();
    f.graph.nodes.push(
      {
        id: 'loop-a',
        kind: 'step',
        text: 'a',
        spoken: 'a',
        animation: 'none',
        sourceRefs: [0],
        next: 'loop-b',
      },
      {
        id: 'loop-b',
        kind: 'step',
        text: 'b',
        spoken: 'b',
        animation: 'none',
        sourceRefs: [0],
        next: 'loop-a',
      },
    );
    const n = f.graph.nodes.find((x) => x.kind === 'step');
    if (n?.kind === 'step') n.next = 'loop-a';
    rejects(f);
  });

  it('missing spoken text or unknown animation', () => {
    const noSpoken = usInfant();
    delete (noSpoken.graph.nodes[0] as { spoken?: string }).spoken;
    rejects(noSpoken);
    const badAnim = usInfant();
    (badAnim.graph.nodes[0] as { animation: string }).animation = 'dance';
    rejects(badAnim);
  });

  it('missing entry, duplicate ids, bad status, http url, bad semver', () => {
    const noEntry = usInfant();
    noEntry.graph.entry = 'nope';
    rejects(noEntry);
    const dup = usInfant();
    dup.graph.nodes.push(dup.graph.nodes[0]);
    rejects(dup);
    rejects({ ...usInfant(), reviewStatus: 'final' });
    const http = usInfant();
    http.sources[0].url = http.sources[0].url.replace('https://', 'http://');
    rejects(http);
    rejects({ ...usInfant(), contentVersion: '1.0' });
    rejects({ ...usInfant(), schemaVersion: 1 });
    // A cached file from before maneuver loops must never be parsed as v3.
    rejects({ ...usInfant(), schemaVersion: 2 });
  });

  it('helpers report the problems directly', () => {
    const f = usInfant();
    f.graph.nodes.push({
      id: 'orphan',
      kind: 'terminal',
      text: 'x',
      spoken: 'x',
      animation: 'none',
      sourceRefs: [0],
      outcome: 'recovered',
    });
    expect(findUnreachable(f.graph)).toEqual(['orphan']);
  });
});

describe('decision auto answers', () => {
  const rejects = (f: unknown) =>
    expect(ProtocolFileSchema.safeParse(f).success).toBe(false);
  const older = (country: Country): ProtocolFile => {
    const r = loadProtocol(country, 'older');
    if (r.status !== 'ok') throw new Error('older fixture missing');
    return clone(r.file);
  };

  it('only the UK and ES older child or adult question has one', () => {
    const withAuto = files.flatMap((f) =>
      f.graph.nodes.flatMap((n) =>
        n.kind === 'decision' && n.autoAnswer
          ? [`${f.country}-${f.ageBand}:${n.id}`]
          : [],
      ),
    );
    expect(withAuto.sort()).toEqual(['ES-older:u-age', 'UK-older:u-age']);
  });

  it.each(['UK', 'ES'] as const)(
    '%s older auto answer follows the 18 year threshold in the data',
    (country) => {
      const f = older(country);
      const node = f.graph.nodes.find((n) => n.id === 'u-age');
      if (node?.kind !== 'decision') throw new Error('u-age missing');
      expect(node.autoAnswer?.ageMonthsBelow).toBe(18 * 12);
      expect(autoAnswerTarget(node, 215)).toBe('u-airway5');
      expect(autoAnswerTarget(node, 216)).toBe('u-cpr');
      expect(autoAnswerTarget(node, 96)).toBe('u-airway5');
      expect(autoAnswerTarget(node, 600)).toBe('u-cpr');
      expect(autoAnswerTarget(node, null)).toBeNull();
    },
  );

  it('returns null for nodes without an auto answer', () => {
    const f = usInfant();
    for (const n of f.graph.nodes) expect(autoAnswerTarget(n, 100)).toBeNull();
  });

  it('rejects an auto answer pointing outside the options or at one target', () => {
    const outside = older('UK');
    const n1 = outside.graph.nodes.find((n) => n.id === 'u-age');
    if (n1?.kind === 'decision' && n1.autoAnswer)
      n1.autoAnswer.below = 'recovered';
    rejects(outside);
    const same = older('UK');
    const n2 = same.graph.nodes.find((n) => n.id === 'u-age');
    if (n2?.kind === 'decision' && n2.autoAnswer)
      n2.autoAnswer.atOrAbove = n2.autoAnswer.below;
    rejects(same);
    const bad = older('UK');
    const n3 = bad.graph.nodes.find((n) => n.id === 'u-age');
    if (n3?.kind === 'decision' && n3.autoAnswer)
      n3.autoAnswer.ageMonthsBelow = 0;
    rejects(bad);
  });

  it('stays valid with graph integrity checks', () => {
    for (const c of ['UK', 'ES'] as const) {
      const f = older(c);
      expect(ProtocolFileSchema.safeParse(f).success).toBe(true);
      expect(findUnreachable(f.graph)).toEqual([]);
      expect(findNodesWithoutExit(f.graph)).toEqual([]);
    }
  });
});

describe('Spanish content decisions', () => {
  const es = (band: 'infant' | 'child' | 'older') => {
    const r = loadProtocol('ES', band);
    if (r.status !== 'ok') throw new Error('ES fixture missing');
    return r.file;
  };

  it('never mentions 061', () => {
    for (const b of ['infant', 'child', 'older'] as const) {
      expect(JSON.stringify(es(b).graph)).not.toContain('061');
    }
  });

  it('gives a centimetre figure next to one third for infants and children', () => {
    const depth = (b: 'infant' | 'child') => {
      const n = es(b).graph.nodes.find((x) => x.id === 'u-cpr');
      return n?.kind === 'cpr' ? n : null;
    };
    expect(depth('infant')?.depth).toMatch(/un tercio.*4 cm/);
    expect(depth('infant')?.note).toMatch(/4 cm/);
    expect(depth('child')?.depth).toMatch(/un tercio.*5 cm/);
    expect(depth('child')?.note).toMatch(/5 cm/);
  });

  it('uses the tú form in every Spanish node text', () => {
    for (const b of ['infant', 'child', 'older'] as const) {
      const all = es(b)
        .graph.nodes.flatMap((n) => spokenUnits(n))
        .flatMap((u) => [u.text, u.note ?? ''])
        .join(' ');
      expect(all).not.toMatch(/\busted(es)?\b/i);
    }
  });
});

describe('loader', () => {
  it('returns unavailable for a country and band without a file', () => {
    expect(loadProtocol('US', 'infant', []).status).toBe('unavailable');
  });

  it('invalid entries are skipped by the loader', () => {
    const invalid = ProtocolFileSchema.safeParse({});
    expect(
      loadProtocol('US', 'infant', [{ path: 'x', result: invalid }]).status,
    ).toBe('unavailable');
  });
});
