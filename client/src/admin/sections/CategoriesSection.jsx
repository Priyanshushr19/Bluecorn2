import { useEffect, useState } from 'react';
import { Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api.js';
import ImageUploader from '../components/ImageUploader.jsx';

const EMPTY_CATEGORY = {
  name: '',
  slug: '',
  description: '',
  displayOrder: 0,
  published: true,
  image: { url: '' },
};

export default function CategoriesSection() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_CATEGORY);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/categories');
      setCategories(res.data?.data || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing('new');
    setForm(EMPTY_CATEGORY);
    setError('');
    setMessage('');
  };

  const openEdit = (cat) => {
    setEditing(cat._id);
    setForm({
      name: cat.name || '',
      slug: cat.slug || '',
      description: cat.description || '',
      displayOrder: cat.displayOrder || 0,
      published: Boolean(cat.published),
      image: cat.image || { url: '' },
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
        await api.post('/admin/categories', form);
        setMessage('Category created.');
      } else {
        await api.put(`/admin/categories/${editing}`, form);
        setMessage('Category updated.');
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
    if (!window.confirm('Delete this category?')) return;
    setError('');
    try {
      await api.delete(`/admin/categories/${id}`);
      setMessage('Category deleted.');
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="label-gold">Taxonomy</span>
          <h1 className="mt-1 font-serif text-4xl text-ivory">Categories</h1>
        </div>
        <button type="button" onClick={openCreate} className="btn-gold">
          <Plus className="h-4 w-4" />
          Add Category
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
          className="space-y-4 rounded-2xl border border-gold/30 bg-emerald-deep/80 p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl text-ivory">
              {editing === 'new' ? 'New Category' : 'Edit Category'}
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
              placeholder="Category Name"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="input-botanical"
            />
            <input
              type="number"
              placeholder="Display Order"
              value={form.displayOrder}
              onChange={(e) => setForm((p) => ({ ...p, displayOrder: Number(e.target.value) }))}
              className="input-botanical"
            />
          </div>

          <textarea
            rows="2"
            placeholder="Short description..."
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            className="input-botanical resize-none"
          />

          <ImageUploader
            folder="categories"
            label="Category Image (WebP compressed → Cloudinary)"
            value={form.image}
            onUploaded={(asset) => setForm((p) => ({ ...p, image: asset }))}
            onClear={() => setForm((p) => ({ ...p, image: { url: '' } }))}
          />

          <input
            type="text"
            placeholder="Or paste direct image URL (optional)"
            value={form.image?.url || ''}
            onChange={(e) => setForm((p) => ({ ...p, image: { ...p.image, url: e.target.value } }))}
            className="input-botanical text-xs"
          />

          <label className="inline-flex items-center gap-2 text-sm text-ivory/80">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) => setForm((p) => ({ ...p, published: e.target.checked }))}
              className="accent-[#C6A15B]"
            />
            Published
          </label>

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saving} className="btn-gold">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save Category'}
            </button>
            <button type="button" onClick={() => setEditing(null)} className="btn-outline-gold">
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-gold" />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat._id}
              className="flex flex-col overflow-hidden rounded-2xl border border-gold/20 bg-emerald-deep/60"
            >
              <img
                src={cat.image?.url || '/images/cat-natural-herbs.jpg'}
                alt={cat.name}
                className="aspect-[16/9] w-full object-cover"
              />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-2xl text-champagne">{cat.name}</h3>
                    <span className="text-[11px] text-ivory/50">
                      {cat.productCount || 0} product(s) · {cat.published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                </div>
                {cat.description && (
                  <p className="mt-2 line-clamp-2 text-xs text-ivory/65">{cat.description}</p>
                )}
                <div className="mt-auto flex gap-2 pt-4">
                  <button
                    type="button"
                    onClick={() => openEdit(cat)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-gold/35 py-2 text-xs text-champagne hover:bg-gold/10"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(cat._id)}
                    className="inline-flex items-center justify-center rounded-full border border-red-400/30 px-3 py-2 text-xs text-red-300 hover:bg-red-950/50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
