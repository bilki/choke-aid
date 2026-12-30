import { useT } from '../i18n/useT';

/** Shown on all protocol and guide content while content is unverified. */
export default function PlaceholderBanner() {
  const t = useT();
  return (
    <p role="note" className="placeholder-banner">
      {t('placeholderBanner')}
    </p>
  );
}
