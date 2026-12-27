import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Loader2, X } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api.js';

const UNITS = ['Kg', 'Grams', 'Ton', 'Quintal', 'Packs', 'Units', 'Litre', 'Other'];

export default function GetBestPriceModal({ open, onClose, product = null }) {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    productName: '',
    quantity: '',
    unit: 'Kg',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (open) {
      setError('');
      setSubmitted(false);
      setForm((prev) => ({
        ...prev,
        productName: product?.name || prev.productName || '',
      }));
    }
  }, [open, product]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSubmitting(true);

    try {
      await api.post('/enquiries', {
        ...form,
        productId: product?._id || null,
        quantity: Number(form.quantity),
      });
      setSubmitted(true);
      setForm({
        fullName: '',
        email: '',
        phone: '',
        productName: product?.name || '',
        quantity: '',
        unit: 'Kg',
        message: '',
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-midnight/85 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-gold/30 bg-emerald-deep/95 p-7 shadow-emerald-card sm:p-9"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="absolute right-5 top-5 rounded-full p-2 text-ivory/60 transition-colors hover:bg-gold/10 hover:text-champagne"
            >
              <X className="h-5 w-5" />
            </button>

            <span className="label-gold">Price Enquiry</span>
            <h2 className="mt-2 font-serif text-3xl text-ivory">Get Best Price</h2>
            <p className="mt-1 text-sm text-ivory/65">
              Share your requirement and our team will respond with tailored availability and pricing.
            </p>

            {submitted ? (
              <div className="mt-8 rounded-2xl border border-gold/30 bg-midnight/60 p-8 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-gold" />
                <h3 className="mt-4 font-serif text-2xl text-champagne">Enquiry Received</h3>
                <p className="mt-2 text-sm text-ivory/75">
                  Thank you for connecting with BLUECORN. We have recorded your enquiry and will get back to you shortly.
                </p>
                <button type="button" onClick={onClose} className="btn-gold mt-6">
                  Close Window
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                {error && (
                  <div className="rounded-xl border border-red-400/40 bg-red-950/50 px-4 py-3 text-sm text-red-200">
                    {error}
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs uppercase tracking-wider text-champagne/80">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="fullName"
                      required
                      value={form.fullName}
                      onChange={handleChange}
                      placeholder="Your full name"
                      className="input-botanical"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs uppercase tracking-wider text-champagne/80">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      required
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="+91 ..."
                      className="input-botanical"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs uppercase tracking-wider text-champagne/80">
                    Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="input-botanical"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs uppercase tracking-wider text-champagne/80">
                    Product Name
                  </label>
                  <input
                    type="text"
                    name="productName"
                    value={form.productName}
                    onChange={handleChange}
                    placeholder="Which botanical product are you enquiring about?"
                    className="input-botanical"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs uppercase tracking-wider text-champagne/80">
                      Required Quantity *
                    </label>
                    <input
                      type="number"
                      name="quantity"
                      min="1"
                      step="any"
                      required
                      value={form.quantity}
                      onChange={handleChange}
                      placeholder="e.g. 50"
                      className="input-botanical"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs uppercase tracking-wider text-champagne/80">
                      Quantity Unit
                    </label>
                    <select
                      name="unit"
                      value={form.unit}
                      onChange={handleChange}
                      className="input-botanical"
                    >
                      {UNITS.map((u) => (
                        <option key={u} value={u} className="bg-midnight text-ivory">
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs uppercase tracking-wider text-champagne/80">
                    Message
                  </label>
                  <textarea
                    name="message"
                    rows="3"
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Preferred packaging, delivery destination, or notes..."
                    className="input-botanical resize-none"
                  />
                </div>

                <button type="submit" disabled={submitting} className="btn-gold w-full py-3.5">
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting Enquiry...
                    </>
                  ) : (
                    'Submit Price Enquiry'
                  )}
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
