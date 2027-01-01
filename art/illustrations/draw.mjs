// v2 figure kit: drawing context and shaded-shape primitives.
import { polyD, band, shadeRuns } from './geom.mjs';
import { SHADE } from './palette.mjs';

// One context per SVG frame. All gradient ids carry the frame prefix so several
// frames can sit in one page without collisions.
export function makeCtx(theme, id = 'k') {
  const ctx = {
    theme,
    id,
    n: 0,
    defs: [],
    halo: [],
    body: [],
    uid() {
      return `${id}${this.n++}`;
    },
    // Halo paths sit under everything drawn since the last flush, so the light
    // rim of the dark theme is one outer contour, not one per overlapping part.
    flush() {
      const out = `<g>${this.halo.join('')}</g><g>${this.body.join('')}</g>`;
      this.halo = [];
      this.body = [];
      return out;
    },
    defsSvg() {
      return `<defs>${this.defs.join('')}</defs>`;
    },
  };
  return ctx;
}

// Kit bound to a context and a scale S (pixels per head height).
export function makeKit(ctx, S) {
  return {
    ctx,
    S,
    ow: Math.min(3.2, Math.max(1.3, 0.05 * S)),
    theme: ctx.theme,
  };
}

function sheenId(k) {
  const id = `${k.ctx.id}sheen`;
  if (!k.ctx.defs.some((d) => d.includes(`id="${id}"`)))
    k.ctx.defs.push(
      `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">` +
        `<stop offset="0" stop-color="#ffffff" stop-opacity="0.2"/>` +
        `<stop offset="0.45" stop-color="#ffffff" stop-opacity="0"/>` +
        `<stop offset="1" stop-color="${SHADE}" stop-opacity="0.2"/></linearGradient>`,
    );
  return id;
}

const path = (pts, attrs) => `<path d="${polyD(pts)}" ${attrs}/>`;

// Draw one group of parts as a single silhouette (shared outline), then shading.
// part = { poly, rb? } ; rb (a ribbon) enables edge shading and highlights.
export function solid(
  k,
  parts,
  fill,
  { shade = 1, hi = 0.22, sheen = false, strokeless = false } = {},
) {
  const { ctx, ow, theme } = k;
  const hw = Math.max(1.2, k.S * 0.05);
  if (theme.halo)
    for (const p of parts)
      ctx.halo.push(
        path(
          p.poly,
          `fill="${theme.halo}" stroke="${theme.halo}" stroke-width="${Math.round(20 * (ow + hw)) / 10}" stroke-linejoin="round"`,
        ),
      );
  const owp = strokeless ? 0 : ow;
  ctx.body.push(
    `<g fill="${theme.ol}" stroke="${theme.ol}" stroke-width="${2 * owp}" stroke-linejoin="round">${parts.map((p) => path(p.poly, '')).join('')}</g>`,
  );
  ctx.body.push(
    `<g fill="${fill}">${parts.map((p) => path(p.poly, '')).join('')}</g>`,
  );
  if (sheen) {
    const id = sheenId(k);
    for (const p of parts) ctx.body.push(path(p.poly, `fill="url(#${id})"`));
  }
  for (const p of parts) {
    if (!p.rb || shade <= 0) continue;
    for (const [i0, i1, side] of shadeRuns(p.rb)) {
      ctx.body.push(
        path(
          band(p.rb, i0, i1, side, 0.5, 1.02),
          `fill="${SHADE}" fill-opacity="${0.1 * shade}"`,
        ),
      );
      ctx.body.push(
        path(
          band(p.rb, i0, i1, side, 0.78, 1.02),
          `fill="${SHADE}" fill-opacity="${0.12 * shade}"`,
        ),
      );
      if (hi > 0)
        ctx.body.push(
          path(
            band(p.rb, i0, i1, -side, 0.3, 0.58),
            `fill="#ffffff" fill-opacity="${hi}"`,
          ),
        );
    }
  }
}

// Open polyline (details: creases, seams, folds).
export function thin(k, pts, color, w, op = 1, cap = 'round') {
  k.ctx.body.push(
    `<path d="${polyD(pts, false)}" fill="none" stroke="${color}" stroke-width="${Math.round(w * 100) / 100}" stroke-linecap="${cap}" stroke-linejoin="round" stroke-opacity="${op}"/>`,
  );
}

export function blob(k, pts, fill, op = 1) {
  k.ctx.body.push(path(pts, `fill="${fill}" fill-opacity="${op}"`));
}

// Soft floor shadow (radial gradient, no filters).
export function floorShadow(k, cx, cy, rx, ry) {
  const id = k.ctx.uid();
  const t = k.theme;
  k.ctx.defs.push(
    `<radialGradient id="${id}"><stop offset="0" stop-color="${t.shadowColor}" stop-opacity="${t.shadowOp}"/>` +
      `<stop offset="0.6" stop-color="${t.shadowColor}" stop-opacity="${t.shadowOp * 0.5}"/>` +
      `<stop offset="1" stop-color="${t.shadowColor}" stop-opacity="0"/></radialGradient>`,
  );
  k.ctx.body.push(
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`,
  );
}
