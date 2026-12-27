import { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Save } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api.js';
import { useCompanySettings } from '../../context/CompanySettingsContext.jsx';
import ImageUploader from '../components/ImageUploader.jsx';

export default function SettingsSection({ mode = 'company' }) {
  const { updateLocalSettings, refreshSettings } = useCompanySettings();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .get('/admin/settings')
      .then((res) => setForm(res.data?.data || {}))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccess('');
    setError('');
    try {
      const res = await api.put('/admin/settings', form);
      const updated = res.data?.data;
      if (updated) {
        setForm(updated);
        updateLocalSettings(updated);
      }
      await refreshSettings();
      setSuccess('Settings saved and propagated to the live website.');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-gold" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="label-gold">Centralized Control</span>
          <h1 className="mt-1 font-serif text-4xl text-ivory">
            {mode === 'content' ? 'Website Content & SEO' : 'Company Settings'}
          </h1>
          <p className="mt-1 text-sm text-ivory/60">
            Changes saved here automatically update the navbar, footer, contact page, links, and metadata.
          </p>
        </div>
        <button type="submit" disabled={saving} className="btn-gold">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Settings
        </button>
      </div>

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-gold/45 bg-emerald-deep/85 px-4 py-3 text-sm text-champagne">
          <CheckCircle2 className="h-4 w-4 text-gold" />
          {success}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-400/40 bg-red-950/50 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      )}

      {mode === 'company' ? (
        <>
          <div className="card-botanical space-y-4 p-6">
            <h2 className="font-serif text-2xl text-champagne">Brand Identity &amp; Company Info</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Company Name" value={form.companyName} onChange={(v) => setField('companyName', v)} />
              <Field label="Brand Name" value={form.brandName} onChange={(v) => setField('brandName', v)} />
              <Field label="Tagline" value={form.tagline} onChange={(v) => setField('tagline', v)} />
              <Field label="Business Type" value={form.businessType} onChange={(v) => setField('businessType', v)} />
              <Field label="Founder Name" value={form.founderName} onChange={(v) => setField('founderName', v)} />
              <Field label="Establishment Year" value={form.establishmentYear} onChange={(v) => setField('establishmentYear', v)} />
              <Field label="GST Number (private admin only)" value={form.gstNumber} onChange={(v) => setField('gstNumber', v)} />
            </div>
            <div className="grid gap-4 pt-2 sm:grid-cols-2">
              <ImageUploader
                folder="company"
                label="Company Logo"
                value={form.logo}
                onUploaded={(asset) => setField('logo', asset)}
                onClear={() => setField('logo', { url: '' })}
              />
              <ImageUploader
                folder="company"
                label="Favicon"
                value={form.favicon}
                onUploaded={(asset) => setField('favicon', asset)}
                onClear={() => setField('favicon', { url: '' })}
              />
            </div>
          </div>

          <div className="card-botanical space-y-4 p-6">
            <h2 className="font-serif text-2xl text-champagne">Contact Details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Primary Phone" value={form.primaryPhone} onChange={(v) => setField('primaryPhone', v)} />
              <Field label="Secondary Phone" value={form.secondaryPhone} onChange={(v) => setField('secondaryPhone', v)} />
              <Field label="Email" type="email" value={form.email} onChange={(v) => setField('email', v)} />
              <Field label="Alternate Email" type="email" value={form.alternateEmail} onChange={(v) => setField('alternateEmail', v)} />
              <Field label="WhatsApp Number" value={form.whatsappNumber} onChange={(v) => setField('whatsappNumber', v)} />
            </div>
          </div>

          <div className="card-botanical space-y-4 p-6">
            <h2 className="font-serif text-2xl text-champagne">Business Address &amp; Google Maps</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Street Address" value={form.address} onChange={(v) => setField('address', v)} className="sm:col-span-2" />
              <Field label="City" value={form.city} onChange={(v) => setField('city', v)} />
              <Field label="State" value={form.state} onChange={(v) => setField('state', v)} />
              <Field label="Postal Code" value={form.postalCode} onChange={(v) => setField('postalCode', v)} />
              <Field label="Country" value={form.country} onChange={(v) => setField('country', v)} />
              <Field
                label="Google Maps Directions Destination"
                value={form.googleMapsDestination}
                onChange={(v) => setField('googleMapsDestination', v)}
                placeholder="Full address for directions button"
                className="sm:col-span-2"
              />
              <Field
                label="Google Maps Embed URL (optional iframe preview)"
                value={form.googleMapsEmbedUrl}
                onChange={(v) => setField('googleMapsEmbedUrl', v)}
                placeholder="https://www.google.com/maps/embed?..."
                className="sm:col-span-2"
              />
            </div>
          </div>

          <div className="card-botanical space-y-4 p-6">
            <h2 className="font-serif text-2xl text-champagne">Social Media</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Facebook URL" value={form.facebookUrl} onChange={(v) => setField('facebookUrl', v)} />
              <Field label="Instagram URL" value={form.instagramUrl} onChange={(v) => setField('instagramUrl', v)} />
              <Field label="LinkedIn URL" value={form.linkedinUrl} onChange={(v) => setField('linkedinUrl', v)} />
              <Field label="YouTube URL" value={form.youtubeUrl} onChange={(v) => setField('youtubeUrl', v)} />
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="card-botanical space-y-4 p-6">
            <h2 className="font-serif text-2xl text-champagne">Homepage Hero Content</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Hero Small Label" value={form.heroLabel} onChange={(v) => setField('heroLabel', v)} />
              <Field label="Hero Main Heading" value={form.heroHeading} onChange={(v) => setField('heroHeading', v)} />
              <Field label="Hero Subheading" value={form.heroSubheading} onChange={(v) => setField('heroSubheading', v)} className="sm:col-span-2" />
            </div>
            <TextArea label="Hero Description" value={form.heroDescription} onChange={(v) => setField('heroDescription', v)} rows={3} />
            <ImageUploader
              folder="banners"
              label="Custom Hero Lotus / Banner Image (optional override)"
              value={form.heroBannerImage}
              onUploaded={(asset) => setField('heroBannerImage', asset)}
              onClear={() => setField('heroBannerImage', { url: '' })}
            />
          </div>

          <div className="card-botanical space-y-4 p-6">
            <h2 className="font-serif text-2xl text-champagne">About Us &amp; Footer Content</h2>
            <TextArea label="Short About Intro" value={form.aboutShort} onChange={(v) => setField('aboutShort', v)} rows={3} />
            <TextArea label="Full About Narrative" value={form.aboutFull} onChange={(v) => setField('aboutFull', v)} rows={5} />
            <TextArea label="Footer Description" value={form.footerDescription} onChange={(v) => setField('footerDescription', v)} rows={2} />
          </div>

          <div className="card-botanical space-y-4 p-6">
            <h2 className="font-serif text-2xl text-champagne">SEO Settings</h2>
            <Field label="Default SEO Title" value={form.seoTitle} onChange={(v) => setField('seoTitle', v)} />
            <TextArea label="Default Meta Description" value={form.seoDescription} onChange={(v) => setField('seoDescription', v)} rows={3} />
          </div>
        </>
      )}
    </form>
  );
}

function Field({ label, value, onChange, type = 'text', placeholder = '', className = '' }) {
  return (
    <div className={className}>
      <label className="mb-1.5 block text-[11px] uppercase tracking-[0.16em] text-ivory/60">
        {label}
      </label>
      <input
        type={type}
        value={value || ''}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="input-botanical"
      />
    </div>
  );
}

function TextArea({ label, value, onChange, rows = 3 }) {
  return (
    <div>
      <label className="mb-1.5 block text-[11px] uppercase tracking-[0.16em] text-ivory/60">
        {label}
      </label>
      <textarea
        rows={rows}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        className="input-botanical resize-none"
      />
    </div>
  );
}
