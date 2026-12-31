export const COUNTRIES = ['US', 'UK', 'ES'] as const;
export type Country = (typeof COUNTRIES)[number];
export type Language = 'en' | 'es';

export interface CountryInfo {
  language: Language;
  emergencyNumber: string;
  flag: string;
  /** BCP 47 tag for the html lang attribute. */
  htmlLang: string;
}

// Language is always derived from country. There is no language override.
export const COUNTRY_INFO: Record<Country, CountryInfo> = {
  US: { language: 'en', emergencyNumber: '911', flag: '🇺🇸', htmlLang: 'en' },
  UK: { language: 'en', emergencyNumber: '999', flag: '🇬🇧', htmlLang: 'en-GB' },
  ES: { language: 'es', emergencyNumber: '112', flag: '🇪🇸', htmlLang: 'es' },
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

/** Value for document.documentElement.lang. English before onboarding. */
export function htmlLangFor(country: Country | null): string {
  return country ? COUNTRY_INFO[country].htmlLang : 'en';
}
