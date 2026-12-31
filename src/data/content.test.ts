import { spokenUnits } from '../../scripts/spoken.mjs';
import { protocolEntries } from './loader';
import type { ProtocolFile, ProtocolNode } from './schema';

type TextNode = Exclude<ProtocolNode, { kind: 'maneuver' }>;

/** Screen content rules (docs/AUDIT-protocol-ux.md). */
const MAX_TEXT_WORDS = 14;
const MAX_NOTE_WORDS = 16;
const MAX_LABEL_WORDS = 5;

const files: ProtocolFile[] = protocolEntries.flatMap((e) =>
  e.result.success ? [e.result.data] : [],
);

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean);
const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();

/** Share of words two texts have in common (Jaccard on word sets). */
function similarity(a: string, b: string): number {
  const x = new Set(norm(a).split(' '));
  const y = new Set(norm(b).split(' '));
  const common = [...x].filter((w) => y.has(w)).length;
  return common / (x.size + y.size - common);
}

const label = (f: ProtocolFile) => `${f.country} ${f.ageBand}`;

/** Every text of a file that is shown with its own voice clip. */
function units(f: ProtocolFile) {
  return f.graph.nodes.flatMap((n) =>
    spokenUnits(n).map((u) => ({
      node: n,
      id: u.id,
      text: u.text,
      note: u.note,
      /** A caution is a note sized text on its own. */
      isCaution: /\.(breath)?caution$/.test(u.id),
    })),
  );
}

describe('protocol screen content rules', () => {
  it('loads all nine files', () => {
    expect(files).toHaveLength(9);
  });

  describe.each(files.map((f) => [label(f), f] as const))('%s', (_n, f) => {
    const nodes = f.graph.nodes;

    it(`text is one sentence of at most ${MAX_TEXT_WORDS} words`, () => {
      for (const u of units(f).filter((x) => !x.isCaution)) {
        const w = words(u.text).length;
        expect(w, `${u.id}: "${u.text}"`).toBeLessThanOrEqual(MAX_TEXT_WORDS);
        // One sentence: no sentence end followed by more text.
        expect(u.text, u.id).not.toMatch(/[.!?]\s+\S/);
        expect(u.text, u.id).toMatch(
          u.node.kind === 'decision' ? /\?$/ : /\.$/,
        );
        expect(u.text, u.id).not.toContain('\u2014');
      }
    });

    it(`note is a short caution (at most ${MAX_NOTE_WORDS} words) that does not repeat the text`, () => {
      for (const u of units(f)) {
        // A loop caution is a note on its own, so it has no text to repeat.
        const note = u.isCaution ? u.text : u.note;
        if (note === undefined) continue;
        expect(words(note).length, `${u.id}: "${note}"`).toBeLessThanOrEqual(
          MAX_NOTE_WORDS,
        );
        expect(note, u.id).not.toContain('\u2014');
        if (u.isCaution) continue;
        expect(norm(u.text).includes(norm(note)), u.id).toBe(false);
        expect(norm(note).includes(norm(u.text)), u.id).toBe(false);
      }
    });

    it(`option and exit labels have at most ${MAX_LABEL_WORDS} words`, () => {
      const labels = nodes.flatMap((n) => {
        if (n.kind === 'decision') return n.options.map((o) => [n.id, o.label]);
        if (n.kind === 'maneuver' || n.kind === 'cpr') {
          return Object.values(n.exits).map((e) => [n.id, e.label]);
        }
        return [];
      });
      expect(labels.length).toBeGreaterThan(0);
      for (const [id, text] of labels) {
        expect(words(text).length, `${id}: "${text}"`).toBeLessThanOrEqual(
          MAX_LABEL_WORDS,
        );
      }
    });

    it('no two parts of one loop or CPR node repeat the same text', () => {
      for (const n of nodes) {
        if (n.kind !== 'maneuver' && n.kind !== 'cpr') continue;
        const own = units(f).filter((u) => u.node === n && !u.isCaution);
        own.forEach((a, i) =>
          own.slice(i + 1).forEach((b) => {
            // The lone rescuer cue deliberately reuses the u-alone wording.
            expect(norm(a.text), `${a.id} vs ${b.id}`).not.toBe(norm(b.text));
          }),
        );
      }
    });

    it('no two nodes share the same or near identical text, except repeated checks', () => {
      const check = (a: TextNode, b: TextNode) => {
        // Deliberate: the same question asked after back blows and after
        // thrusts, with different targets (see docs/AUDIT-protocol-ux.md).
        if (a.kind === 'decision' && b.kind === 'decision') return;
        expect(norm(a.text), `${a.id} vs ${b.id}`).not.toBe(norm(b.text));
        expect(similarity(a.text, b.text), `${a.id} vs ${b.id}`).toBeLessThan(
          0.85,
        );
      };
      // Loop nodes have no text of their own (their parts are checked above).
      const texted = nodes.filter((n): n is TextNode => n.kind !== 'maneuver');
      texted.forEach((a, i) => texted.slice(i + 1).forEach((b) => check(a, b)));
    });
  });
});

