import { useState } from 'react';
import { CheckCircle2, Facebook, Instagram, Linkedin, Loader2, Youtube } from 'lucide-react';
import PageTransition from '../components/common/PageTransition.jsx';
import SeoHead from '../components/common/SeoHead.jsx';
import CompanyPhone from '../components/common/CompanyPhone.jsx';
import CompanyEmail from '../components/common/CompanyEmail.jsx';
import CompanyAddress from '../components/common/CompanyAddress.jsx';
import CompanyWhatsApp from '../components/common/CompanyWhatsApp.jsx';
import GoogleDirectionsButton from '../components/common/GoogleDirectionsButton.jsx';
import { useCompanySettings } from '../context/CompanySettingsContext.jsx';
import api, { getErrorMessage } from '../services/api.js';

export default function Contact() {
  const { settings } = useCompanySettings();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const socials = [
    { href: settings.facebookUrl, label: 'Facebook', icon: Facebook },
    { href: settings.instagramUrl, label: 'Instagram', icon: Instagram },
    { href: settings.linkedinUrl, label: 'LinkedIn', icon: Linkedin },
    { href: settings.youtubeUrl, label: 'YouTube', icon: Youtube },
  ].filter((s) => Boolean(s.href));

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSuccess(false);
    setSubmitting(true);

    try {
      await api.post('/contact', form);
      setSuccess(true);
      setForm({ fullName: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageTransition>
      <SeoHead
        title={`Contact Us | ${settings.brandName || 'BLUECORN'}`}
        description={`Contact ${settings.companyName || 'BLUECORN'} for botanical product enquiries and directions.`}
        canonicalPath="/contact"
      />

      <section className="relative pt-36 pb-24 lg:pt-44">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="mb-14 max-w-2xl">
            <span className="label-gold">Get in Touch</span>
            <h1 className="mt-3 font-serif text-5xl text-ivory sm:text-6xl">
              Connect With <span className="italic text-champagne">{settings.brandName || 'BLUECORN'}</span>
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-ivory/70 sm:text-base">
              Reach out for botanical product information, trade enquiries, or directions to our office.
            </p>
          </div>

          <div className="grid gap-10 lg:grid-cols-12">
            {/* Dynamic Company Details */}
            <div className="space-y-6 lg:col-span-5">
              <div className="card-botanical space-y-6 p-8">
                <div>
                  <span className="label-gold text-[10px]">Company</span>
                  <h2 className="mt-1 font-serif text-3xl text-ivory">
                    {settings.companyName || settings.brandName || 'BLUECORN'}
                  </h2>
                  {settings.tagline && (
                    <p className="mt-1 font-serif text-base italic text-champagne">{settings.tagline}</p>
                  )}
                </div>

                <div className="space-y-4 border-t border-gold/20 pt-6 text-sm text-ivory/80">
                  <div>
                    <span className="mb-1 block text-[10px] uppercase tracking-[0.2em] text-gold/80">
                      Phone
                    </span>
                    <div className="flex flex-col gap-2">
                      <CompanyPhone fallback={<span className="text-ivory/45">Not configured yet</span>} />
                      <CompanyPhone secondary />
                    </div>
                  </div>

                  <div>
                    <span className="mb-1 block text-[10px] uppercase tracking-[0.2em] text-gold/80">
                      Email
                    </span>
                    <div className="flex flex-col gap-2">
                      <CompanyEmail fallback={<span className="text-ivory/45">Not configured yet</span>} />
                      <CompanyEmail alternate />
                    </div>
                  </div>

                  <div>
                    <span className="mb-1 block text-[10px] uppercase tracking-[0.2em] text-gold/80">
                      Address
                    </span>
                    <CompanyAddress fallback={<span className="text-ivory/45">Not configured yet</span>} />
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 border-t border-gold/20 pt-6">
                  <CompanyWhatsApp variant="button" label="WhatsApp" />
                  <GoogleDirectionsButton variant="gold" label="Get Directions" />
                </div>

                {socials.length > 0 && (
                  <div className="border-t border-gold/20 pt-6">
                    <span className="mb-3 block text-[10px] uppercase tracking-[0.2em] text-gold/80">
                      Follow Us
                    </span>
                    <div className="flex gap-3">
                      {socials.map(({ href, label, icon: Icon }) => (
                        <a
                          key={label}
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={label}
                          className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/30 text-gold transition-all hover:border-champagne hover:bg-gold/10 hover:text-champagne"
                        >
                          <Icon className="h-4 w-4" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Contact Enquiry Form */}
            <div className="lg:col-span-7">
              <div className="card-botanical p-8 sm:p-10">
                <span className="label-gold">Send a Message</span>
                <h2 className="mt-2 font-serif text-3xl text-ivory">Contact Enquiry</h2>

                {success ? (
                  <div className="mt-8 rounded-2xl border border-gold/30 bg-midnight/60 p-10 text-center">
                    <CheckCircle2 className="mx-auto h-12 w-12 text-gold" />
                    <h3 className="mt-4 font-serif text-2xl text-champagne">Message Sent</h3>
                    <p className="mt-2 text-sm text-ivory/75">
                      Thank you for reaching out. Your message has been saved and our team will respond soon.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSuccess(false)}
                      className="btn-outline-gold mt-6"
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                    {error && (
                      <div className="rounded-xl border border-red-400/40 bg-red-950/50 px-4 py-3 text-sm text-red-200">
                        {error}
                      </div>
                    )}

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs uppercase tracking-wider text-champagne/80">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          name="fullName"
                          required
                          value={form.fullName}
                          onChange={handleChange}
                          className="input-botanical"
                          placeholder="Your name"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs uppercase tracking-wider text-champagne/80">
                          Phone
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          value={form.phone}
                          onChange={handleChange}
                          className="input-botanical"
                          placeholder="+91 ..."
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs uppercase tracking-wider text-champagne/80">
                        Email *
                      </label>
                      <input
                        type="email"
                        name="email"
                        required
                        value={form.email}
                        onChange={handleChange}
                        className="input-botanical"
                        placeholder="you@example.com"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs uppercase tracking-wider text-champagne/80">
                        Subject *
                      </label>
                      <input
                        type="text"
                        name="subject"
                        required
                        value={form.subject}
                        onChange={handleChange}
                        className="input-botanical"
                        placeholder="How can we help?"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs uppercase tracking-wider text-champagne/80">
                        Message *
                      </label>
                      <textarea
                        name="message"
                        rows="5"
                        required
                        value={form.message}
                        onChange={handleChange}
                        className="input-botanical resize-none"
                        placeholder="Write your message here..."
                      />
                    </div>

                    <button type="submit" disabled={submitting} className="btn-gold w-full py-3.5">
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Sending Message...
                        </>
                      ) : (
                        'Send Message'
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>

          {/* Optional Embedded Google Map Preview */}
          {settings.googleMapsEmbedUrl && (
            <div className="mt-12 overflow-hidden rounded-3xl border border-gold/25 bg-emerald-deep shadow-emerald-card">
              <iframe
                title="Company Location Map"
                src={settings.googleMapsEmbedUrl}
                className="h-[380px] w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          )}
        </div>
      </section>
    </PageTransition>
  );
}
