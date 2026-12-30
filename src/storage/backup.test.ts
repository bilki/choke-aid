import { backupFilename, exportBackup, importBackup } from './backup';
import type { StoreData } from './schema';

const sample: StoreData = {
  version: 1,
  country: 'ES',
  profiles: [
    {
      id: 'a',
      name: 'Luz',
      birthYear: 2022,
      birthMonth: 12,
      createdAt: '2024-01-02T03:04:05.000Z',
    },
    {
      id: 'b',
      name: '',
      birthYear: 2015,
      birthMonth: 1,
      createdAt: '2024-02-02T03:04:05.000Z',
    },
  ],
  lastUsedProfileId: 'b',
  disclaimerAcceptedAt: '2024-03-01T00:00:00.000Z',
};

describe('backup', () => {
  it('round trips identical data', () => {
    const result = importBackup(exportBackup(sample));
    expect(result).toEqual({ ok: true, value: sample });
  });

  it('names the file by local date with zero padding', () => {
    expect(backupFilename(new Date(2024, 0, 5))).toBe(
      'choke-aid-backup-2024-01-05.json',
    );
  });

  it('rejects corrupt JSON', () => {
    expect(importBackup('{oops')).toEqual({ ok: false, error: 'invalid-json' });
  });

  it('rejects non-objects', () => {
    expect(importBackup('[]')).toEqual({ ok: false, error: 'not-an-object' });
    expect(importBackup('null')).toEqual({ ok: false, error: 'not-an-object' });
    expect(importBackup('42')).toEqual({ ok: false, error: 'not-an-object' });
  });

  it('rejects wrong or missing version', () => {
    expect(importBackup(JSON.stringify({ ...sample, version: 2 }))).toEqual({
      ok: false,
      error: 'unsupported-version',
    });
    const { version, ...noVersion } = sample;
    void version;
    expect(importBackup(JSON.stringify(noVersion))).toEqual({
      ok: false,
      error: 'unsupported-version',
    });
  });

  it('rejects missing fields', () => {
    const { profiles, ...noProfiles } = sample;
    void profiles;
    expect(importBackup(JSON.stringify(noProfiles))).toEqual({
      ok: false,
      error: 'invalid-data',
    });
    const noBirth = {
      ...sample,
      profiles: [
        { id: 'a', name: 'x', createdAt: sample.profiles[0].createdAt },
      ],
    };
    expect(importBackup(JSON.stringify(noBirth))).toEqual({
      ok: false,
      error: 'invalid-data',
    });
  });

  it('rejects invalid values', () => {
    expect(importBackup(JSON.stringify({ ...sample, country: 'FR' })).ok).toBe(
      false,
    );
    const badMonth = {
      ...sample,
      profiles: [{ ...sample.profiles[0], birthMonth: 0 }],
    };
    expect(importBackup(JSON.stringify(badMonth)).ok).toBe(false);
    const badDate = {
      ...sample,
      profiles: [{ ...sample.profiles[0], createdAt: 'yesterday' }],
    };
    expect(importBackup(JSON.stringify(badDate)).ok).toBe(false);
  });
});
