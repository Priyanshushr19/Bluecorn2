import { Phone } from 'lucide-react';
import { useCompanySettings } from '../../context/CompanySettingsContext.jsx';
import { normalizePhoneForTel } from '../../utils/formatters.js';

export default function CompanyPhone({
  secondary = false,
  className = '',
  showIcon = true,
  fallback = null,
}) {
  const { settings } = useCompanySettings();
  const raw = secondary ? settings.secondaryPhone : settings.primaryPhone;
  if (!raw) return fallback;

  const tel = normalizePhoneForTel(raw);
  return (
    <a
      href={`tel:${tel}`}
      className={`inline-flex items-center gap-2 transition-colors hover:text-champagne ${className}`}
    >
      {showIcon && <Phone className="h-4 w-4 shrink-0 text-gold" />}
      <span>{raw}</span>
    </a>
  );
}
