import { useT } from '../../i18n/useT';
import Icon from '../../ui/Icon';

export const DOCS_URL = 'https://github.com/bilki/choke-aid/tree/main/docs';

export default function GuideView() {
  const t = useT();
  return (
    <div className="guide">
      <h2 className="large-title">{t('guideTitle')}</h2>
      <div className="card">
        <p>{t('guideIntro')}</p>
      </div>
      <ul className="list">
        <li>
          <a
            className="list-row list-row-link"
            href={DOCS_URL}
            target="_blank"
            rel="noreferrer"
          >
            <span>{t('guideDocsLink')}</span>
            <Icon name="chevronRight" size={18} />
          </a>
        </li>
      </ul>
    </div>
  );
}
