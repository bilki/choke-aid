import { STORAGE_KEY, loadData, saveData } from './persist';
import { emptyData, type StoreData } from './schema';

const sample: StoreData = {
  version: 1,
  country: 'UK',
  profiles: [
    {
      id: 'a',
      name: 'Sam',
      birthYear: 2021,
      birthMonth: 3,
      createdAt: '2024-01-02T03:04:05.000Z',
    },
  ],
  lastUsedProfileId: 'a',
};

beforeEach(() => localStorage.clear());

describe('persist', () => {
  it('returns empty data when nothing is stored', () => {
    expect(loadData()).toEqual(emptyData());
  });

  it('round trips and stores birth month, year and createdAt but no age', () => {
    expect(saveData(sample)).toBe(true);
    expect(loadData()).toEqual(sample);
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    const p = stored.profiles[0];
    expect(p).toMatchObject({
      birthYear: 2021,
      birthMonth: 3,
      createdAt: sample.profiles[0].createdAt,
    });
    expect(Object.keys(p).some((k) => /age/i.test(k))).toBe(false);
  });

  it('falls back to empty data on corrupt JSON', () => {
    localStorage.setItem(STORAGE_KEY, '{not json');
    expect(loadData()).toEqual(emptyData());
  });

  it('falls back on schema violations', () => {
    const bad = {
      ...sample,
      profiles: [{ ...sample.profiles[0], birthMonth: 13 }],
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bad));
    expect(loadData()).toEqual(emptyData());
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...sample, country: 'FR' }),
    );
    expect(loadData()).toEqual(emptyData());
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...sample, lastUsedProfileId: 'zzz' }),
    );
    expect(loadData()).toEqual(emptyData());
  });

  it('does not throw when storage throws', () => {
    const throwing = {
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => {
        throw new Error('quota');
      },
    };
    expect(loadData(throwing)).toEqual(emptyData());
    expect(saveData(sample, throwing)).toBe(false);
  });
});
