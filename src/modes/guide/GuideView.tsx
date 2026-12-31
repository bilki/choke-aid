import { useT } from '../../i18n/useT';

export const DOCS_URL = 'https://github.com/bilki/choke-aid/tree/main/docs';

export default function GuideView() {
  const t = useT();
  return (
    <div className="guide">
      <h2>{t('guideTitle')}</h2>
      <p>{t('guideIntro')}</p>
      <p>
        <a href={DOCS_URL} target="_blank" rel="noreferrer">
          {t('guideDocsLink')}
        </a>
      </p>
    </div>
  );
}
