import { STORE_VERSION, StoreDataSchema, type StoreData } from './schema';

export type Result<T, E = string> =
  { ok: true; value: T } | { ok: false; error: E };

export type BackupError =
  'invalid-json' | 'not-an-object' | 'unsupported-version' | 'invalid-data';

export function backupFilename(now: Date): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `choke-aid-backup-${y}-${m}-${d}.json`;
}

export function exportBackup(data: StoreData): string {
  return JSON.stringify(data, null, 2);
}

/** Triggers a browser download of the backup file. */
export function downloadBackup(data: StoreData, now: Date = new Date()): void {
  const blob = new Blob([exportBackup(data)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = backupFilename(now);
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/**
 * Migration hook. Each older version gets a step that upgrades it to the next.
 * Only version 1 exists today, so anything else is rejected.
 */
function migrate(raw: Record<string, unknown>): Result<unknown, BackupError> {
  if (raw.version === STORE_VERSION) return { ok: true, value: raw };
  return { ok: false, error: 'unsupported-version' };
}

export function importBackup(text: string): Result<StoreData, BackupError> {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: 'invalid-json' };
  }
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return { ok: false, error: 'not-an-object' };
  }
  const migrated = migrate(raw as Record<string, unknown>);
  if (!migrated.ok) return migrated;
  const parsed = StoreDataSchema.safeParse(migrated.value);
  if (!parsed.success) return { ok: false, error: 'invalid-data' };
  return { ok: true, value: parsed.data };
}
