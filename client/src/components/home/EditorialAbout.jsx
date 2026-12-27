import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useCompanySettings } from '../../context/CompanySettingsContext.jsx';

export default function EditorialAbout() {
  const { settings } = useCompanySettings();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], [-24, 24]);

  return (
    <section ref={ref} className="relative overflow-hidden py-24 lg:py-32">
      {/* Decorative Gold SVG Line */}
      <svg
        viewBox="0 0 1200 120"
        className="pointer-events-none absolute left-0 top-12 w-full opacity-20"
        fill="none"
        aria-hidden="true"
      >
        <motion.path
          d="M0 60 C 260 10, 480 110, 760 55 S 1060 20, 1200 70"
          stroke="#C6A15B"
          strokeWidth="1"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 1.8, ease: 'easeInOut' }}
        />
      </svg>

      <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 lg:grid-cols-12 lg:gap-16 lg:px-10">
        {/* LEFT: Cinematic Botanical Image */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="relative lg:col-span-6"
        >
          <div className="absolute -inset-4 rounded-3xl border border-gold/20" aria-hidden="true" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-gold/30 bg-emerald-deep shadow-emerald-card">
            <motion.img
              style={{ y: imageY }}
              src="/images/editorial-botanical.jpg"
              alt="Botanical roots, dried flowers, and emerald leaves"
              loading="lazy"
              className="h-[112%] w-full -translate-y-[6%] object-cover"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(to top, rgba(7,26,19,0.72) 0%, rgba(7,26,19,0.08) 45%, transparent 100%)',
              }}
            />
            <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between border-t border-gold/30 pt-4">
              <span className="label-gold text-[10px]">Botanical Editorial</span>
              <span className="font-serif text-sm italic text-champagne">
                {settings.tagline || 'Nature, In Its Purest Form.'}
              </span>
            </div>
          </div>
        </motion.div>

        {/* RIGHT: Narrative */}
        <div className="lg:col-span-6">
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="label-gold"
          >
            Our Philosophy
          </motion.span>

          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.75, delay: 0.1 }}
            className="mt-4 font-serif text-4xl font-medium leading-tight text-ivory sm:text-5xl"
          >
            Where Nature Meets{' '}
            <span className="italic text-champagne">Thoughtful Craft</span>
          </motion.h2>

          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="my-6 h-px w-20 origin-left bg-gold/70"
          />

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="text-base leading-relaxed text-ivory/78"
          >
            {settings.aboutShort}
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="mt-4 text-sm leading-relaxed text-ivory/60"
          >
            {settings.aboutFull}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.45 }}
            className="mt-9"
          >
            <Link to="/about" className="btn-outline-gold">
              Discover More
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
