/**
 * Age logic works at MONTH granularity. We only store birth year and month, so
 * a child born in month M of year Y is treated as having their birthday at the
 * start of month M. They turn N years exactly when `now` reaches month M of
 * year Y+N. The day of month is never considered.
 *
 * All functions take an injected `now` so they are pure and testable. Age is
 * never stored; it is always computed from the birth month and `now`.
 */

import type { Country } from './countries';

export interface BirthMonth {
  year: number;
  /** 1 to 12 */
  month: number;
}

export type AgeBand = 'infant' | 'child' | 'older' | 'adult';

/**
 * Lower bounds in whole months. Single config, with an optional per-country
 * override in `COUNTRY_AGE_BAND_THRESHOLDS_MONTHS`. infant: below `child`; child: [child, older); older: [older, adult);
 * adult: [adult, ...).
 */
export interface AgeBandThresholds {
  child: number;
  older: number;
  adult: number;
}

export const AGE_BAND_THRESHOLDS_MONTHS: AgeBandThresholds = {
  child: 12,
  older: 8 * 12,
  adult: 18 * 12,
};

/**
 * Per-country overrides. Empty because the sources read in Phase 2 support the
 * same thresholds for every country (see docs/METHODOLOGY.md, age bands).
 */
export const COUNTRY_AGE_BAND_THRESHOLDS_MONTHS: Partial<
  Record<Country, AgeBandThresholds>
> = {};

export function thresholdsFor(country?: Country): AgeBandThresholds {
  return (
    (country && COUNTRY_AGE_BAND_THRESHOLDS_MONTHS[country]) ||
    AGE_BAND_THRESHOLDS_MONTHS
  );
}

export function isValidBirthMonth(birth: BirthMonth): boolean {
  return (
    Number.isInteger(birth.year) &&
    Number.isInteger(birth.month) &&
    birth.month >= 1 &&
    birth.month <= 12 &&
    birth.year >= 1900 &&
    birth.year <= 9999
  );
}

function monthIndex(year: number, month: number): number {
  return year * 12 + (month - 1);
}

/** True when the birth month is valid and not after the month of `now`. */
export function isValidBirth(birth: BirthMonth, now: Date): boolean {
  if (!isValidBirthMonth(birth)) return false;
  return (
    monthIndex(birth.year, birth.month) <=
    monthIndex(now.getFullYear(), now.getMonth() + 1)
  );
}

/** Whole months elapsed. Throws RangeError for invalid or future births. */
export function ageInMonths(birth: BirthMonth, now: Date): number {
  if (!isValidBirthMonth(birth)) {
    throw new RangeError('Invalid birth month or year');
  }
  const months =
    monthIndex(now.getFullYear(), now.getMonth() + 1) -
    monthIndex(birth.year, birth.month);
  if (months < 0) {
    throw new RangeError('Birth date is in the future');
  }
  return months;
}

export function ageInYears(birth: BirthMonth, now: Date): number {
  return Math.floor(ageInMonths(birth, now) / 12);
}

export function ageBandFor(
  ageMonths: number,
  thresholds: AgeBandThresholds = AGE_BAND_THRESHOLDS_MONTHS,
): AgeBand {
  if (!Number.isFinite(ageMonths) || ageMonths < 0) {
    throw new RangeError('Age in months must be a non-negative number');
  }
  if (ageMonths < thresholds.child) return 'infant';
  if (ageMonths < thresholds.older) return 'child';
  if (ageMonths < thresholds.adult) return 'older';
  return 'adult';
}
