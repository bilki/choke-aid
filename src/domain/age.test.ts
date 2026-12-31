import {
  AGE_BAND_THRESHOLDS_MONTHS,
  thresholdsFor,
  ageBandFor,
  ageInMonths,
  ageInYears,
  isValidBirth,
} from './age';

// Local-time constructors, matching the local getters used by the code.
const at = (y: number, m: number, d = 15) => new Date(y, m - 1, d, 12);

describe('ageInMonths', () => {
  it('is 0 when birth month equals current month', () => {
    expect(ageInMonths({ year: 2024, month: 5 }, at(2024, 5, 1))).toBe(0);
    expect(ageInMonths({ year: 2024, month: 5 }, at(2024, 5, 31))).toBe(0);
  });

  it('counts the month before as 1', () => {
    expect(ageInMonths({ year: 2024, month: 4 }, at(2024, 5))).toBe(1);
  });

  it('rolls over December to January', () => {
    expect(ageInMonths({ year: 2023, month: 12 }, at(2024, 1))).toBe(1);
    expect(ageInMonths({ year: 2023, month: 12 }, at(2023, 12))).toBe(0);
    expect(ageInMonths({ year: 2023, month: 1 }, at(2024, 1))).toBe(12);
  });

  it('handles leap years and year changes', () => {
    expect(ageInMonths({ year: 2020, month: 2 }, at(2024, 2, 29))).toBe(48);
    expect(ageInMonths({ year: 2020, month: 2 }, at(2024, 1, 31))).toBe(47);
  });

  it('changes only when now advances, never mutating the birth', () => {
    const birth = Object.freeze({ year: 2022, month: 6 });
    const before = ageInMonths(birth, at(2024, 5));
    const after = ageInMonths(birth, at(2024, 6));
    expect(before).toBe(23);
    expect(after).toBe(24);
    expect(birth).toEqual({ year: 2022, month: 6 });
  });

  it('rejects future birth dates', () => {
    expect(() => ageInMonths({ year: 2024, month: 6 }, at(2024, 5))).toThrow(
      RangeError,
    );
    expect(() => ageInMonths({ year: 2025, month: 1 }, at(2024, 12))).toThrow(
      RangeError,
    );
  });

  it('rejects invalid months and years', () => {
    const now = at(2024, 5);
    expect(() => ageInMonths({ year: 2020, month: 0 }, now)).toThrow(
      RangeError,
    );
    expect(() => ageInMonths({ year: 2020, month: 13 }, now)).toThrow(
      RangeError,
    );
    expect(() => ageInMonths({ year: 2020, month: 1.5 }, now)).toThrow(
      RangeError,
    );
    expect(() => ageInMonths({ year: NaN, month: 1 }, now)).toThrow(RangeError);
  });
});

describe('isValidBirth', () => {
  const now = at(2024, 5);
  it('accepts the current month and the past', () => {
    expect(isValidBirth({ year: 2024, month: 5 }, now)).toBe(true);
    expect(isValidBirth({ year: 2000, month: 1 }, now)).toBe(true);
  });
  it('rejects next month, future years and bad months', () => {
    expect(isValidBirth({ year: 2024, month: 6 }, now)).toBe(false);
    expect(isValidBirth({ year: 2025, month: 1 }, now)).toBe(false);
    expect(isValidBirth({ year: 2020, month: 0 }, now)).toBe(false);
    expect(isValidBirth({ year: 2020, month: 13 }, now)).toBe(false);
  });
});

describe('ageInYears', () => {
  it('turns N exactly when now reaches the birth month of year Y+N', () => {
    const birth = { year: 2016, month: 6 };
    expect(ageInYears(birth, at(2024, 5))).toBe(7);
    expect(ageInYears(birth, at(2024, 6))).toBe(8);
  });
});

describe('ageBandFor', () => {
  it('splits infant and child at 11 vs 12 months', () => {
    expect(ageBandFor(0)).toBe('infant');
    expect(ageBandFor(11)).toBe('infant');
    expect(ageBandFor(12)).toBe('child');
  });

  it('splits child and older at 7y11m vs 8y0m', () => {
    expect(ageBandFor(7 * 12 + 11)).toBe('child');
    expect(ageBandFor(8 * 12)).toBe('older');
  });

  it('splits older and adult at 17y11m vs 18y0m', () => {
    expect(ageBandFor(17 * 12 + 11)).toBe('older');
    expect(ageBandFor(18 * 12)).toBe('adult');
  });

  it('works end to end from birth month and now', () => {
    const now = at(2024, 5);
    const band = (y: number, m: number) =>
      ageBandFor(ageInMonths({ year: y, month: m }, now));
    expect(band(2023, 6)).toBe('infant'); // 11 months
    expect(band(2023, 5)).toBe('child'); // 12 months
    expect(band(2016, 6)).toBe('child'); // 7y11m
    expect(band(2016, 5)).toBe('older'); // 8y0m
    expect(band(2006, 6)).toBe('older'); // 17y11m
    expect(band(2006, 5)).toBe('adult'); // 18y0m
  });

  it('uses the exported thresholds and accepts overrides', () => {
    expect(AGE_BAND_THRESHOLDS_MONTHS).toEqual({
      child: 12,
      older: 96,
      adult: 216,
    });
    expect(ageBandFor(20, { child: 24, older: 96, adult: 216 })).toBe('infant');
  });

  it('rejects negative or non-finite input', () => {
    expect(() => ageBandFor(-1)).toThrow(RangeError);
    expect(() => ageBandFor(NaN)).toThrow(RangeError);
  });
});

describe('thresholdsFor', () => {
  it('returns the shared thresholds for every country (no overrides yet)', () => {
    for (const c of ['US', 'UK', 'ES'] as const) {
      expect(thresholdsFor(c)).toEqual(AGE_BAND_THRESHOLDS_MONTHS);
    }
    expect(thresholdsFor()).toEqual(AGE_BAND_THRESHOLDS_MONTHS);
  });
});
