import { ageGroupForProfile } from './ageGroup';

const profile = (year: number, month: number) => ({
  id: 'a',
  name: 'A',
  birthYear: year,
  birthMonth: month,
  createdAt: '2024-01-01T00:00:00.000Z',
});

describe('ageGroupForProfile', () => {
  const now = new Date(2025, 5, 15); // June 2025
  it('changes as now advances without changing the profile', () => {
    const p = profile(2024, 8); // 10 months
    expect(ageGroupForProfile(p, now)).toBe('infant');
    expect(ageGroupForProfile(p, new Date(2025, 8, 1))).toBe('child'); // 13 months
  });
  it('maps bands and merges adults into older', () => {
    expect(ageGroupForProfile(profile(2020, 6), now)).toBe('child');
    expect(ageGroupForProfile(profile(2017, 6), now)).toBe('older'); // 8y0m
    expect(ageGroupForProfile(profile(1990, 1), now)).toBe('older');
  });
  it('returns null for a future birth', () => {
    expect(ageGroupForProfile(profile(2026, 1), now)).toBeNull();
  });
});
