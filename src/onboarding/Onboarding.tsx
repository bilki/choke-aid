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
import Icon from '../ui/Icon';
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
        <h2 id="onb-country" className="large-title">
          {t('countryTitle')}
        </h2>
        <p className="lead">{t('countryHelp')}</p>
        <div className="list country-buttons">
          {COUNTRIES.map((c) => (
            <button
              key={c}
              type="button"
              className="list-row list-row-button country-button"
              onClick={() => {
                setCountry(c);
                setStep('child');
              }}
            >
              <span className="list-row-label">
                <span aria-hidden="true">{COUNTRY_INFO[c].flag}</span>{' '}
                {translate(languageFor(c), COUNTRY_KEYS[c])}
              </span>
              <Icon name="chevronRight" size={18} />
            </button>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="onb-child">
      <h2 id="onb-child" className="large-title">
        {t('childTitle')}
      </h2>
      <p className="lead">{t('childHelp')}</p>
      <ProfileForm
        submitLabel={t('saveChild')}
        onSubmit={(input) => {
          addProfile(input);
          onDone();
        }}
        secondary={
          <>
            <button
              type="button"
              className="btn"
              onClick={() => setStep('country')}
            >
              {t('back')}
            </button>
            <button type="button" className="btn btn-plain" onClick={onDone}>
              {t('skipChild')}
            </button>
          </>
        }
      />
    </section>
  );
}
