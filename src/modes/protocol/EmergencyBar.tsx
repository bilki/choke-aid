import {
  emergencyNumberFor,
  emergencyTelLink,
  type Country,
} from '../../domain/countries';
import { useT } from '../../i18n/useT';
import Icon from '../../ui/Icon';

/** Sticky bar on every protocol screen. Always shows the number and a tel: link. */
export default function EmergencyBar({
  country,
  onCall,
}: {
  country: Country;
  /**
   * Called on the click of the call link, before the browser follows it. The
   * click is never prevented, so the dialer opens as usual.
   */
  onCall?: () => void;
}) {
  const t = useT();
  const n = emergencyNumberFor(country);
  return (
    <div
      className="emergency-bar"
      role="region"
      aria-label={t('emergencyBarLabel')}
    >
      <span className="emergency-bar-label">{t('emergencyBarLabel')}</span>
      <a
        className="emergency-call"
        href={emergencyTelLink(country)}
        onClick={onCall}
      >
        <Icon name="phone" size={22} />
        <span>{t('callEmergency', { n })}</span>
      </a>
    </div>
  );
}
