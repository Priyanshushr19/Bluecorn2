import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useCompanySettings } from '../../context/CompanySettingsContext.jsx';
import MagneticButton from '../common/MagneticButton.jsx';
import { optimizeImageUrl } from '../../utils/imageUrl.js';

const POLLEN_POINTS = [
  { left: '22%', top: '72%', size: 3, dur: '9s', delay: '0s', drift: '20px' },
  { left: '34%', top: '58%', size: 4, dur: '11s', delay: '1.2s', drift: '-16px' },
  { left: '48%', top: '65%', size: 2.5, dur: '8.5s', delay: '2.4s', drift: '24px' },
  { left: '62%', top: '52%', size: 3.5, dur: '10.5s', delay: '0.8s', drift: '-22px' },
  { left: '72%', top: '68%', size: 3, dur: '9.5s', delay: '3.1s', drift: '14px' },
  { left: '42%', top: '44%', size: 2.5, dur: '12s', delay: '1.8s', drift: '18px' },
  { left: '58%', top: '38%', size: 3, dur: '10s', delay: '4s', drift: '-14px' },
  { left: '28%', top: '36%', size: 2.5, dur: '11.5s', delay: '2.9s', drift: '22px' },
  { left: '78%', top: '44%', size: 2.5, dur: '10.2s', delay: '0.5s', drift: '-18px' },
  { left: '52%', top: '78%', size: 3.5, dur: '8.8s', delay: '3.5s', drift: '12px' },
];

