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

/**
 * Newest content version and date across protocol files. Reads the optional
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
    if (!best || date > best.date) best = { version, date };
  }
  return best;
}
