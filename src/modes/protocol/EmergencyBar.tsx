import {
  emergencyNumberFor,
  emergencyTelLink,
  type Country,
} from '../../domain/countries';
import { useT } from '../../i18n/useT';

/** Sticky bar on every protocol screen. Always shows the number and a tel: link. */
export default function EmergencyBar({ country }: { country: Country }) {
  const t = useT();
  const n = emergencyNumberFor(country);
  return (
    <div
      className="emergency-bar"
      role="region"
      aria-label={t('emergencyBarLabel')}
    >
      <span className="emergency-bar-label">{t('emergencyBarLabel')}</span>
      <a className="emergency-call" href={emergencyTelLink(country)}>
        {t('callEmergency', { n })}
      </a>
    </div>
  );
}
