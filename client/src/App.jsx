import { Suspense, lazy, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import Navbar from './components/layout/Navbar.jsx';
import Footer from './components/layout/Footer.jsx';
import GetBestPriceModal from './components/enquiry/GetBestPriceModal.jsx';
import RequestCallModal from './components/enquiry/RequestCallModal.jsx';
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import Products from './pages/Products.jsx';
import ProductDetails from './pages/ProductDetails.jsx';
import Contact from './pages/Contact.jsx';

// Code-split admin pages so public visitors never download dashboard code
const AdminLogin = lazy(() => import('./pages/AdminLogin.jsx'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard.jsx'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export default function App() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  const [enquiryModal, setEnquiryModal] = useState({ open: false, product: null });
  const [callbackModal, setCallbackModal] = useState({ open: false, product: null });

  const openEnquiry = (product = null) => setEnquiryModal({ open: true, product });
  const closeEnquiry = () => setEnquiryModal((prev) => ({ ...prev, open: false }));

  const openCallback = (product = null) => setCallbackModal({ open: true, product });
  const closeCallback = () => setCallbackModal((prev) => ({ ...prev, open: false }));

  return (
    <MotionConfig reducedMotion="user">
      <ScrollToTop />
      {!isAdminRoute && <Navbar onOpenEnquiry={openEnquiry} />}

      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Home onOpenEnquiry={openEnquiry} />} />
          <Route path="/about" element={<About />} />
          <Route path="/products" element={<Products onOpenEnquiry={openEnquiry} />} />
          <Route
            path="/products/:slug"
            element={
              <ProductDetails
                onOpenEnquiry={openEnquiry}
                onOpenCallback={openCallback}
              />
            }
          />
          <Route path="/contact" element={<Contact />} />
          <Route
            path="/admin/login"
            element={
              <Suspense
                fallback={
                  <div className="flex min-h-screen items-center justify-center bg-midnight">
                    <Loader2 className="h-8 w-8 animate-spin text-gold" />
                  </div>
                }
              >
                <AdminLogin />
              </Suspense>
            }
          />
          <Route
            path="/admin/*"
            element={
              <Suspense
                fallback={
                  <div className="flex min-h-screen items-center justify-center bg-midnight">
                    <Loader2 className="h-8 w-8 animate-spin text-gold" />
                  </div>
                }
              >
                <AdminDashboard />
              </Suspense>
            }
          />
          <Route path="*" element={<Home onOpenEnquiry={openEnquiry} />} />
        </Routes>
      </AnimatePresence>

      {!isAdminRoute && <Footer />}

      <GetBestPriceModal
        open={enquiryModal.open}
        product={enquiryModal.product}
        onClose={closeEnquiry}
      />
      <RequestCallModal
        open={callbackModal.open}
        product={callbackModal.product}
        onClose={closeCallback}
      />
    </MotionConfig>
  );
}
