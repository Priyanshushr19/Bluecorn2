import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, PhoneCall } from 'lucide-react';
import PageTransition from '../components/common/PageTransition.jsx';
import SeoHead from '../components/common/SeoHead.jsx';
import ProductCard from '../components/products/ProductCard.jsx';
import api from '../services/api.js';
import { optimizeImageUrl } from '../utils/imageUrl.js';
import { useCompanySettings } from '../context/CompanySettingsContext.jsx';

const SPEC_LABELS = [
  ['businessType', 'Business Type'],
  ['cultivationType', 'Cultivation Type'],
  ['color', 'Color'],
  ['form', 'Form'],
  ['application', 'Application'],
  ['style', 'Style'],
  ['packagingType', 'Packaging Type'],
  ['countryOfOrigin', 'Country of Origin'],
];

export default function ProductDetails({ onOpenEnquiry, onOpenCallback }) {
  const { slug } = useParams();
  const { settings } = useCompanySettings();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [selectedImage, setSelectedImage] = useState('');
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setNotFound(false);

    api
      .get(`/products/${slug}`)
      .then((res) => {
        if (!mounted) return;
        const item = res.data?.data;
        setProduct(item);
        setRelated(res.data?.related || []);
        setSelectedImage(item?.mainImage?.url || '/images/cat-natural-herbs.jpg');
      })
      .catch(() => {
        if (!mounted) return;
        setNotFound(true);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center pt-24">
        <Loader2 className="h-8 w-8 animate-spin text-gold" />
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <PageTransition>
        <section className="flex min-h-[75vh] flex-col items-center justify-center px-6 pt-28 text-center">
          <span className="label-gold">Not Found</span>
          <h1 className="mt-3 font-serif text-4xl text-ivory">Product Not Available</h1>
          <p className="mt-2 max-w-md text-sm text-ivory/65">
            This botanical listing may have been unpublished or moved.
          </p>
          <Link to="/products" className="btn-gold mt-7">
            Back to Catalogue
          </Link>
        </section>
      </PageTransition>
    );
  }

  const galleryImages = [
    ...(product.mainImage?.url ? [product.mainImage] : []),
    ...(Array.isArray(product.gallery) ? product.gallery.filter((g) => g?.url) : []),
  ];

  const availableSpecs = SPEC_LABELS.filter(([key]) => Boolean(product.specifications?.[key]));

  return (
    <PageTransition>
      <SeoHead
        title={product.seoTitle || `${product.name} | ${settings.brandName || 'BLUECORN'}`}
        description={product.seoDescription || product.shortDescription}
        canonicalPath={`/products/${product.slug}`}
      />

      <section className="relative pt-32 pb-24 lg:pt-40">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <Link
            to="/products"
            className="mb-8 inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-gold transition-colors hover:text-champagne"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Products
          </Link>

          <div className="grid gap-12 lg:grid-cols-12">
            {/* Image Gallery */}
            <div className="space-y-4 lg:col-span-6">
              <div className="overflow-hidden rounded-3xl border border-gold/30 bg-emerald-deep shadow-emerald-card">
                <img
                  src={optimizeImageUrl(selectedImage, 1100)}
                  alt={product.name}
                  className="aspect-square w-full object-cover"
                />
              </div>

              {galleryImages.length > 1 && (
                <div className="grid grid-cols-4 gap-3">
                  {galleryImages.map((img, i) => (
                    <button
                      key={`${img.url}-${i}`}
                      type="button"
                      onClick={() => setSelectedImage(img.url)}
                      className={`overflow-hidden rounded-xl border transition-all ${
                        selectedImage === img.url
                          ? 'border-gold shadow-gold-glow'
                          : 'border-gold/20 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={optimizeImageUrl(img.url, 300)}
                        alt={`${product.name} view ${i + 1}`}
                        className="aspect-square w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Details */}
            <div className="lg:col-span-6">
              {product.category?.name && (
                <span className="label-gold">{product.category.name}</span>
              )}
              <h1 className="mt-3 font-serif text-4xl font-medium text-ivory sm:text-5xl">
                {product.name}
              </h1>

              {product.shortDescription && (
                <p className="mt-4 text-base leading-relaxed text-ivory/80">
                  {product.shortDescription}
                </p>
              )}

              {product.moq && (
                <div className="mt-6 inline-flex items-center gap-3 rounded-full border border-gold/35 bg-emerald-deep/75 px-5 py-2 text-xs uppercase tracking-[0.18em] text-champagne">
                  <span>MOQ:</span>
                  <strong className="font-semibold text-ivory">{product.moq}</strong>
                </div>
              )}

              <div className="mt-8 flex flex-wrap gap-4">
                <button
                  type="button"
                  onClick={() => onOpenEnquiry?.(product)}
                  className="btn-gold"
                >
                  Get Best Price
                </button>
                <button
                  type="button"
                  onClick={() => onOpenCallback?.(product)}
                  className="btn-outline-gold"
                >
                  <PhoneCall className="h-4 w-4" />
                  Request a Call
                </button>
              </div>

              {product.fullDescription && (
                <div className="mt-10 border-t border-gold/20 pt-8">
                  <h2 className="label-gold mb-3">Overview</h2>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-ivory/75">
                    {product.fullDescription}
                  </p>
                </div>
              )}

              {availableSpecs.length > 0 && (
                <div className="mt-10 border-t border-gold/20 pt-8">
                  <h2 className="label-gold mb-4">Product Specifications</h2>
                  <dl className="divide-y divide-gold/15 rounded-2xl border border-gold/20 bg-emerald-deep/55">
                    {availableSpecs.map(([key, label]) => (
                      <div
                        key={key}
                        className="grid grid-cols-2 gap-4 px-5 py-3.5 text-sm"
                      >
                        <dt className="text-ivory/60">{label}</dt>
                        <dd className="text-right font-medium text-champagne">
                          {product.specifications[key]}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </div>
          </div>

          {/* Related Products */}
          {related.length > 0 && (
            <div className="mt-24 border-t border-gold/20 pt-16">
              <div className="mb-10">
                <span className="label-gold">Discover More</span>
                <h2 className="mt-2 font-serif text-4xl text-ivory">
                  Related <span className="italic text-champagne">Botanicals</span>
                </h2>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {related.map((item, idx) => (
                  <ProductCard
                    key={item._id}
                    product={item}
                    index={idx}
                    onGetBestPrice={onOpenEnquiry}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </PageTransition>
  );
}
