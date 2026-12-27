import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Loader2, X } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api.js';
import CompanyPhone from '../common/CompanyPhone.jsx';

export default function RequestCallModal({ open, onClose, product = null }) {
  const [form, setForm] = useState({
    customerName: '',
    phoneNumber: '',
    productName: '',
    preferredCallbackTime: '',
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
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSubmitting(true);

    try {
      await api.post('/callbacks', {
        ...form,
        productId: product?._id || null,
      });
      setSubmitted(true);
      setForm({
        customerName: '',
        phoneNumber: '',
        productName: product?.name || '',
        preferredCallbackTime: '',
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
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-gold/30 bg-emerald-deep/95 p-7 shadow-emerald-card sm:p-9"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="absolute right-5 top-5 rounded-full p-2 text-ivory/60 transition-colors hover:bg-gold/10 hover:text-champagne"
            >
              <X className="h-5 w-5" />
            </button>

            <span className="label-gold">Direct Assistance</span>
            <h2 className="mt-2 font-serif text-3xl text-ivory">Request a Call</h2>
            <p className="mt-1 text-sm text-ivory/65">
              Leave your number and preferred time, and we will call you back.
            </p>
            <div className="mt-3 text-sm text-champagne">
              <CompanyPhone />
            </div>

            {submitted ? (
              <div className="mt-7 rounded-2xl border border-gold/30 bg-midnight/60 p-8 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-gold" />
                <h3 className="mt-4 font-serif text-2xl text-champagne">Callback Scheduled</h3>
                <p className="mt-2 text-sm text-ivory/75">
                  Your request has been saved. Our team will reach out during your preferred time window.
                </p>
                <button type="button" onClick={onClose} className="btn-gold mt-6">
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                {error && (
                  <div className="rounded-xl border border-red-400/40 bg-red-950/50 px-4 py-3 text-sm text-red-200">
                    {error}
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-xs uppercase tracking-wider text-champagne/80">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    name="customerName"
                    required
                    value={form.customerName}
                    onChange={handleChange}
                    placeholder="Your name"
                    className="input-botanical"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs uppercase tracking-wider text-champagne/80">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    name="phoneNumber"
                    required
                    value={form.phoneNumber}
                    onChange={handleChange}
                    placeholder="+91 ..."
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
                    placeholder="Optional product reference"
                    className="input-botanical"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs uppercase tracking-wider text-champagne/80">
                    Preferred Callback Time
                  </label>
                  <input
                    type="text"
                    name="preferredCallbackTime"
                    value={form.preferredCallbackTime}
                    onChange={handleChange}
                    placeholder="e.g. Tomorrow, 11:00 AM – 1:00 PM"
                    className="input-botanical"
                  />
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
                    placeholder="How can we assist you?"
                    className="input-botanical resize-none"
                  />
                </div>

                <button type="submit" disabled={submitting} className="btn-gold w-full py-3.5">
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Sending Request...
                    </>
                  ) : (
                    'Request Callback'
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
