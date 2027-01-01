import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = join(__dirname);
const css = readdirSync(dir)
  .filter((f) => f.endsWith('.css'))
  .map((f) => ({ f, text: readFileSync(join(dir, f), 'utf8') }));
// The Guide is decorative and may animate (reduced motion turns it off).
const other = css.filter(({ f }) => f !== 'guide.css');
const guide = css.find(({ f }) => f === 'guide.css')!;

describe('styles', () => {
  it('have no looping or decorative animation outside the Guide', () => {
    for (const { f, text } of other) {
      expect(text, f).not.toMatch(/animation-iteration-count|infinite/);
      expect(text, f).not.toMatch(/\banimation:[^;]*\binfinite\b/);
    }
  });

  it('keep @keyframes outside the Guide only for the sheet slide-in', () => {
    const names = other.flatMap(({ text }) =>
      [...text.matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]),
    );
    expect(names).toEqual(['sheet-up']);
  });

  it('keep the Guide keyframes prefixed and motion-safe', () => {
    const names = [...guide.text.matchAll(/@keyframes\s+([\w-]+)/g)].map(
      (m) => m[1],
    );
    expect(names.length).toBeGreaterThan(0);
    for (const n of names) expect(n).toMatch(/^guide-/);
    expect(guide.text).toMatch(/prefers-reduced-motion: reduce/);
    // Only transform and opacity are animated inside the keyframes.
    const bodies = [
      ...guide.text.matchAll(
        /@keyframes\s+[\w-]+\s*\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g,
      ),
    ];
    expect(bodies.length).toBe(names.length);
    for (const [, body] of bodies) {
      const props = [...body.matchAll(/([\w-]+)\s*:/g)].map((m) => m[1]);
      for (const p of props) expect(['transform', 'opacity']).toContain(p);
    }
  });

  it('have none of the removed art animation classes', () => {
    for (const { f, text } of css) {
      expect(text, f).not.toMatch(/\.(ga-|cpr-pulse|step-anim)/);
    }
  });
});