export default function BotanicalHero() {
  const { settings } = useCompanySettings();
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const flowerScrollY = useTransform(scrollYProgress, [0, 1], [0, isMobile ? 40 : 95]);
  const flowerScrollScale = useTransform(scrollYProgress, [0, 1], [1, isMobile ? 0.94 : 0.88]);
  const textScrollY = useTransform(scrollYProgress, [0, 1], [0, 50]);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 70, damping: 20, mass: 0.8 });
  const smoothY = useSpring(mouseY, { stiffness: 70, damping: 20, mass: 0.8 });
  const ringX = useTransform(smoothX, (v) => v * -0.6);
  const ringY = useTransform(smoothY, (v) => v * -0.6);

  const handleMouseMove = (e) => {
    if (isMobile || prefersReduced) return;
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(relX * 26);
    mouseY.set(relY * 22);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const heroLabel = settings.heroLabel || 'THE ART OF BOTANICAL WELLNESS';
  const heroHeading = settings.heroHeading || settings.brandName || 'BLUECORN';
  const heroSubheading = settings.heroSubheading || "Nature's Finest, Naturally.";
  const heroDescription =
    settings.heroDescription ||
    'Explore the timeless beauty of natural herbs, botanical ingredients and thoughtfully curated herbal collections.';
  const heroImage = settings.heroBannerImage?.url
    ? optimizeImageUrl(settings.heroBannerImage.url, 1200)
    : '/images/hero-lotus.jpg';

  const headingWords = useMemo(() => heroHeading.split(/\s+/).filter(Boolean), [heroHeading]);
  const visiblePollen = useMemo(
    () => (isMobile ? POLLEN_POINTS.slice(0, 4) : POLLEN_POINTS),
    [isMobile]
  );

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex min-h-screen items-center overflow-hidden bg-midnight pt-24 pb-16 lg:pt-20"
    >
      {/* Atmospheric background spotlights & fog */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.4, ease: 'easeOut' }}
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 65% 60% at 72% 48%, rgba(36, 86, 59, 0.36) 0%, rgba(16, 44, 32, 0.22) 45%, rgba(7, 26, 19, 0) 78%)',
          }}
        />
        <div
          className="absolute -left-24 top-1/4 h-96 w-96 rounded-full blur-3xl"
          style={{ background: 'rgba(16, 44, 32, 0.45)' }}
        />
        <div
          className="animate-pulse-aura absolute right-[8%] top-[18%] h-[28rem] w-[28rem] rounded-full blur-3xl"
          style={{ background: 'radial-gradient(circle, rgba(152,120,199,0.22) 0%, rgba(198,161,91,0.08) 55%, transparent 75%)' }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-40"
          style={{ background: 'linear-gradient(to top, #071A13 0%, transparent 100%)' }}
        />
      </motion.div>

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-12 px-6 lg:grid-cols-12 lg:gap-8 lg:px-10">
        {/* LEFT COLUMN: Editorial Copy */}
        <motion.div
          style={prefersReduced ? undefined : { y: textScrollY }}
          className="order-2 flex flex-col items-start text-left lg:order-1 lg:col-span-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-gold/30 bg-emerald-deep/60 px-4 py-1.5 backdrop-blur-sm"
          >
            <Sparkles className="h-3.5 w-3.5 text-gold" />
            <span className="label-gold text-[10px] tracking-[0.26em]">{heroLabel}</span>
          </motion.div>

          <h1 className="font-serif text-5xl font-semibold tracking-[0.14em] text-ivory sm:text-6xl xl:text-7xl">
            {headingWords.map((word, index) => (
              <motion.span
                key={`${word}-${index}`}
                initial={{ opacity: 0, y: 26, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{
                  duration: 0.85,
                  delay: 0.4 + index * 0.14,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="mr-4 inline-block"
              >
                {word}
              </motion.span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="mt-3 font-serif text-2xl italic text-champagne sm:text-3xl xl:text-4xl"
          >
            {heroSubheading}
          </motion.p>

          <motion.div
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.8 }}
            className="my-6 h-px w-24 origin-left bg-gradient-to-r from-gold to-transparent"
          />

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.85 }}
            className="max-w-lg text-sm leading-relaxed text-ivory/75 sm:text-base"
          >
            {heroDescription}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.05 }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <MagneticButton strength={0.2}>
              <Link to="/products" className="btn-gold">
                Explore Products
                <ArrowRight className="h-4 w-4" />
              </Link>
            </MagneticButton>

            <MagneticButton strength={0.16}>
              <Link to="/about" className="btn-outline-gold">
                Our Story
              </Link>
            </MagneticButton>
          </motion.div>
        </motion.div>

        {/* RIGHT COLUMN: Layered Animated Glowing Purple Lotus Composition */}
        <motion.div
          style={prefersReduced ? undefined : { y: flowerScrollY, scale: flowerScrollScale }}
          className="relative order-1 flex items-center justify-center lg:order-2 lg:col-span-6"
        >
          <div className="relative flex aspect-square w-full max-w-[340px] items-center justify-center sm:max-w-[460px] lg:max-w-[560px]">
            {/* Rotating Gold SVG Rings (parallax counter-layer) */}
            <motion.svg
              style={prefersReduced ? undefined : { x: ringX, y: ringY }}
              viewBox="0 0 500 500"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <g className="animate-spin-slow origin-center">
                <circle
                  cx="250"
                  cy="250"
                  r="228"
                  fill="none"
                  stroke="rgba(198,161,91,0.22)"
                  strokeWidth="1"
                  strokeDasharray="6 14"
                />
                <circle cx="250" cy="22" r="3" fill="#C6A15B" opacity="0.7" />
                <circle cx="478" cy="250" r="2.2" fill="#E8D6A9" opacity="0.6" />
              </g>
              <g className="animate-spin-reverse-slow origin-center">
                <circle
                  cx="250"
                  cy="250"
                  r="192"
                  fill="none"
                  stroke="rgba(152,120,199,0.22)"
                  strokeWidth="0.9"
                  strokeDasharray="110 38"
                />
                <circle
                  cx="250"
                  cy="250"
                  r="160"
                  fill="none"
                  stroke="rgba(198,161,91,0.14)"
                  strokeWidth="0.8"
                />
              </g>
            </motion.svg>

            {/* Drifting Botanical Leaves (SVG silhouettes) */}
            <svg
              viewBox="0 0 120 120"
              className="animate-drift-leaf pointer-events-none absolute -left-3 bottom-12 h-20 w-20 text-botanical/70 sm:h-24 sm:w-24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M10 102C20 48 64 20 112 12C102 62 72 96 10 102Z" />
              <path
                d="M12 100C46 68 78 44 108 16"
                fill="none"
                stroke="#C6A15B"
                strokeWidth="0.8"
                opacity="0.45"
              />
            </svg>
            <svg
              viewBox="0 0 120 120"
              style={{ animationDelay: '3s' }}
              className="animate-drift-leaf pointer-events-none absolute -right-2 top-10 h-16 w-16 rotate-180 text-emerald-mid/80 sm:h-20 sm:w-20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M10 102C20 48 64 20 112 12C102 62 72 96 10 102Z" />
            </svg>

            {/* Main Flower Layered Composition */}
            <motion.div
              style={prefersReduced ? undefined : { x: smoothX, y: smoothY }}
              initial={{ opacity: 0, scale: 0.78 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.4, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="animate-float-slow relative h-[86%] w-[86%]"
            >
              {/* Soft outer emerald & violet halo */}
              <div
                className="pointer-events-none absolute -inset-6 rounded-full blur-2xl"
                style={{
                  background:
                    'radial-gradient(circle, rgba(152,120,199,0.28) 0%, rgba(36,86,59,0.26) 45%, rgba(7,26,19,0) 75%)',
                }}
              />

              {/* Primary Lotus Layer with progressive reveal */}
              <motion.div
                initial={{ clipPath: 'circle(16% at 50% 50%)' }}
                animate={{ clipPath: 'circle(52% at 50% 50%)' }}
                transition={{ duration: 1.7, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="relative h-full w-full overflow-hidden rounded-full"
                style={{
                  maskImage: 'radial-gradient(circle, black 56%, rgba(0,0,0,0.6) 72%, transparent 94%)',
                  WebkitMaskImage:
                    'radial-gradient(circle, black 56%, rgba(0,0,0,0.6) 72%, transparent 94%)',
                }}
              >
                <img
                  src={heroImage}
                  alt="Glowing purple lotus botanical centerpiece"
                  loading="eager"
                  className="h-full w-full scale-[1.06] object-cover"
                />
              </motion.div>

              {/* Secondary ethereal shimmer petal veil */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.32 }}
                transition={{ duration: 1.6, delay: 0.7 }}
                className="pointer-events-none absolute inset-0 rounded-full mix-blend-screen"
                style={{
                  background:
                    'conic-gradient(from 0deg, transparent 0deg, rgba(152,120,199,0.3) 40deg, transparent 90deg, rgba(198,161,91,0.24) 160deg, transparent 220deg, rgba(152,120,199,0.26) 300deg, transparent 360deg)',
                  maskImage: 'radial-gradient(circle, transparent 18%, black 50%, transparent 74%)',
                  WebkitMaskImage:
                    'radial-gradient(circle, transparent 18%, black 50%, transparent 74%)',
                }}
              />

              {/* Glowing Golden Center Core */}
              <motion.div
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: [0.45, 0.85, 0.45], scale: [0.95, 1.12, 0.95] }}
                transition={{
                  duration: 4.5,
                  delay: 0.9,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="pointer-events-none absolute left-1/2 top-[47%] h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full blur-xl sm:h-32 sm:w-32"
                style={{
                  background:
                    'radial-gradient(circle, rgba(232,214,169,0.8) 0%, rgba(198,161,91,0.45) 45%, rgba(198,161,91,0) 75%)',
                }}
              />
            </motion.div>

            {/* Lightweight Golden Pollen Particles */}
            {!prefersReduced &&
              visiblePollen.map((p, idx) => (
                <span
                  key={idx}
                  aria-hidden="true"
                  className="animate-pollen pointer-events-none absolute rounded-full bg-champagne shadow-[0_0_8px_rgba(232,214,169,0.85)]"
                  style={{
                    left: p.left,
                    top: p.top,
                    width: `${p.size}px`,
                    height: `${p.size}px`,
                    '--dur': p.dur,
                    '--delay': p.delay,
                    '--drift-x': p.drift,
                  }}
                />
              ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
