import { useEffect, useState } from 'react';
import { Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api.js';
import ImageUploader from '../components/ImageUploader.jsx';

const EMPTY_SPECS = {
  businessType: '',
  cultivationType: '',
  color: '',
  form: '',
  application: '',
  style: '',
  packagingType: '',
  countryOfOrigin: '',
};

const EMPTY_PRODUCT = {
  name: '',
  shortDescription: '',
  fullDescription: '',
  category: '',
  moq: '',
  featured: false,
  published: true,
  mainImage: { url: '' },
  gallery: [],
  specifications: EMPTY_SPECS,
  seoTitle: '',
  seoDescription: '',
};

export default function ProductsSection() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get('/admin/products', { params: { limit: 50, ...(search ? { search } : {}) } }),
        api.get('/admin/categories'),
      ]);
      setProducts(prodRes.data?.data || []);
      setCategories(catRes.data?.data || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [search]);

  const openCreate = () => {
    setEditing('new');
    setForm({
      ...EMPTY_PRODUCT,
      category: categories[0]?._id || '',
      specifications: { ...EMPTY_SPECS },
    });
    setError('');
    setMessage('');
  };

  const openEdit = (p) => {
    setEditing(p._id);
    setForm({
      name: p.name || '',
      shortDescription: p.shortDescription || '',
      fullDescription: p.fullDescription || '',
      category: p.category?._id || p.category || '',
      moq: p.moq || '',
      featured: Boolean(p.featured),
      published: Boolean(p.published),
      mainImage: p.mainImage || { url: '' },
      gallery: Array.isArray(p.gallery) ? p.gallery : [],
      specifications: { ...EMPTY_SPECS, ...(p.specifications || {}) },
      seoTitle: p.seoTitle || '',
      seoDescription: p.seoDescription || '',
    });
    setError('');
    setMessage('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editing === 'new') {
        await api.post('/admin/products', form);
        setMessage('Product created.');
      } else {
        await api.put(`/admin/products/${editing}`, form);
        setMessage('Product updated.');
      }
      setEditing(null);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await api.delete(`/admin/products/${id}`);
      setMessage('Product deleted.');
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const setSpec = (key, value) => {
    setForm((p) => ({
      ...p,
      specifications: { ...p.specifications, [key]: value },
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="label-gold">Catalogue</span>
          <h1 className="mt-1 font-serif text-4xl text-ivory">Products</h1>
        </div>
        <button type="button" onClick={openCreate} className="btn-gold">
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      {message && (
        <div className="rounded-xl border border-gold/40 bg-emerald-deep/80 px-4 py-3 text-sm text-champagne">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-400/40 bg-red-950/50 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      )}

      {editing && (
        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-2xl border border-gold/30 bg-emerald-deep/85 p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl text-ivory">
              {editing === 'new' ? 'New Product' : 'Edit Product'}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-full p-1.5 text-ivory/60 hover:bg-gold/10"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <input
              type="text"
              required
              placeholder="Product Name *"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="input-botanical"
            />
            <select
              required
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              className="input-botanical"
            >
              <option value="" className="bg-midnight">Select Category *</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id} className="bg-midnight">
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <input
            type="text"
            placeholder="Short description"
            value={form.shortDescription}
            onChange={(e) => setForm((p) => ({ ...p, shortDescription: e.target.value }))}
            className="input-botanical"
          />

          <textarea
            rows="4"
            placeholder="Full botanical description..."
            value={form.fullDescription}
            onChange={(e) => setForm((p) => ({ ...p, fullDescription: e.target.value }))}
            className="input-botanical resize-none"
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <input
              type="text"
              placeholder="MOQ (e.g. 25 Kg)"
              value={form.moq}
              onChange={(e) => setForm((p) => ({ ...p, moq: e.target.value }))}
              className="input-botanical"
            />
            <label className="flex items-center gap-2 rounded-xl border border-gold/20 bg-midnight/50 px-4 py-3 text-sm text-ivory/80">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm((p) => ({ ...p, published: e.target.checked }))}
                className="accent-[#C6A15B]"
              />
              Published
            </label>
            <label className="flex items-center gap-2 rounded-xl border border-gold/20 bg-midnight/50 px-4 py-3 text-sm text-ivory/80">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                className="accent-[#C6A15B]"
              />
              Featured
            </label>
          </div>

          <ImageUploader
            folder="products"
            label="Main Product Image"
            value={form.mainImage}
            onUploaded={(asset) => setForm((p) => ({ ...p, mainImage: asset }))}
            onClear={() => setForm((p) => ({ ...p, mainImage: { url: '' } }))}
          />
          <input
            type="text"
            placeholder="Or paste main image URL"
            value={form.mainImage?.url || ''}
            onChange={(e) => setForm((p) => ({ ...p, mainImage: { ...p.mainImage, url: e.target.value } }))}
            className="input-botanical text-xs"
          />

          <div>
            <span className="label-gold mb-3 block text-[10px]">
              Specifications (blank fields stay hidden on the public page)
            </span>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {Object.keys(EMPTY_SPECS).map((key) => (
                <input
                  key={key}
                  type="text"
                  placeholder={key.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase())}
                  value={form.specifications[key]}
                  onChange={(e) => setSpec(key, e.target.value)}
                  className="input-botanical text-xs"
                />
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saving} className="btn-gold">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save Product'}
            </button>
            <button type="button" onClick={() => setEditing(null)} className="btn-outline-gold">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="max-w-sm">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products..."
          className="input-botanical"
        />
      </div>

      {loading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-gold" />
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-gold/20 bg-emerald-deep/55">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gold/20 text-[11px] uppercase tracking-[0.16em] text-gold">
              <tr>
                <th className="px-5 py-3.5">Product</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">MOQ</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold/10">
              {products.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-5 py-10 text-center text-ivory/50">
                    No products added yet.
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={p._id} className="hover:bg-midnight/35">
                    <td className="px-5 py-3.5 font-medium text-ivory">{p.name}</td>
                    <td className="px-5 py-3.5 text-ivory/70">{p.category?.name || '—'}</td>
                    <td className="px-5 py-3.5 text-ivory/70">{p.moq || '—'}</td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] uppercase tracking-wider ${
                          p.published
                            ? 'border border-gold/40 bg-gold/15 text-champagne'
                            : 'border border-ivory/20 text-ivory/50'
                        }`}
                      >
                        {p.published ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="rounded-full border border-gold/30 p-2 text-champagne hover:bg-gold/10"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p._id)}
                          className="rounded-full border border-red-400/30 p-2 text-red-300 hover:bg-red-950/50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
