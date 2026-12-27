import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PageTransition from '../components/common/PageTransition.jsx';
import SeoHead from '../components/common/SeoHead.jsx';
import FeatureCards from '../components/home/FeatureCards.jsx';
import GoogleDirectionsButton from '../components/common/GoogleDirectionsButton.jsx';
import { useCompanySettings } from '../context/CompanySettingsContext.jsx';

export default function About() {
  const { settings } = useCompanySettings();

  const metaFacts = [
    { label: 'Brand', value: settings.brandName || 'BLUECORN' },
    { label: 'Company', value: settings.companyName },
    { label: 'Business Type', value: settings.businessType },
    { label: 'Established', value: settings.establishmentYear },
    { label: 'Founder', value: settings.founderName },
  ].filter((item) => Boolean(item.value));

  return (
    <PageTransition>
      <SeoHead
        title={`About Us | ${settings.brandName || 'BLUECORN'}`}
        description={settings.aboutShort || settings.seoDescription}
        canonicalPath="/about"
      />

      <section className="relative pt-36 pb-20 lg:pt-44">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid items-center gap-14 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="label-gold">About {settings.brandName || 'BLUECORN'}</span>
              <h1 className="mt-4 font-serif text-5xl font-medium leading-tight text-ivory sm:text-6xl">
                Where Nature Meets <span className="italic text-champagne">Thoughtful Craft</span>
              </h1>
              <div className="my-6 h-px w-24 bg-gold/70" />
              <p className="text-base leading-relaxed text-ivory/80">{settings.aboutShort}</p>
              <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-ivory/65">
                {settings.aboutFull}
              </p>

              <div className="mt-9 flex flex-wrap gap-4">
                <Link to="/products" className="btn-gold">
                  Explore Products
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <GoogleDirectionsButton label="Visit Us" />
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <div className="overflow-hidden rounded-3xl border border-gold/30 bg-emerald-deep shadow-emerald-card">
                <img
                  src="/images/editorial-botanical.jpg"
                  alt="BLUECORN botanical ingredients"
                  className="aspect-[4/5] w-full object-cover"
                />
              </div>
            </motion.div>
          </div>

          {metaFacts.length > 0 && (
            <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {metaFacts.map((fact) => (
                <div
                  key={fact.label}
                  className="rounded-2xl border border-gold/20 bg-emerald-deep/60 p-6"
                >
                  <span className="label-gold text-[10px]">{fact.label}</span>
                  <p className="mt-2 font-serif text-2xl text-ivory">{fact.value}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <FeatureCards />
    </PageTransition>
  );
}
