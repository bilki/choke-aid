import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = join(__dirname);
const css = readdirSync(dir)
  .filter((f) => f.endsWith('.css'))
  .map((f) => ({ f, text: readFileSync(join(dir, f), 'utf8') }));

describe('styles', () => {
  it('have no looping or decorative animation', () => {
    for (const { f, text } of css) {
      expect(text, f).not.toMatch(/animation-iteration-count|infinite/);
      expect(text, f).not.toMatch(/\banimation:[^;]*\binfinite\b/);
    }
  });

  it('keep @keyframes only for the sheet slide-in', () => {
    const names = css.flatMap(({ text }) =>
      [...text.matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]),
    );
    expect(names).toEqual(['sheet-up']);
  });

  it('have none of the removed animation classes', () => {
    for (const { f, text } of css) {
      expect(text, f).not.toMatch(
        /\.(ga-|guide-(animated|static|observe|beat|dot|hidden)|cpr-pulse|step-anim)/,
      );
      expect(text, f).not.toMatch(/data-reveal/);
    }
  });
});
