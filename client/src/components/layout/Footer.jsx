import { Link } from 'react-router-dom';
import { Facebook, Instagram, Linkedin, Youtube } from 'lucide-react';
import { useCompanySettings } from '../../context/CompanySettingsContext.jsx';
import CompanyLogo from '../common/CompanyLogo.jsx';
import CompanyPhone from '../common/CompanyPhone.jsx';
import CompanyEmail from '../common/CompanyEmail.jsx';
import CompanyAddress from '../common/CompanyAddress.jsx';
import CompanyWhatsApp from '../common/CompanyWhatsApp.jsx';
import GoogleDirectionsButton from '../common/GoogleDirectionsButton.jsx';

export default function Footer() {
  const { settings } = useCompanySettings();

  const socials = [
    { href: settings.facebookUrl, label: 'Facebook', icon: Facebook },
    { href: settings.instagramUrl, label: 'Instagram', icon: Instagram },
    { href: settings.linkedinUrl, label: 'LinkedIn', icon: Linkedin },
    { href: settings.youtubeUrl, label: 'YouTube', icon: Youtube },
  ].filter((s) => Boolean(s.href));

  return (
    <footer className="relative border-t border-gold/20 bg-[#05130E]">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-5">
            <CompanyLogo showTagline />
            <p className="max-w-xs text-sm leading-relaxed text-ivory/65">
              {settings.footerDescription ||
                'Natural herbs, botanical ingredients, and thoughtfully curated herbal collections.'}
            </p>
            {socials.length > 0 && (
              <div className="flex items-center gap-3 pt-1">
                {socials.map(({ href, label, icon: Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/30 text-gold transition-all hover:border-champagne hover:bg-gold/10 hover:text-champagne"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 className="label-gold mb-5">Explore</h3>
            <ul className="space-y-3 text-sm text-ivory/75">
              <li>
                <Link to="/" className="transition-colors hover:text-champagne">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition-colors hover:text-champagne">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/products" className="transition-colors hover:text-champagne">
                  Products Catalogue
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition-colors hover:text-champagne">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="label-gold mb-5">Collections</h3>
            <ul className="space-y-3 text-sm text-ivory/75">
              <li>
                <Link to="/products?category=natural-herbs" className="transition-colors hover:text-champagne">
                  Natural Herbs
                </Link>
              </li>
              <li>
                <Link to="/products?category=herbal-seeds" className="transition-colors hover:text-champagne">
                  Herbal Seeds
                </Link>
              </li>
              <li>
                <Link to="/products?category=dried-roots" className="transition-colors hover:text-champagne">
                  Dried Roots
                </Link>
              </li>
              <li>
                <Link to="/products?category=herbal-flowers" className="transition-colors hover:text-champagne">
                  Herbal Flowers
                </Link>
              </li>
              <li>
                <Link to="/products?category=herbal-leaves" className="transition-colors hover:text-champagne">
                  Herbal Leaves
                </Link>
              </li>
              <li>
                <Link to="/products?category=herbal-powders" className="transition-colors hover:text-champagne">
                  Herbal Powders
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="label-gold mb-5">Connect</h3>
            <div className="space-y-3 text-sm text-ivory/75">
              <CompanyPhone fallback={<p className="text-ivory/45">Phone available in Contact settings.</p>} />
              <CompanyEmail />
              <CompanyAddress />
              <CompanyWhatsApp label="Chat on WhatsApp" className="pt-1" />
              <div className="pt-2">
                <GoogleDirectionsButton variant="link" label="Get Directions" />
              </div>
            </div>
          </div>
        </div>

        <div className="gold-rule my-10" />

        <div className="flex flex-col items-center justify-between gap-4 text-xs text-ivory/50 sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {settings.companyName || settings.brandName || 'BLUECORN'}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <span>{settings.tagline || 'Nature, In Its Purest Form.'}</span>
            <Link to="/admin/login" className="text-ivory/40 transition-colors hover:text-gold">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
