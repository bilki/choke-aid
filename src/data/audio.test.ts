import { createHash } from 'node:crypto';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { ANIMATION_IDS } from '../illustrations/ids';
import { deriveSpoken, spokenUnits } from '../../scripts/spoken.mjs';
import voicesConfig from '../../scripts/tts/voices.json';
import manifest from './audio-manifest.json';
import { protocolEntries } from './loader';

/** Build-time drift check. Fix failures with `npm run audio`. */
const audioDir = join(process.cwd(), 'public/audio');
const hint = '(run npm run audio)';

type Manifest = {
  voices: Record<string, { voice: string }>;
  nodes: Record<string, Record<string, Record<string, string>>>;
};
const m = manifest as Manifest;
const voiceConfigs = voicesConfig.voices as Record<string, { id: string }>;

function key(voiceId: string, spoken: string): string {
  return createHash('sha256')
    .update(`${voiceId}\n${spoken}`)
    .digest('hex')
    .slice(0, 16);
}

const files = protocolEntries.flatMap((e) =>
  e.result.success ? [e.result.data] : [],
);

describe('audio manifest', () => {
  it('covers all 9 protocol files', () => {
    expect(files).toHaveLength(9);
  });

  it('uses the voices configured in scripts/tts/voices.json', () => {
    for (const [country, v] of Object.entries(m.voices)) {
      expect(v.voice, country).toBe(voiceConfigs[country]?.id);
    }
  });

  it('every voiced part of a node has spoken text, a valid animation and a matching clip', () => {
    const used = new Set<string>();
    for (const f of files) {
      const voice = m.voices[f.country]?.voice;
      expect(voice, `voice for ${f.country}`).toBeTruthy();
      const entries = m.nodes[f.country]?.[f.ageBand] ?? {};
      const parts = f.graph.nodes.flatMap((n) => spokenUnits(n));
      expect(Object.keys(entries).sort(), `${f.country}/${f.ageBand}`).toEqual(
        parts.map((u) => u.id).sort(),
      );
      for (const n of f.graph.nodes) {
        const where = `${f.country}/${f.ageBand}/${n.id}`;
        const anims = [
          ...('animation' in n ? [n.animation] : []),
          ...(n.kind === 'maneuver'
            ? n.actions.flatMap((a) => [
                a.animation,
                ...(a.setup ?? []).map((s) => s.animation),
              ])
            : []),
          ...(n.kind === 'cpr' ? [n.breathPhase.animation] : []),
        ];
        for (const a of anims) expect(ANIMATION_IDS, where).toContain(a);
      }
      for (const u of parts) {
        const where = `${f.country}/${f.ageBand}/${u.id}`;
        expect(u.holder.spoken.trim(), where).not.toBe('');
        expect(entries[u.id], `${where} ${hint}`).toBe(
          key(voice, u.holder.spoken),
        );
        used.add(entries[u.id]);
      }
    }
    const onDisk = readdirSync(audioDir).filter((n) => n.endsWith('.mp3'));
    for (const k of used) {
      const name = `${k}.mp3`;
      expect(onDisk, `missing ${name} ${hint}`).toContain(name);
      expect(statSync(join(audioDir, name)).size, name).toBeGreaterThan(0);
    }
    expect(
      onDisk.filter((n) => !used.has(n.replace(/\.mp3$/, ''))),
      `orphan clips ${hint}`,
    ).toEqual([]);
  });
});

/**
 * Binding rule: the voice must not say less than the screen. `spoken` is the
 * displayed text plus the note, with emergency numbers digit by digit and
 * units spelled out (scripts/spoken.mjs). Fix failures with `npm run spoken`.
 */
describe('spoken covers text and note', () => {
  const NEGATIONS: Record<string, RegExp> = {
    en: /\b(do not|don't|never|not|no|only|without|alone|if)\b/gi,
    es: /\b(no|nunca|solo|sola|sin|ni|si)\b/giu,
  };
  const count = (s: string, re: RegExp) => s.match(re)?.length ?? 0;
  const nodes = files.flatMap((f) =>
    f.graph.nodes.flatMap((node) =>
      spokenUnits(node).map((u) => ({
        f,
        // text, note and spoken of one voiced part of a node
        n: { text: u.text, note: u.note, spoken: u.holder.spoken },
        where: `${f.country}/${f.ageBand}/${u.id}`,
      })),
    ),
  );

  it('is derived from text and note', () => {
    for (const { f, n, where } of nodes) {
      expect(
        n.spoken,
        `${where} (run npm run spoken, then npm run audio)`,
      ).toBe(deriveSpoken(n.text, n.note, f.country));
    }
  });

  it('voices every number, caution and condition of text and note', () => {
    for (const { f, n, where } of nodes) {
      const shown = [n.text, n.note ?? ''].join(' ');
      // "9 9 9" back to 999 so numbers can be compared.
      const heard = n.spoken.replace(/\b(\d) (\d) (\d)\b/g, '$1$2$3');
      const nums = (x: string) =>
        (x.match(/\d+(?:\.\d+)?/g) ?? []).sort().join(',');
      expect(nums(heard), `${where} numbers`).toBe(nums(shown));
      const re = NEGATIONS[f.language] ?? NEGATIONS.en!;
      expect(count(n.spoken, re), `${where} cautions`).toBeGreaterThanOrEqual(
        count(shown, re),
      );
      if (n.note) {
        // Same speech form as the voice (for example "cm" spelled out).
        expect(heard, `${where} note`).toContain(
          deriveSpoken(n.note, undefined, f.country)
            .replace(/\b(\d) (\d) (\d)\b/g, '$1$2$3')
            .replace(/[.!?]$/, ''),
        );
      }
    }
  });
});
