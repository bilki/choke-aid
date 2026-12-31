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

/**
 * Every part of a node that has its own voice clip, in file order:
 * `{id, text, note, holder}` where `holder.spoken` is the clip text. Ids match
 * `clipId` in src/data/schema.ts and the keys of the audio manifest.
 */
export function spokenUnits(node) {
  const unit = (id, holder) => ({
    id,
    text: holder.text,
    note: holder.note,
    holder,
  });
  switch (node.kind) {
    case 'maneuver':
      return [
        ...node.actions.flatMap((a) => [
          ...(a.setup ?? []).map((s, i) =>
            unit(`${node.id}.${a.id}.setup${i}`, s),
          ),
          unit(`${node.id}.${a.id}`, a),
        ]),
        ...(node.caution ? [unit(`${node.id}.caution`, node.caution)] : []),
      ];
    case 'cpr':
      return [
        unit(node.id, node),
        unit(`${node.id}.breaths`, node.breathPhase),
        ...(node.caution ? [unit(`${node.id}.caution`, node.caution)] : []),
        ...(node.breathCaution
          ? [unit(`${node.id}.breathcaution`, node.breathCaution)]
          : []),
        ...(node.cue ? [unit(`${node.id}.cue`, node.cue)] : []),
      ];
    default:
      return [unit(node.id, node)];
  }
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
      // Units come in file order, so each search starts after the last hit.
      let pos = raw.indexOf(`"id": ${JSON.stringify(n.id)}`);
      for (const u of spokenUnits(n)) {
        const want = deriveSpoken(u.text, u.note, file.country);
        const old = `"spoken": ${JSON.stringify(u.holder.spoken)}`;
        const at = raw.indexOf(old, pos);
        if (pos < 0 || at < 0) {
          throw new Error(`${path}: cannot find ${u.id}`);
        }
        pos = at + old.length;
        if (u.holder.spoken === want) continue;
        const next = `"spoken": ${JSON.stringify(want)}`;
        raw = `${raw.slice(0, at)}${next}${raw.slice(at + old.length)}`;
        pos = at + next.length;
        changed++;
      }
    }
    writeFileSync(path, raw);
  }
  console.log(`${changed} spoken strings updated`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
