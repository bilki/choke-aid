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
