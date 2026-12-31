import { ageBandFor, thresholdsFor } from '../domain/age';
import type { Country } from '../domain/countries';
import {
  ProtocolFileSchema,
  type ProtocolAgeGroup,
  type ProtocolFile,
} from './schema';

const modules = import.meta.glob('./protocols/**/*.json', {
  eager: true,
  import: 'default',
}) as Record<string, unknown>;

export interface ProtocolEntry {
  path: string;
  result: ReturnType<typeof ProtocolFileSchema.safeParse>;
}

/** Every bundled protocol file with its validation result. Tests assert all are valid. */
export const protocolEntries: ProtocolEntry[] = Object.entries(modules).map(
  ([path, json]) => ({ path, result: ProtocolFileSchema.safeParse(json) }),
);

export type ProtocolLookup =
  { status: 'ok'; file: ProtocolFile } | { status: 'unavailable' };

/**
 * Finds the protocol for a country and age group. Invalid files are skipped, so
 * a bad file can never reach the screen, and the caller shows the safe fallback.
 */
export function loadProtocol(
  country: Country,
  ageGroup: ProtocolAgeGroup,
  entries: ProtocolEntry[] = protocolEntries,
): ProtocolLookup {
  for (const { result } of entries) {
    if (
      result.success &&
      result.data.country === country &&
      result.data.ageBand === ageGroup
    ) {
      return { status: 'ok', file: result.data };
    }
  }
  return { status: 'unavailable' };
}

/** True while the file's content has not been reviewed by a clinician. */
export function isPendingReview(file: ProtocolFile): boolean {
  return file.reviewStatus === 'pending-clinician-review';
}

/**
 * Protocol age group for an age in months, using the country's thresholds.
 * Adults share the 'older' group.
 */
export function protocolGroupForMonths(
  country: Country,
  ageMonths: number,
): ProtocolAgeGroup {
  const band = ageBandFor(ageMonths, thresholdsFor(country));
  return band === 'adult' ? 'older' : band;
}
