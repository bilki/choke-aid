import sourcesMd from '../../docs/SOURCES.md?raw';
import { COUNTRY_INFO, type Country } from '../domain/countries';
import {
  loadProtocol,
  protocolEntries,
  protocolGroupForMonths,
} from './loader';
import {
  PROTOCOL_AGE_GROUPS,
  ProtocolFileSchema,
  findDeadEnds,
  findNodesWithoutExit,
  findUnreachable,
  type ProtocolFile,
} from './schema';

/**
 * Countries the full coverage matrix must hold for. Part A of FEAT-003 only
 * ships US data.
 * TODO(FEAT-003 parts B and C): add 'UK' and 'ES' here (finally use COUNTRIES)
 * when their files land.
 */
const EXPECTED_COUNTRIES: readonly Country[] = ['US'];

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
      const cited = new Set(f.graph.nodes.flatMap((n) => n.sourceRefs));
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

describe('schema rejects bad files', () => {
  const rejects = (f: unknown) =>
    expect(ProtocolFileSchema.safeParse(f).success).toBe(false);

  it('accepts the unmodified fixture', () => {
    expect(ProtocolFileSchema.safeParse(usInfant()).success).toBe(true);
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
        sourceRefs: [0],
        next: 'loop-b',
      },
      {
        id: 'loop-b',
        kind: 'step',
        text: 'b',
        sourceRefs: [0],
        next: 'loop-a',
      },
    );
    const n = f.graph.nodes.find((x) => x.kind === 'step');
    if (n?.kind === 'step') n.next = 'loop-a';
    rejects(f);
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
  });

  it('helpers report the problems directly', () => {
    const f = usInfant();
    f.graph.nodes.push({
      id: 'orphan',
      kind: 'terminal',
      text: 'x',
      sourceRefs: [0],
      outcome: 'recovered',
    });
    expect(findUnreachable(f.graph)).toEqual(['orphan']);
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
