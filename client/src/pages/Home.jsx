import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import PageTransition from '../components/common/PageTransition.jsx';
import SeoHead from '../components/common/SeoHead.jsx';
import BotanicalHero from '../components/home/BotanicalHero.jsx';
import InfoStrip from '../components/home/InfoStrip.jsx';
import EditorialAbout from '../components/home/EditorialAbout.jsx';
import FeatureCards from '../components/home/FeatureCards.jsx';
import CollectionSection from '../components/home/CollectionSection.jsx';
import { useCompanySettings } from '../context/CompanySettingsContext.jsx';

export default function Home({ onOpenEnquiry }) {
  const { settings } = useCompanySettings();

  return (
    <PageTransition>
      <SeoHead
        title={settings.seoTitle}
        description={settings.seoDescription}
        canonicalPath="/"
      />
      <BotanicalHero />
      <InfoStrip />
      <EditorialAbout />
      <FeatureCards />
      <CollectionSection />

      {/* Closing Editorial Enquiry CTA */}
      <section className="relative overflow-hidden py-24">
        <div className="mx-auto max-w-5xl px-6 lg:px-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.75 }}
            className="relative overflow-hidden rounded-3xl border border-gold/30 bg-emerald-deep/75 px-8 py-16 text-center shadow-emerald-card sm:px-16"
          >
            <div
              className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full blur-3xl"
              style={{ background: 'rgba(152,120,199,0.18)' }}
              aria-hidden="true"
            />
            <span className="label-gold relative">Private &amp; Trade Enquiries</span>
            <h2 className="relative mt-4 font-serif text-4xl text-ivory sm:text-5xl">
              Looking for a Specific <span className="italic text-champagne">Botanical Ingredient?</span>
            </h2>
            <p className="relative mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ivory/70 sm:text-base">
              Share your required product, quantity, and packaging preferences. Our team will respond directly.
            </p>
            <div className="relative mt-9 flex flex-wrap items-center justify-center gap-4">
              <button type="button" onClick={() => onOpenEnquiry?.(null)} className="btn-gold">
                Get Best Price
                <ArrowRight className="h-4 w-4" />
              </button>
              <Link to="/contact" className="btn-outline-gold">
                Contact Us
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </PageTransition>
  );
}
