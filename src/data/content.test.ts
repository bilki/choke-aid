import { protocolEntries } from './loader';
import type { ProtocolFile, ProtocolNode } from './schema';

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

describe('protocol screen content rules', () => {
  it('loads all nine files', () => {
    expect(files).toHaveLength(9);
  });

  describe.each(files.map((f) => [label(f), f] as const))('%s', (_n, f) => {
    const nodes = f.graph.nodes;

    it(`text is one sentence of at most ${MAX_TEXT_WORDS} words`, () => {
      for (const n of nodes) {
        const w = words(n.text).length;
        expect(w, `${n.id}: "${n.text}"`).toBeLessThanOrEqual(MAX_TEXT_WORDS);
        // One sentence: no sentence end followed by more text.
        expect(n.text, n.id).not.toMatch(/[.!?]\s+\S/);
        expect(n.text, n.id).toMatch(n.kind === 'decision' ? /\?$/ : /\.$/);
        expect(n.text, n.id).not.toContain('\u2014');
      }
    });

    it(`note is a short caution (at most ${MAX_NOTE_WORDS} words) that does not repeat the text`, () => {
      for (const n of nodes) {
        if (n.note === undefined) continue;
        expect(
          words(n.note).length,
          `${n.id}: "${n.note}"`,
        ).toBeLessThanOrEqual(MAX_NOTE_WORDS);
        expect(norm(n.text).includes(norm(n.note)), n.id).toBe(false);
        expect(norm(n.note).includes(norm(n.text)), n.id).toBe(false);
        expect(n.note, n.id).not.toContain('\u2014');
      }
    });

    it(`option labels have at most ${MAX_LABEL_WORDS} words`, () => {
      for (const n of nodes) {
        if (n.kind !== 'decision') continue;
        for (const o of n.options) {
          expect(
            words(o.label).length,
            `${n.id}: "${o.label}"`,
          ).toBeLessThanOrEqual(MAX_LABEL_WORDS);
        }
      }
    });

    it('no two nodes share the same or near identical text, except repeated checks', () => {
      const check = (a: ProtocolNode, b: ProtocolNode) => {
        // Deliberate: the same question asked after back blows and after
        // thrusts, with different targets (see docs/AUDIT-protocol-ux.md).
        if (a.kind === 'decision' && b.kind === 'decision') return;
        expect(norm(a.text), `${a.id} vs ${b.id}`).not.toBe(norm(b.text));
        expect(similarity(a.text, b.text), `${a.id} vs ${b.id}`).toBeLessThan(
          0.85,
        );
      };
      nodes.forEach((a, i) => nodes.slice(i + 1).forEach((b) => check(a, b)));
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
    const byId = (id: string) => nodes.find((n) => n.id === id);
    const es = f.language === 'es';
    const young = f.ageBand !== 'older';
    const hasBoth = (id: string, re: RegExp) => {
      const n = byId(id);
      return { note: n?.note ?? '', spoken: n?.spoken ?? '', re };
    };

    it('never sweep the mouth blindly, written and spoken, on the check after the thrusts', () => {
      const id = ['abdominal-check', 'chest-check', 'thrust-check'].find((x) =>
        byId(x),
      );
      expect(id).toBeDefined();
      const c = hasBoth(id ?? '', /sweep blindly|a ciegas/i);
      expect(c.note).toMatch(c.re);
      expect(c.spoken).toMatch(c.re);
    });

    it('keep pushing when you cannot or will not give breaths, on the airway step', () => {
      const id = young
        ? 'u-airway'
        : f.country === 'US'
          ? 'u-breaths'
          : 'u-airway5';
      const c = hasBoth(
        id,
        /keep pushing|sigue con las compresiones|sigue comprimiendo/i,
      );
      expect(c.note).toMatch(c.re);
      expect(c.spoken).toMatch(c.re);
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

    it('the CPR check keeps the stop rule', () => {
      const re = es ? /no puedas continuar/i : /you cannot continue/i;
      expect(byId('u-check')?.note).toMatch(re);
      expect(byId('u-check')?.spoken).toMatch(re);
    });

    it('has a call step for each phone answer', () => {
      const call = byId('call-help');
      const shout = byId('call-shout');
      expect(call?.kind === 'step' && call.when).toBe('can-call');
      expect(shout?.kind === 'step' && shout.when).toBe('cannot-call');
    });

    it('infant and child files keep the lone rescuer step for no phone', () => {
      if (!young) return;
      const n = byId('u-alone');
      expect(n?.kind === 'step' && n.when).toBe('cannot-call');
    });

    it('infant files name the breastbone for chest thrusts', () => {
      if (f.ageBand !== 'infant' || f.country === 'UK') return;
      expect(`${byId('ct-hands')?.text}`).toMatch(
        es ? /esternón/i : /breastbone/i,
      );
    });
  });

  it('US infant forbids abdominal thrusts on a baby', () => {
    const us = files.find((f) => f.country === 'US' && f.ageBand === 'infant');
    const n = us?.graph.nodes.find((x) => x.id === 'chest-thrusts');
    expect(n?.note).toMatch(/abdominal thrusts on a baby/i);
  });
});
