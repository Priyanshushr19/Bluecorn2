import { MessageCircle } from 'lucide-react';
import { useCompanySettings } from '../../context/CompanySettingsContext.jsx';
import { normalizePhoneForWhatsApp } from '../../utils/formatters.js';

export default function CompanyWhatsApp({
  message = '',
  label = 'WhatsApp',
  className = '',
  variant = 'link',
}) {
  const { settings } = useCompanySettings();
  const raw = settings.whatsappNumber || settings.primaryPhone;
  const digits = normalizePhoneForWhatsApp(raw);
  if (!digits) return null;

  const textParam = message ? `?text=${encodeURIComponent(message)}` : '';
  const href = `https://wa.me/${digits}${textParam}`;

  const styles =
    variant === 'button'
      ? 'btn-outline-gold'
      : 'inline-flex items-center gap-2 transition-colors hover:text-champagne';

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${styles} ${className}`}
    >
      <MessageCircle className="h-4 w-4 shrink-0 text-gold" />
      <span>{label}</span>
    </a>
  );
}
