// Prints the size of everything the service worker precaches, by type, and
// fails when the total is over the budget. Run after `npm run build`.
import { readFileSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';

/** Precache budget in KiB: measured 3916.5 KiB after the protocol UX rework plus about 20% headroom (it was 4820.7 KiB before the shorter clips; see docs/design/voice-audio.md). */
const BUDGET_KIB = 4700;

const dist = 'dist';
let sw;
try {
  sw = readFileSync(join(dist, 'sw.js'), 'utf8');
} catch {
  console.error('dist/sw.js not found. Run `npm run build` first.');
  process.exit(2);
}

const start = sw.indexOf('precacheAndRoute([');
if (start < 0) {
  console.error('No precache manifest found in dist/sw.js.');
  process.exit(2);
}
const end = sw.indexOf('])', start);
const urls = [...sw.slice(start, end).matchAll(/url:"([^"]+)"/g)].map(
  (m) => m[1],
);

const TYPES = {
  '.mp3': 'audio',
  '.js': 'js',
  '.css': 'css',
  '.svg': 'svg',
};

const totals = new Map();
let total = 0;
for (const url of urls) {
  const bytes = statSync(join(dist, url)).size;
  const type = TYPES[extname(url)] ?? 'other';
  const t = totals.get(type) ?? { files: 0, bytes: 0 };
  t.files += 1;
  t.bytes += bytes;
  totals.set(type, t);
  total += bytes;
}

const kib = (b) => (b / 1024).toFixed(1).padStart(8);
console.log('Precache by type');
for (const type of ['audio', 'js', 'css', 'svg', 'other']) {
  const t = totals.get(type);
  if (t)
    console.log(
      `  ${type.padEnd(6)} ${String(t.files).padStart(4)} files ${kib(t.bytes)} KiB`,
    );
}
console.log(
  `  total  ${String(urls.length).padStart(4)} files ${kib(total)} KiB (budget ${BUDGET_KIB} KiB)`,
);

if (total / 1024 > BUDGET_KIB) {
  console.error(
    `Precache is over budget by ${(total / 1024 - BUDGET_KIB).toFixed(1)} KiB.`,
  );
  process.exit(1);
}
