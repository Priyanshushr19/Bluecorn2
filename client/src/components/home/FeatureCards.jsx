import { motion } from 'framer-motion';
import { Award, HeartHandshake, Leaf, Sparkles } from 'lucide-react';

const FEATURES = [
  {
    title: 'Quality Focus',
    description:
      'Attention to cleanliness, natural form, and careful presentation across every botanical listing.',
    icon: Award,
  },
  {
    title: 'Natural Inspiration',
    description:
      'Guided by timeless botanical heritage spanning whole herbs, roots, seeds, leaves, flowers, and powders.',
    icon: Leaf,
  },
  {
    title: 'Thoughtful Selection',
    description:
      'Curated collections presented with transparent specifications so enquiries stay clear and informed.',
    icon: Sparkles,
  },
  {
    title: 'Customer Commitment',
    description:
      'Direct communication through price enquiries, callback scheduling, and responsive business contact.',
    icon: HeartHandshake,
  },
];

export default function FeatureCards() {
  return (
    <section className="relative py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <span className="label-gold">Our Pillars</span>
          <h2 className="mt-3 font-serif text-4xl text-ivory sm:text-5xl">
            Guided by <span className="italic text-champagne">Botanical Integrity</span>
          </h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ title, description, icon: Icon }, idx) => (
            <motion.article
              key={title}
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.65, delay: idx * 0.09, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -6 }}
              className="card-botanical group relative overflow-hidden p-7"
            >
              <div
                className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gold/10 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
                aria-hidden="true"
              />
              <span className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-xl border border-gold/35 bg-midnight/70 text-gold transition-all duration-300 group-hover:border-champagne group-hover:shadow-gold-glow">
                <Icon className="h-5 w-5" strokeWidth={1.6} />
              </span>
              <h3 className="font-serif text-2xl text-ivory transition-colors group-hover:text-champagne">
                {title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-ivory/68">{description}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
