import { motion } from 'framer-motion';
import { Compass, Flower2, Leaf, ShieldCheck } from 'lucide-react';

const ITEMS = [
  { label: 'Natural Ingredients', icon: Leaf },
  { label: 'Botanical Inspiration', icon: Flower2 },
  { label: 'Quality Focus', icon: ShieldCheck },
  { label: 'Thoughtful Sourcing', icon: Compass },
];

export default function InfoStrip() {
  return (
    <section className="relative border-y border-gold/20 bg-emerald-deep/55 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-6 py-8 lg:px-10">
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4 lg:gap-8">
          {ITEMS.map(({ label, icon: Icon }, idx) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.55, delay: idx * 0.08 }}
              whileHover={{ y: -4 }}
              className="group flex flex-col items-center gap-3 rounded-2xl border border-gold/10 bg-midnight/35 px-4 py-5 text-center transition-colors duration-300 hover:border-gold/40"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/30 bg-emerald-deep text-gold transition-all duration-300 group-hover:border-champagne group-hover:shadow-gold-glow">
                <Icon className="h-5 w-5" strokeWidth={1.6} />
              </span>
              <span className="text-xs font-medium uppercase tracking-[0.2em] text-ivory/85 group-hover:text-champagne">
                {label}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
