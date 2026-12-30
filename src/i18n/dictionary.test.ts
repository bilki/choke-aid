import { dictionaries, translate } from './dictionary';

describe('dictionary', () => {
  it('has the same keys in en and es with no empty strings', () => {
    expect(Object.keys(dictionaries.es).sort()).toEqual(
      Object.keys(dictionaries.en).sort(),
    );
    for (const lang of ['en', 'es'] as const) {
      for (const v of Object.values(dictionaries[lang]))
        expect(v.trim()).not.toBe('');
    }
  });

  it('interpolates params', () => {
    expect(translate('en', 'ageYears', { n: 3 })).toBe('3 years old');
    expect(translate('es', 'ageYears', { n: 3 })).toBe('3 años');
  });
});
