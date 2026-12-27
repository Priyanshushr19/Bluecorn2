import { Navigation } from 'lucide-react';
import { useCompanySettings } from '../../context/CompanySettingsContext.jsx';
import { buildFullAddress, buildGoogleDirectionsUrl } from '../../utils/formatters.js';

export default function GoogleDirectionsButton({
  label = 'Get Directions',
  variant = 'button',
  className = '',
}) {
  const { settings } = useCompanySettings();
  const destination = settings.googleMapsDestination || buildFullAddress(settings);
  const url = buildGoogleDirectionsUrl(destination);

  if (!url) return null;

  const styles =
    variant === 'link'
      ? 'inline-flex items-center gap-2 text-gold transition-colors hover:text-champagne'
      : variant === 'gold'
      ? 'btn-gold'
      : 'btn-outline-gold';

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`${styles} ${className}`}
    >
      <Navigation className="h-4 w-4 shrink-0" />
      <span>{label}</span>
    </a>
  );
}
