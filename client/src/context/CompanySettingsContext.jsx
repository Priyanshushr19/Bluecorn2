import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api.js';

const DEFAULT_SETTINGS = {
  companyName: 'BLUECORN Botanicals',
  brandName: 'BLUECORN',
  tagline: 'Nature, In Its Purest Form.',
  logo: { url: '' },
  favicon: { url: '' },
  primaryPhone: '',
  secondaryPhone: '',
  email: '',
  alternateEmail: '',
  whatsappNumber: '',
  address: '',
  city: '',
  state: '',
  postalCode: '',
  country: '',
  googleMapsDestination: '',
  googleMapsEmbedUrl: '',
  facebookUrl: '',
  instagramUrl: '',
  linkedinUrl: '',
  youtubeUrl: '',
  aboutShort:
    'Bluecorn curates natural herbs, botanical ingredients, and timeless floral essences shaped by thoughtful sourcing and respect for nature.',
  aboutFull:
    'Update this section from the Admin Dashboard with your verified company story, sourcing principles, and botanical philosophy. Bluecorn focuses on presenting pure natural herbs, roots, seeds, leaves, flowers, and powders in an elevated editorial catalogue.',
  founderName: '',
  establishmentYear: '',
  businessType: '',
  footerDescription:
    'Natural herbs, botanical ingredients, and thoughtfully curated herbal collections.',
  heroLabel: 'THE ART OF BOTANICAL WELLNESS',
  heroHeading: 'BLUECORN',
  heroSubheading: "Nature's Finest, Naturally.",
  heroDescription:
    'Explore the timeless beauty of natural herbs, botanical ingredients and thoughtfully curated herbal collections.',
  heroBannerImage: { url: '' },
  seoTitle: 'BLUECORN — Nature, In Its Purest Form.',
  seoDescription:
    'Explore natural herbs, herbal seeds, dried roots, flowers, leaves, and botanical powders curated by BLUECORN.',
};

const CACHE_KEY = 'bluecorn_public_settings_v1';

const CompanySettingsContext = createContext({
  settings: DEFAULT_SETTINGS,
  loading: true,
  refreshSettings: async () => {},
  updateLocalSettings: () => {},
});

export function CompanySettingsProvider({ children }) {
  const [settings, setSettings] = useState(() => {
    try {
      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(cached) };
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_SETTINGS;
  });
  const [loading, setLoading] = useState(true);

  const applyFavicon = useCallback((url) => {
    if (!url) return;
    let link = document.querySelector("link[rel~='icon']");
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = url;
  }, []);

  const fetchSettings = useCallback(
    async (bypassCache = false) => {
      try {
        const res = await api.get('/settings/public', {
          params: bypassCache ? { _t: Date.now() } : undefined,
        });
        if (res.data?.data) {
          const merged = { ...DEFAULT_SETTINGS, ...res.data.data };
          setSettings(merged);
          applyFavicon(merged.favicon?.url);
          try {
            sessionStorage.setItem(CACHE_KEY, JSON.stringify(merged));
          } catch {
            // Ignore storage errors
          }
        }
      } catch {
        // Keep cached/default editorial settings when backend is offline
      } finally {
        setLoading(false);
      }
    },
    [applyFavicon]
  );

  useEffect(() => {
    fetchSettings(false);
  }, [fetchSettings]);

  const refreshSettings = useCallback(async () => {
    await fetchSettings(true);
  }, [fetchSettings]);

  const updateLocalSettings = useCallback(
    (next) => {
      const merged = { ...DEFAULT_SETTINGS, ...settings, ...next };
      setSettings(merged);
      applyFavicon(merged.favicon?.url);
      try {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify(merged));
      } catch {
        // Ignore storage errors
      }
    },
    [settings, applyFavicon]
  );

  const value = useMemo(
    () => ({ settings, loading, refreshSettings, updateLocalSettings }),
    [settings, loading, refreshSettings, updateLocalSettings]
  );

  return (
    <CompanySettingsContext.Provider value={value}>
      {children}
    </CompanySettingsContext.Provider>
  );
}

export function useCompanySettings() {
  return useContext(CompanySettingsContext);
}
