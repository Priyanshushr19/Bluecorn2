import { MapPin } from 'lucide-react';
import { useCompanySettings } from '../../context/CompanySettingsContext.jsx';
import { buildFullAddress } from '../../utils/formatters.js';

export default function CompanyAddress({ className = '', showIcon = true, fallback = null }) {
  const { settings } = useCompanySettings();
  const full = buildFullAddress(settings);
  if (!full) return fallback;

  return (
    <span className={`inline-flex items-start gap-2 ${className}`}>
      {showIcon && <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />}
      <span>{full}</span>
    </span>
  );
}
