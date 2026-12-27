import { Mail } from 'lucide-react';
import { useCompanySettings } from '../../context/CompanySettingsContext.jsx';

export default function CompanyEmail({
  alternate = false,
  className = '',
  showIcon = true,
  fallback = null,
}) {
  const { settings } = useCompanySettings();
  const email = alternate ? settings.alternateEmail : settings.email;
  if (!email) return fallback;

  return (
    <a
      href={`mailto:${email}`}
      className={`inline-flex items-center gap-2 break-all transition-colors hover:text-champagne ${className}`}
    >
      {showIcon && <Mail className="h-4 w-4 shrink-0 text-gold" />}
      <span>{email}</span>
    </a>
  );
}
