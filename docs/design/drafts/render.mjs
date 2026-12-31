// Renders every *.svg and *.html under docs/design/drafts to a PNG next to it.
//
//   node docs/design/drafts/render.mjs [filter]
//
// - *.svg  -> sharp (librsvg) at the size declared by the svg width/height/viewBox.
//             If the root element carries data-bg="light dark", extra files
//             name@light.png (white) and name@dark.png (black) are written too.
// - *.html -> playwright chromium. Optional <meta name="render" content="WxH full">
//             sets the viewport (default 1200x900) and full page capture.
//             Add "@2x" for a device scale factor, "themes" for -light/-dark PNGs
//             ("notext" adds -notext.png, rendered with the #notext hash).
// - Every PNG is optimised with sharp (palette, quality 90, effort 10).
// Idempotent: output depends only on the sources. Uses existing dependencies only.
import { readdir, readFile, writeFile, stat } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';

const ROOT = dirname(fileURLToPath(import.meta.url));
const filter = process.argv[2] ?? '';

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else out.push(p);
  }
  return out;
}

const optimise = (img, quality = 90) =>
  img.png({ palette: true, quality, effort: 10, compressionLevel: 9 });

const report = [];
async function save(img, file, quality = 90) {
  await optimise(img, quality).toFile(file);
  report.push([relative(ROOT, file), (await stat(file)).size]);
}

async function renderSvg(file) {
  const src = await readFile(file, 'utf8');
  const root = src.match(/<svg[^>]*>/)?.[0] ?? '';
  const vb = root.match(/viewBox="[\d.\s-]*?([\d.]+)\s+([\d.]+)"/);
  const w = Number(root.match(/\swidth="([\d.]+)"/)?.[1] ?? vb?.[1] ?? 800);
  const h = Number(root.match(/\sheight="([\d.]+)"/)?.[1] ?? vb?.[2] ?? 600);
  const base = file.replace(/\.svg$/, '');
  const mk = () =>
    sharp(Buffer.from(src), {
      density: (96 * w) / Number(vb?.[1] ?? w),
    }).resize(w, h);
  await save(mk(), `${base}.png`);
  const bg = root.match(/data-bg="([^"]*)"/)?.[1] ?? '';
  if (/light/.test(bg))
    await save(mk().flatten({ background: '#ffffff' }), `${base}@light.png`);
  if (/dark/.test(bg))
    await save(mk().flatten({ background: '#000000' }), `${base}@dark.png`);
}

async function renderHtml(files) {
  if (!files.length) return;
  const { chromium } = await import('playwright');
  const browser = await chromium.launch();
  try {
    for (const file of files) {
      const src = await readFile(file, 'utf8');
      const meta =
        src.match(/<meta\s+name="render"\s+content="([^"]*)"/)?.[1] ?? '';
      const size = meta.match(/(\d+)x(\d+)/);
      // "@2x" sets the device scale factor, "themes" renders #light, #dark (+#notext)
      // (the page reads location.hash) to name-light.png and name-dark.png.
      const scale = Number(meta.match(/@(\d)x/)?.[1] ?? 1);
      const themes = /themes/.test(meta)
        ? ['light', 'dark', ...(/notext/.test(meta) ? ['notext'] : [])]
        : [''];
      for (const theme of themes) {
        const page = await browser.newPage({
          viewport: {
            width: Number(size?.[1] ?? 1200),
            height: Number(size?.[2] ?? 900),
          },
          deviceScaleFactor: scale,
        });
        const url = pathToFileURL(resolve(file)).href + (theme && `#${theme}`);
        await page.goto(url);
        await page.waitForLoadState('networkidle');
        const buf = await page.screenshot({ fullPage: /full/.test(meta) });
        await page.close();
        await save(
          sharp(buf),
          file.replace(/\.html$/, theme ? `-${theme}.png` : '.png'),
          100,
        );
      }
    }
  } finally {
    await browser.close();
  }
}

const all = (await walk(ROOT)).filter((f) => f.includes(filter)).sort();
for (const f of all.filter((f) => f.endsWith('.svg'))) await renderSvg(f);
await renderHtml(all.filter((f) => f.endsWith('.html')));

let total = 0;
for (const [f, s] of report) {
  total += s;
  console.log(`${f.padEnd(48)} ${(s / 1024).toFixed(1).padStart(7)} KB`);
}
console.log(
  `${report.length} files, ${(total / 1024 / 1024).toFixed(2)} MB total`,
);
