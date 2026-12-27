import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import CompanyLogo from '../common/CompanyLogo.jsx';
import CompanyPhone from '../common/CompanyPhone.jsx';
import MagneticButton from '../common/MagneticButton.jsx';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Products', to: '/products' },
  { label: 'Our Collection', to: '/#collection' },
  { label: 'Contact Us', to: '/contact' },
];

export default function Navbar({ onOpenEnquiry }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavClick = (item) => {
    setMobileOpen(false);
    if (item.to === '/#collection') {
      if (window.location.pathname === '/') {
        const el = document.getElementById('collection');
        el?.scrollIntoView({ behavior: 'smooth' });
      } else {
        navigate('/');
        setTimeout(() => {
          document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
        }, 250);
      }
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : '/products');
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled ? 'glass-nav py-3' : 'bg-transparent py-5'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 lg:px-10">
          <Link to="/" className="focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60 rounded-lg">
            <CompanyLogo />
          </Link>

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) =>
              item.to === '/#collection' ? (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleNavClick(item)}
                  className="group relative py-1 text-xs font-medium uppercase tracking-[0.18em] text-ivory/80 transition-colors hover:text-champagne focus:outline-none focus-visible:text-champagne"
                >
                  {item.label}
                  <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-gold transition-transform duration-300 group-hover:scale-x-100" />
                </button>
              ) : (
                <NavLink
                  key={item.label}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `group relative py-1 text-xs font-medium uppercase tracking-[0.18em] transition-colors focus:outline-none focus-visible:text-champagne ${
                      isActive ? 'text-champagne' : 'text-ivory/80 hover:text-champagne'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {item.label}
                      <span
                        className={`absolute inset-x-0 -bottom-0.5 h-px bg-gold transition-transform duration-300 ${
                          isActive
                            ? 'origin-left scale-x-100'
                            : 'origin-left scale-x-0 group-hover:scale-x-100'
                        }`}
                      />
                    </>
                  )}
                </NavLink>
              )
            )}
          </nav>

          <div className="hidden items-center gap-4 lg:flex">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/25 text-ivory/85 transition-all hover:border-gold hover:bg-gold/10 hover:text-champagne focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
            >
              <Search className="h-4 w-4" />
            </button>

            <MagneticButton strength={0.18}>
              <button
                type="button"
                onClick={() => onOpenEnquiry?.(null)}
                className="btn-gold px-6 py-2.5"
              >
                Enquire Now
              </button>
            </MagneticButton>
          </div>

          <div className="flex items-center gap-3 lg:hidden">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/25 text-ivory/85"
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              className="relative flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-full border border-gold/30 text-champagne"
            >
              <motion.span
                animate={mobileOpen ? { rotate: 45, y: 4 } : { rotate: 0, y: 0 }}
                className="block h-px w-5 bg-current"
              />
              <motion.span
                animate={mobileOpen ? { opacity: 0 } : { opacity: 1 }}
                className="block h-px w-5 bg-current"
              />
              <motion.span
                animate={mobileOpen ? { rotate: -45, y: -4 } : { rotate: 0, y: 0 }}
                className="block h-px w-5 bg-current"
              />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-midnight/95 backdrop-blur-lg lg:hidden"
          >
            <motion.nav
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 16, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="flex h-full flex-col justify-between px-8 pb-12 pt-28"
              aria-label="Mobile Navigation"
            >
              <div className="flex flex-col gap-6">
                {NAV_ITEMS.map((item, idx) => (
                  <motion.div
                    key={item.label}
                    initial={{ x: -16, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.05 * idx }}
                  >
                    {item.to === '/#collection' ? (
                      <button
                        type="button"
                        onClick={() => handleNavClick(item)}
                        className="font-serif text-3xl text-ivory transition-colors hover:text-gold"
                      >
                        {item.label}
                      </button>
                    ) : (
                      <Link
                        to={item.to}
                        onClick={() => setMobileOpen(false)}
                        className="font-serif text-3xl text-ivory transition-colors hover:text-gold"
                      >
                        {item.label}
                      </Link>
                    )}
                  </motion.div>
                ))}
              </div>

              <div className="space-y-4 border-t border-gold/20 pt-6">
                <CompanyPhone className="text-sm text-champagne" />
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenEnquiry?.(null);
                  }}
                  className="btn-gold w-full"
                >
                  Enquire Now
                </button>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search Modal */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSearchOpen(false)}
            className="fixed inset-0 z-50 flex items-start justify-center bg-midnight/85 px-6 pt-28 backdrop-blur-md"
          >
            <motion.form
              initial={{ y: -20, opacity: 0, scale: 0.98 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: -12, opacity: 0, scale: 0.98 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSearchSubmit}
              className="w-full max-w-2xl rounded-2xl border border-gold/30 bg-emerald-deep/95 p-6 shadow-emerald-card"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="label-gold">Search Catalogue</span>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="rounded-full p-1.5 text-ivory/60 hover:bg-gold/10 hover:text-champagne"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex gap-3">
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search herbs, roots, seeds, flowers, powders..."
                  className="input-botanical"
                />
                <button type="submit" className="btn-gold shrink-0 px-6">
                  Search
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