/**
 * Safety cautions that shortening must never drop. Each rule names the
 * caution; a protocol file passes when some node carries it. The patterns
 * cover English and Spanish. A clinician decides if one is ever relaxed.
 */
describe('retained safety content', () => {
  describe.each(files.map((f) => [label(f), f] as const))('%s', (_n, f) => {
    const nodes = f.graph.nodes;
    const byId = (id: string) =>
      nodes.find((n) => n.id === id) as TextNode | undefined;
    const es = f.language === 'es';
    const young = f.ageBand !== 'older';
    const maneuvers = nodes.flatMap((n) => (n.kind === 'maneuver' ? [n] : []));
    const cpr = nodes.flatMap((n) => (n.kind === 'cpr' ? [n] : []))[0];

    it('never sweep the mouth blindly, written and spoken, on every maneuver loop', () => {
      expect(maneuvers.length).toBeGreaterThan(0);
      for (const m of maneuvers) {
        expect(m.caution?.text, m.id).toMatch(/sweep blindly|a ciegas/i);
        expect(m.caution?.spoken, m.id).toMatch(/sweep blindly|a ciegas/i);
      }
    });

    it('keep pushing when you cannot or will not give breaths, on the airway step', () => {
      const re = /keep pushing|sigue con las compresiones|sigue comprimiendo/i;
      if (f.country === 'US' && f.ageBand === 'older') {
        // Compression only; the caution sits on the breath caution of the CPR node.
        expect(cpr.breathCaution?.text).toMatch(re);
        expect(cpr.breathCaution?.spoken).toMatch(re);
        return;
      }
      const n = byId(young ? 'u-airway' : 'u-airway5');
      expect(n?.note).toMatch(re);
      expect(n?.spoken).toMatch(re);
    });

    it('stay with the coughing person and do not hit or finger sweep', () => {
      const n = byId('cough-watch');
      expect(n?.text).toMatch(/stay close|quédate a su lado/i);
      expect(n?.note).toMatch(/do not|no le des/i);
    });

    it('sends someone for an AED in its own step after laying down', () => {
      const lay = byId('u-lay');
      expect(lay?.kind === 'step' && lay.next).toBe('u-aed');
      expect(byId('u-aed')?.text).toMatch(/\b(AED|DEA)\b/);
    });

    it('UK and ES older say not to fetch the AED yourself', () => {
      if (f.ageBand !== 'older' || f.country === 'US') return;
      expect(byId('u-aed')?.note).toMatch(
        es ? /no lo busques tú/i : /do not fetch it yourself/i,
      );
    });

    it('the automatic CPR keeps the stop rule, written and spoken', () => {
      const re = es ? /no puedas continuar/i : /you cannot continue/i;
      expect(cpr.caution?.text).toMatch(re);
      expect(cpr.caution?.spoken).toMatch(re);
    });

    it('has a call step for each phone answer', () => {
      const call = byId('call-help');
      const shout = byId('call-shout');
      expect(call?.kind === 'step' && call.when).toBe('can-call');
      expect(shout?.kind === 'step' && shout.when).toBe('cannot-call');
    });

    it('infant and child files keep the lone rescuer step and a cue timed per country', () => {
      const n = byId('u-alone');
      if (!young) {
        expect(n).toBeUndefined();
        expect(cpr.cue).toBeUndefined();
        return;
      }
      expect(n?.kind === 'step' && n.when).toBe('cannot-call');
      // Sourced rule (docs/research/time-limits.md): ERC, UK and ES say
      // 1 minute, the US sources say about 2 minutes (owner decision M26).
      const seconds = f.country === 'US' ? 120 : 60;
      expect(cpr.cue?.afterSeconds).toBe(seconds);
      expect(cpr.cue?.text).toBe(n?.text);
      // The wording states the same number of minutes as the data.
      const minutes = String(seconds / 60);
      expect(cpr.cue?.text).toMatch(new RegExp(`\\b${minutes} minut`));
    });

    it('maneuver loops count 5 repetitions per action and leave only by exits', () => {
      for (const m of maneuvers) {
        expect(m.actions.length, m.id).toBe(2);
        expect(m.actions[0].id, m.id).toBe('back-blows');
        for (const a of m.actions) expect(a.count, a.id).toBe(5);
        expect(m.exits.unresponsive.next, m.id).toBe('u-lay');
      }
    });

    it('infant files name the breastbone for chest thrusts', () => {
      if (f.ageBand !== 'infant' || f.country === 'UK') return;
      const m = maneuvers[0];
      const chest = m.actions.find((a) => a.id === 'chest-thrusts');
      const setup = (chest?.setup ?? []).map((x) => x.text).join(' ');
      expect(setup).toMatch(es ? /esternón/i : /breastbone/i);
    });
  });

  it('US infant forbids abdominal thrusts on a baby', () => {
    const us = files.find((f) => f.country === 'US' && f.ageBand === 'infant');
    const m = us?.graph.nodes.find((x) => x.kind === 'maneuver');
    const chest =
      m?.kind === 'maneuver' && m.actions.find((a) => a.id === 'chest-thrusts');
    expect(chest && chest.note).toMatch(/abdominal thrusts on a baby/i);
  });
});
