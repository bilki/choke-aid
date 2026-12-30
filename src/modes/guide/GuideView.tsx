import { useT } from '../../i18n/useT';
import PlaceholderBanner from '../PlaceholderBanner';

const DOCS_URL = 'https://github.com/bilki/choke-aid/tree/main/docs';

export default function GuideView() {
  const t = useT();
  return (
    <div className="guide">
      <PlaceholderBanner />
      <h2>{t('guideTitle')}</h2>
      <p>{t('guideIntro')}</p>
      <section aria-labelledby="guide-disclaimers">
        <h3 id="guide-disclaimers">{t('guideDisclaimersTitle')}</h3>
        <ul>
          <li>{t('guideDisclaimer1')}</li>
          <li>{t('guideDisclaimer2')}</li>
        </ul>
      </section>
      <p>
        <a href={DOCS_URL} target="_blank" rel="noreferrer">
          {t('guideDocsLink')}
        </a>
      </p>
    </div>
  );
}
