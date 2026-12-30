import { useState } from 'react';
import {
  COUNTRIES,
  COUNTRY_INFO,
  languageFor,
  type Country,
} from '../domain/countries';
import { translate, type TranslationKey } from '../i18n/dictionary';
import { useT } from '../i18n/useT';
import { useStore } from '../storage/store';
import ProfileForm from './ProfileForm';

const COUNTRY_KEYS: Record<Country, TranslationKey> = {
  US: 'countryUS',
  UK: 'countryUK',
  ES: 'countryES',
};

export default function Onboarding({ onDone }: { onDone: () => void }) {
  const { data, setCountry, addProfile } = useStore();
  const t = useT();
  const [step, setStep] = useState<'country' | 'child'>(
    data.country ? 'child' : 'country',
  );

  if (step === 'country') {
    return (
      <section aria-labelledby="onb-country">
        <h2 id="onb-country">{t('countryTitle')}</h2>
        <p>{t('countryHelp')}</p>
        <div className="country-buttons">
          {COUNTRIES.map((c) => (
            <button
              key={c}
              type="button"
              className="country-button"
              onClick={() => {
                setCountry(c);
                setStep('child');
              }}
            >
              <span aria-hidden="true">{COUNTRY_INFO[c].flag}</span>{' '}
              {translate(languageFor(c), COUNTRY_KEYS[c])}
            </button>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="onb-child">
      <h2 id="onb-child">{t('childTitle')}</h2>
      <p>{t('childHelp')}</p>
      <ProfileForm
        submitLabel={t('saveChild')}
        onSubmit={(input) => {
          addProfile(input);
          onDone();
        }}
        secondary={
          <>
            <button type="button" onClick={() => setStep('country')}>
              {t('back')}
            </button>
            <button type="button" onClick={onDone}>
              {t('skipChild')}
            </button>
          </>
        }
      />
    </section>
  );
}
