import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import api from '../../services/api.js';
import { FALLBACK_CATEGORIES } from '../../data/fallbackCategories.js';
import { optimizeImageUrl } from '../../utils/imageUrl.js';

export default function CollectionSection() {
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);

  useEffect(() => {
    let mounted = true;
    api
      .get('/categories')
      .then((res) => {
        if (mounted && Array.isArray(res.data?.data) && res.data.data.length > 0) {
          setCategories(res.data.data);
        }
      })
      .catch(() => {
        // Keep curated fallback imagery when backend is not connected yet
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <section id="collection" className="relative py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="mb-14 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="label-gold">Curated Categories</span>
            <h2 className="mt-3 font-serif text-4xl text-ivory sm:text-5xl">
              Discover Our <span className="italic text-champagne">Botanical Collection</span>
            </h2>
          </div>
          <Link to="/products" className="btn-outline-gold shrink-0">
            View Full Catalogue
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat, idx) => {
            const imgUrl = cat.image?.url
              ? optimizeImageUrl(cat.image.url, 800)
              : '/images/cat-natural-herbs.jpg';

            return (
              <motion.div
                key={cat._id || cat.slug}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, delay: idx * 0.07, ease: [0.22, 1, 0.36, 1] }}
              >
                <Link
                  to={`/products?category=${encodeURIComponent(cat.slug)}`}
                  className="group relative block aspect-[4/3] overflow-hidden rounded-2xl border border-gold/25 bg-emerald-deep shadow-emerald-card transition-all duration-500 hover:border-gold/65 hover:shadow-gold-glow"
                >
                  <img
                    src={imgUrl}
                    alt={cat.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  />
                  <div
                    className="absolute inset-0 transition-opacity duration-500"
                    style={{
                      background:
                        'linear-gradient(to top, rgba(7,26,19,0.92) 0%, rgba(7,26,19,0.42) 52%, rgba(7,26,19,0.12) 100%)',
                    }}
                  />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6">
                    <div>
                      <h3 className="font-serif text-2xl font-medium text-champagne transition-colors group-hover:text-ivory sm:text-3xl">
                        {cat.name}
                      </h3>
                      {cat.description && (
                        <p className="mt-1.5 line-clamp-2 max-w-xs text-xs text-ivory/70">
                          {cat.description}
                        </p>
                      )}
                    </div>
                    <span className="ml-4 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/45 bg-midnight/50 text-gold transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:border-champagne group-hover:bg-gold group-hover:text-midnight">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
