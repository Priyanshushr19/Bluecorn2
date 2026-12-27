import { useEffect } from 'react';
import { useCompanySettings } from '../../context/CompanySettingsContext.jsx';
import { buildFullAddress } from '../../utils/formatters.js';

export default function SeoHead({ title, description, canonicalPath = '', structuredData = null }) {
  const { settings } = useCompanySettings();

  useEffect(() => {
    const resolvedTitle =
      title || settings.seoTitle || `${settings.brandName || 'BLUECORN'} — ${settings.tagline || ''}`;
    document.title = resolvedTitle;

    const resolvedDesc = description || settings.seoDescription || '';
    const setMeta = (selector, attr, key, content) => {
      if (!content) return;
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMeta('meta[name="description"]', 'name', 'description', resolvedDesc);
    setMeta('meta[property="og:title"]', 'property', 'og:title', resolvedTitle);
    setMeta('meta[property="og:description"]', 'property', 'og:description', resolvedDesc);

    const origin = window.location.origin;
    const canonicalHref = canonicalPath
      ? `${origin}${canonicalPath}`
      : `${origin}${window.location.pathname}`;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalHref;

    // JSON-LD Organization / LocalBusiness only from configured settings
    const scriptId = 'bluecorn-jsonld';
    let ld = document.getElementById(scriptId);
    if (!ld) {
      ld = document.createElement('script');
      ld.id = scriptId;
      ld.type = 'application/ld+json';
      document.head.appendChild(ld);
    }

    const fullAddress = buildFullAddress(settings);
    const sameAs = [
      settings.facebookUrl,
      settings.instagramUrl,
      settings.linkedinUrl,
      settings.youtubeUrl,
    ].filter(Boolean);

    const baseSchema = structuredData || {
      '@context': 'https://schema.org',
      '@type': fullAddress ? 'LocalBusiness' : 'Organization',
      name: settings.companyName || settings.brandName || 'BLUECORN',
      url: origin,
      ...(settings.email ? { email: settings.email } : {}),
      ...(settings.primaryPhone ? { telephone: settings.primaryPhone } : {}),
      ...(fullAddress
        ? {
            address: {
              '@type': 'PostalAddress',
              streetAddress: settings.address,
              addressLocality: settings.city,
              addressRegion: settings.state,
              postalCode: settings.postalCode,
              addressCountry: settings.country,
            },
          }
        : {}),
      ...(sameAs.length ? { sameAs } : {}),
    };

    ld.textContent = JSON.stringify(baseSchema);
  }, [title, description, canonicalPath, structuredData, settings]);

  return null;
}
