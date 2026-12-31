import { contentVersion } from './contentVersion';

describe('contentVersion', () => {
  it('returns null when files carry no version', () => {
    expect(contentVersion([{}, null, 5])).toBeNull();
  });
  it('returns the newest version by date', () => {
    expect(
      contentVersion([
        { contentVersion: '1', contentDate: '2025-01-01' },
        { contentVersion: '2', contentDate: '2025-03-01' },
        { contentVersion: '', contentDate: '2026-01-01' },
      ]),
    ).toEqual({ version: '2', date: '2025-03-01' });
  });
  it('picks the highest version on a date tie, whatever the order', () => {
    const a = { contentVersion: '0.2.0', contentDate: '2026-01-01' };
    const b = { contentVersion: '0.10.0', contentDate: '2026-01-01' };
    expect(contentVersion([a, b])?.version).toBe('0.10.0');
    expect(contentVersion([b, a])?.version).toBe('0.10.0');
  });
});
