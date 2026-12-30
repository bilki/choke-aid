import { z } from 'zod';
import { COUNTRIES } from '../domain/countries';
import { isValidBirthMonth } from '../domain/age';

export const STORE_VERSION = 1;

// Note: no age is stored. Age is always computed from birth month and "now".
export const ProfileSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().max(60),
    birthYear: z.number().int(),
    birthMonth: z.number().int(),
    createdAt: z.iso.datetime(),
  })
  .refine(
    (p) => isValidBirthMonth({ year: p.birthYear, month: p.birthMonth }),
    {
      message: 'Invalid birth month or year',
    },
  );

export const StoreDataSchema = z
  .object({
    version: z.literal(STORE_VERSION),
    country: z.enum(COUNTRIES).nullable(),
    profiles: z.array(ProfileSchema),
    lastUsedProfileId: z.string().nullable(),
    disclaimerAcceptedAt: z.iso.datetime().optional(),
  })
  .refine(
    (d) =>
      d.lastUsedProfileId === null ||
      d.profiles.some((p) => p.id === d.lastUsedProfileId),
    { message: 'lastUsedProfileId does not match a profile' },
  )
  .refine(
    (d) => new Set(d.profiles.map((p) => p.id)).size === d.profiles.length,
    {
      message: 'Duplicate profile ids',
    },
  );

export type Profile = z.infer<typeof ProfileSchema>;
export type StoreData = z.infer<typeof StoreDataSchema>;

export function emptyData(): StoreData {
  return {
    version: STORE_VERSION,
    country: null,
    profiles: [],
    lastUsedProfileId: null,
  };
}
