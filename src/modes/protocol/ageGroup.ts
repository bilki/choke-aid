import {
  ageBandFor,
  ageInMonths,
  isValidBirth,
  thresholdsFor,
} from '../../domain/age';
import type { Country } from '../../domain/countries';
import type { ProtocolAgeGroup } from '../../data/schema';
import type { Profile } from '../../storage/schema';

/**
 * Maps a profile to a protocol age group, recomputed from birth month/year and
 * `now` on every call. Adults share the 'older' group. Returns null if the
 * stored birth date is not valid at `now` (for example a clock set backwards).
 */
export function ageGroupForProfile(
  profile: Profile,
  now: Date,
  country?: Country,
): ProtocolAgeGroup | null {
  const birth = { year: profile.birthYear, month: profile.birthMonth };
  if (!isValidBirth(birth, now)) return null;
  const band = ageBandFor(ageInMonths(birth, now), thresholdsFor(country));
  return band === 'adult' ? 'older' : band;
}

/**
 * Whole months of age for a profile at `now`, or null when the stored birth
 * date is not valid at `now`. Used to auto answer age questions in a flow.
 */
export function ageMonthsForProfile(
  profile: Profile,
  now: Date,
): number | null {
  const birth = { year: profile.birthYear, month: profile.birthMonth };
  return isValidBirth(birth, now) ? ageInMonths(birth, now) : null;
}
