// Derives the `spoken` string of a protocol node from its displayed `text`
// and `note`, so the voice never says less than the screen.
// Rules (the only changes made to the displayed wording):
// - the note is appended after the text, as its own sentence(s);
// - emergency numbers are read digit by digit ("9 1 1");
// - "cm" is spelled out for the voice.
// `npm run spoken` rewrites `spoken` in the protocol files with this.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const CM = { US: 'centimeters', UK: 'centimetres', ES: 'centímetros' };

function speechForm(s, country) {
  return s
    .replace(/\b(911|999|112)\b/g, (n) => [...n].join(' '))
    .replace(/\bcm\b/g, CM[country] ?? 'centimetres');
}

function sentence(s) {
  const t = s.trim();
  return /[.!?]$/.test(t) ? t : `${t}.`;
}

/** Text followed by the note, both in speech form. */
export function deriveSpoken(text, note, country) {
  const parts = [text, note].filter(Boolean).map((s) => sentence(s));
  return speechForm(parts.join(' '), country);
}

function listJson(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return listJson(p);
    return e.name.endsWith('.json') ? [p] : [];
  });
}

function main() {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..');
  let changed = 0;
  for (const path of listJson(join(root, 'src/data/protocols'))) {
    let raw = readFileSync(path, 'utf8');
    const file = JSON.parse(raw);
    for (const n of file.graph.nodes) {
      const want = deriveSpoken(n.text, n.note, file.country);
      if (n.spoken === want) continue;
      const from = raw.indexOf(`"id": ${JSON.stringify(n.id)}`);
      const old = `"spoken": ${JSON.stringify(n.spoken)}`;
      const at = raw.indexOf(old, from);
      if (from < 0 || at < 0) throw new Error(`${path}: cannot find ${n.id}`);
      raw = `${raw.slice(0, at)}"spoken": ${JSON.stringify(want)}${raw.slice(at + old.length)}`;
      changed++;
    }
    writeFileSync(path, raw);
  }
  console.log(`${changed} spoken strings updated`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
