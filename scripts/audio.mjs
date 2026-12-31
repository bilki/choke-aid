// Builds the voice clips for every protocol node.
// Usage: npm run audio
// Reads src/data/protocols/**/*.json, synthesizes a clip for each distinct
// (voice id, spoken text) pair that is not already in public/audio, deletes
// orphaned clips and rewrites src/data/audio-manifest.json. Existing clips are
// never re-synthesized, so running it again with no text changes changes
// nothing. A test (src/data/audio.test.ts) fails when this is out of date.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spokenUnits } from './spoken.mjs';

const COUNTRY_ORDER = ['US', 'UK', 'ES'];
const BAND_ORDER = ['infant', 'child', 'older'];

/** First 16 hex chars of sha256(voiceId + newline + spoken). */
export function clipKey(voiceId, spoken) {
  return createHash('sha256')
    .update(`${voiceId}\n${spoken}`)
    .digest('hex')
    .slice(0, 16);
}

function listJson(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return listJson(p);
    return e.name.endsWith('.json') ? [p] : [];
  });
}

/**
 * Pure: protocol files and voices.json to the manifest and the clips it needs.
 * Manifest shape: {voices: {US: {voice, license, attribution}},
 * nodes: {US: {infant: {clipId: key} (a node id, or an id from spokenUnits)}}}.
 */
export function buildManifest(files, cfg) {
  const voices = {};
  const nodes = {};
  const clips = new Map();
  const sorted = [...files].sort(
    (a, b) =>
      COUNTRY_ORDER.indexOf(a.country) - COUNTRY_ORDER.indexOf(b.country) ||
      BAND_ORDER.indexOf(a.ageBand) - BAND_ORDER.indexOf(b.ageBand),
  );
  for (const f of sorted) {
    const v = cfg.voices[f.country];
    if (!v) throw new Error(`No voice configured for ${f.country}`);
    voices[f.country] ??= {
      voice: v.id,
      license: v.license,
      attribution: v.attribution,
    };
    const byBand = ((nodes[f.country] ??= {})[f.ageBand] = {});
    for (const n of f.graph.nodes) {
      for (const u of spokenUnits(n)) {
        const key = clipKey(v.id, u.holder.spoken);
        byBand[u.id] = key;
        clips.set(key, { voice: f.country, key, text: u.holder.spoken });
      }
    }
  }
  return { manifest: { voices, nodes }, clips: [...clips.values()] };
}

function ensureVenv(root) {
  const venv = join(root, '.audio-venv');
  const req = join(root, 'scripts/tts/requirements.txt');
  const stamp = join(venv, '.requirements-hash');
  const hash = createHash('sha256').update(readFileSync(req)).digest('hex');
  const python = join(venv, 'bin/python');
  if (!existsSync(python)) {
    execFileSync(process.env.PYTHON ?? 'python3.11', ['-m', 'venv', venv], {
      stdio: 'inherit',
    });
  }
  if (!existsSync(stamp) || readFileSync(stamp, 'utf8') !== hash) {
    execFileSync(python, ['-m', 'pip', 'install', '-r', req], {
      stdio: 'inherit',
    });
    writeFileSync(stamp, hash);
  }
  return python;
}

function main() {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..');
  const outDir = join(root, 'public/audio');
  const cfg = JSON.parse(
    readFileSync(join(root, 'scripts/tts/voices.json'), 'utf8'),
  );
  const files = listJson(join(root, 'src/data/protocols')).map((p) =>
    JSON.parse(readFileSync(p, 'utf8')),
  );
  const { manifest, clips } = buildManifest(files, cfg);
  mkdirSync(outDir, { recursive: true });

  const wanted = new Set(clips.map((c) => `${c.key}.mp3`));
  for (const name of readdirSync(outDir)) {
    if (name.endsWith('.mp3') && !wanted.has(name)) {
      rmSync(join(outDir, name));
      console.log(`removed orphan ${name}`);
    }
  }

  const missing = clips.filter(
    (c) => !existsSync(join(outDir, `${c.key}.mp3`)),
  );
  if (missing.length) {
    const python = ensureVenv(root);
    const jobs = join(root, '.audio-cache/jobs.json');
    mkdirSync(dirname(jobs), { recursive: true });
    writeFileSync(
      jobs,
      JSON.stringify({
        voices: cfg,
        cacheDir: join(root, '.audio-cache/voices'),
        outDir,
        clips: missing,
      }),
    );
    execFileSync(python, [join(root, 'scripts/tts/synthesize.py'), jobs], {
      stdio: 'inherit',
    });
  }

  writeFileSync(
    join(root, 'src/data/audio-manifest.json'),
    `${JSON.stringify(manifest, null, 2)}\n`,
  );
  console.log(
    `${clips.length} clips (${missing.length} synthesized), manifest written`,
  );
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
