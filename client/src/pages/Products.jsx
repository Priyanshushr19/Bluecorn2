import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Leaf, Search } from 'lucide-react';
import PageTransition from '../components/common/PageTransition.jsx';
import SeoHead from '../components/common/SeoHead.jsx';
import ProductCard from '../components/products/ProductCard.jsx';
import api from '../services/api.js';
import { useCompanySettings } from '../context/CompanySettingsContext.jsx';

export default function Products({ onOpenEnquiry }) {
  const { settings } = useCompanySettings();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeCategory = searchParams.get('category') || '';
  const initialSearch = searchParams.get('search') || '';
  const activeSort = searchParams.get('sort') || 'featured';
  const activePage = Math.max(1, parseInt(searchParams.get('page') || '1', 10));

  const [searchInput, setSearchInput] = useState(initialSearch);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    setSearchInput(initialSearch);
  }, [initialSearch]);

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data?.data || []))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setApiError('');

    api
      .get('/products', {
        params: {
          ...(activeCategory ? { category: activeCategory } : {}),
          ...(initialSearch ? { search: initialSearch } : {}),
          sort: activeSort,
          page: activePage,
          limit: 9,
        },
      })
      .then((res) => {
        if (!mounted) return;
        setProducts(res.data?.data || []);
        setPagination(res.data?.pagination || { page: 1, totalPages: 1, total: 0 });
      })
      .catch(() => {
        if (!mounted) return;
        setProducts([]);
        setApiError('Unable to load the product catalogue right now. Please ensure the backend API is running.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [activeCategory, initialSearch, activeSort, activePage]);

  const updateParam = (patch) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([key, val]) => {
      if (val) next.set(key, String(val));
      else next.delete(key);
    });
    if (!patch.page) next.delete('page');
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParam({ search: searchInput.trim() });
  };

  return (
    <PageTransition>
      <SeoHead
        title={`Products Catalogue | ${settings.brandName || 'BLUECORN'}`}
        description="Browse natural herbs, seeds, dried roots, flowers, leaves, and herbal powders."
        canonicalPath="/products"
      />

      <section className="relative pt-36 pb-24 lg:pt-44">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="mb-12 max-w-2xl">
            <span className="label-gold">Botanical Catalogue</span>
            <h1 className="mt-3 font-serif text-5xl text-ivory sm:text-6xl">
              Our Herbal <span className="italic text-champagne">Collection</span>
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-ivory/70 sm:text-base">
              Explore curated natural ingredients. Filter by category, search by botanical name, and request tailored pricing directly.
            </p>
          </div>

          {/* Search & Sort Controls */}
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <form onSubmit={handleSearchSubmit} className="relative flex w-full max-w-md items-center">
              <Search className="pointer-events-none absolute left-4 h-4 w-4 text-gold/80" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search botanical products..."
                className="input-botanical pl-11 pr-24"
              />
              <button
                type="submit"
                className="absolute right-2 rounded-lg bg-gold/20 px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider text-champagne transition-colors hover:bg-gold hover:text-midnight"
              >
                Search
              </button>
            </form>

            <div className="flex items-center gap-3">
              <span className="text-xs uppercase tracking-wider text-ivory/50">Sort</span>
              <select
                value={activeSort}
                onChange={(e) => updateParam({ sort: e.target.value })}
                className="input-botanical w-auto min-w-[170px] py-2.5 text-xs"
              >
                <option value="featured" className="bg-midnight">Featured First</option>
                <option value="newest" className="bg-midnight">Newest Added</option>
                <option value="name_asc" className="bg-midnight">Name: A to Z</option>
                <option value="name_desc" className="bg-midnight">Name: Z to A</option>
              </select>
            </div>
          </div>

          {/* Animated Category Filter Tabs */}
          {categories.length > 0 && (
            <div className="mb-10 flex flex-wrap gap-2.5">
              {[{ slug: '', name: 'All Collections' }, ...categories].map((cat) => {
                const isActive = activeCategory === cat.slug;
                return (
                  <button
                    key={cat.slug || 'all'}
                    type="button"
                    onClick={() => updateParam({ category: cat.slug })}
                    className={`relative rounded-full px-5 py-2 text-xs font-medium uppercase tracking-[0.16em] transition-colors ${
                      isActive ? 'text-midnight' : 'border border-gold/25 text-ivory/75 hover:border-gold/55 hover:text-champagne'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activeCategoryPill"
                        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                        className="absolute inset-0 rounded-full bg-gold"
                      />
                    )}
                    <span className="relative z-10">{cat.name}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Product Grid / Skeleton / Empty State */}
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="overflow-hidden rounded-2xl border border-gold/15 bg-emerald-deep/45"
                >
                  <div className="aspect-[4/3] animate-pulse bg-emerald-mid/40" />
                  <div className="space-y-3 p-6">
                    <div className="h-6 w-2/3 animate-pulse rounded bg-emerald-mid/40" />
                    <div className="h-4 w-full animate-pulse rounded bg-emerald-mid/30" />
                    <div className="h-10 w-full animate-pulse rounded-full bg-emerald-mid/30" />
                  </div>
                </div>
              ))}
            </div>
          ) : apiError ? (
            <div className="rounded-3xl border border-gold/25 bg-emerald-deep/50 px-8 py-16 text-center">
              <Leaf className="mx-auto h-10 w-10 text-gold/70" />
              <h2 className="mt-4 font-serif text-3xl text-ivory">Catalogue Offline</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-ivory/65">{apiError}</p>
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-3xl border border-gold/25 bg-emerald-deep/50 px-8 py-16 text-center">
              <Leaf className="mx-auto h-10 w-10 text-gold/70" />
              <h2 className="mt-4 font-serif text-3xl text-ivory">No Botanical Products Found</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-ivory/65">
                {activeCategory || initialSearch
                  ? 'Try adjusting your search or selecting another category.'
                  : 'Products added from the Admin Dashboard will appear here automatically.'}
              </p>
              {(activeCategory || initialSearch) && (
                <button
                  type="button"
                  onClick={() => setSearchParams({})}
                  className="btn-outline-gold mt-6"
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            <motion.div layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {products.map((product, index) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    index={index}
                    onGetBestPrice={onOpenEnquiry}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          )}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="mt-14 flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => updateParam({ page: pagination.page - 1 })}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/30 text-champagne disabled:opacity-35"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="px-4 text-xs uppercase tracking-[0.2em] text-ivory/75">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => updateParam({ page: pagination.page + 1 })}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/30 text-champagne disabled:opacity-35"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </section>
    </PageTransition>
  );
}
