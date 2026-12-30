export const COUNTRIES = ['US', 'UK', 'ES'] as const;
export type Country = (typeof COUNTRIES)[number];
export type Language = 'en' | 'es';

export interface CountryInfo {
  language: Language;
  emergencyNumber: string;
  flag: string;
}

// Language is always derived from country. There is no language override.
export const COUNTRY_INFO: Record<Country, CountryInfo> = {
  US: { language: 'en', emergencyNumber: '911', flag: '🇺🇸' },
  UK: { language: 'en', emergencyNumber: '999', flag: '🇬🇧' },
  ES: { language: 'es', emergencyNumber: '112', flag: '🇪🇸' },
};

export function isCountry(value: unknown): value is Country {
  return (
    typeof value === 'string' &&
    (COUNTRIES as readonly string[]).includes(value)
  );
}

export function languageFor(country: Country): Language {
  return COUNTRY_INFO[country].language;
}

export function emergencyNumberFor(country: Country): string {
  return COUNTRY_INFO[country].emergencyNumber;
}

export function emergencyTelLink(country: Country): string {
  return `tel:${emergencyNumberFor(country)}`;
}
