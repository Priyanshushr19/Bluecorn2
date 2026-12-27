import { useCompanySettings } from '../../context/CompanySettingsContext.jsx';
import { optimizeImageUrl } from '../../utils/imageUrl.js';

export default function CompanyLogo({ className = '', showTagline = false }) {
  const { settings } = useCompanySettings();
  const brand = settings.brandName || 'BLUECORN';
  const logoUrl = settings.logo?.url;

  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      {logoUrl ? (
        <img
          src={optimizeImageUrl(logoUrl, 200)}
          alt={brand}
          className="h-9 w-9 rounded-full border border-gold/40 object-cover"
        />
      ) : (
        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/45 bg-emerald-deep/90 shadow-gold-glow">
          <svg
            viewBox="0 0 36 36"
            className="h-5 w-5 text-gold"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            aria-hidden="true"
          >
            <path d="M18 6c3.2 4.5 5 8.8 5 12.2A5 5 0 0 1 13 18.2C13 14.8 14.8 10.5 18 6Z" />
            <path d="M18 23c-4.4-.5-8.5-2.6-11-6.5 4.2-.6 8.2.9 11 4.2 2.8-3.3 6.8-4.8 11-4.2-2.5 3.9-6.6 6-11 6.5Z" />
            <circle cx="18" cy="17.5" r="1.4" fill="currentColor" stroke="none" />
            <path d="M18 23.2V30" strokeLinecap="round" />
          </svg>
        </span>
      )}
      <span className="flex flex-col leading-none">
        <span className="font-serif text-xl font-semibold tracking-[0.2em] text-ivory">
          {brand}
        </span>
        {showTagline && settings.tagline && (
          <span className="mt-1 text-[10px] uppercase tracking-[0.22em] text-gold/80">
            {settings.tagline}
          </span>
        )}
      </span>
    </span>
  );
}
