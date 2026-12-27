import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { optimizeImageUrl } from '../../utils/imageUrl.js';

export default function ProductCard({ product, onGetBestPrice, index = 0 }) {
  const imageUrl = product.mainImage?.url
    ? optimizeImageUrl(product.mainImage.url, 700)
    : '/images/cat-natural-herbs.jpg';

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.25) }}
      className="card-botanical group flex flex-col overflow-hidden"
    >
      <Link
        to={`/products/${product.slug}`}
        className="relative block aspect-[4/3] overflow-hidden bg-midnight"
      >
        <img
          src={imageUrl}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(to top, rgba(7,26,19,0.72) 0%, rgba(7,26,19,0.08) 55%, transparent 100%)',
          }}
        />
        {product.category?.name && (
          <span className="absolute left-4 top-4 rounded-full border border-gold/40 bg-midnight/75 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-champagne backdrop-blur-sm">
            {product.category.name}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <Link to={`/products/${product.slug}`}>
          <h3 className="font-serif text-2xl text-ivory transition-colors group-hover:text-champagne">
            {product.name}
          </h3>
        </Link>

        {product.shortDescription && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ivory/65">
            {product.shortDescription}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
          <Link
            to={`/products/${product.slug}`}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-gold/40 px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-champagne transition-all hover:border-champagne hover:bg-gold/10"
          >
            View Details
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => onGetBestPrice?.(product)}
            className="btn-gold flex-1 px-4 py-2.5 text-[11px]"
          >
            Get Best Price
          </button>
        </div>
      </div>
    </motion.article>
  );
}
