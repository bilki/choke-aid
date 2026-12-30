import { useCallback } from 'react';
import { languageFor, type Language } from '../domain/countries';
import { useStore } from '../storage/store';
import { translate, type TranslationKey } from './dictionary';

/** Language is derived from country only. Defaults to English before onboarding. */
export function useLanguage(): Language {
  const { data } = useStore();
  return data.country ? languageFor(data.country) : 'en';
}

export function useT() {
  const language = useLanguage();
  return useCallback(
    (key: TranslationKey, params?: Record<string, string | number>) =>
      translate(language, key, params),
    [language],
  );
}
