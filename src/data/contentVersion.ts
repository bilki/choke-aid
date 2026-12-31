export interface ContentVersion {
  version: string;
  date: string;
}

const modules = import.meta.glob('./protocols/**/*.json', {
  eager: true,
  import: 'default',
}) as Record<string, unknown>;

function str(o: unknown, key: string): string | null {
  const v = (o as Record<string, unknown> | null)?.[key];
  return typeof v === 'string' && v.trim() ? v : null;
}

function compareVersions(a: string, b: string): number {
  const pa = a.split('.').map((n) => parseInt(n, 10) || 0);
  const pb = b.split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
}

/**
 * Newest content version and date across protocol files (highest version on a
 * date tie). Reads the optional
 * `contentVersion` and `contentDate` fields defensively, since the data model
 * only gains them later. Returns null when no file has them.
 */
export function contentVersion(
  files: unknown[] = Object.values(modules),
): ContentVersion | null {
  let best: ContentVersion | null = null;
  for (const f of files) {
    const version = str(f, 'contentVersion');
    const date = str(f, 'contentDate');
    if (!version || !date) continue;
    if (
      !best ||
      date > best.date ||
      (date === best.date && compareVersions(version, best.version) > 0)
    )
      best = { version, date };
  }
  return best;
}
