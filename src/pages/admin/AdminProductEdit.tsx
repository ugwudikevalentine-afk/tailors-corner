import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save, Plus, Trash2, Upload, Loader2, AlertCircle } from 'lucide-react';
import Spinner from '../../components/Spinner';
import { adminGet, adminPost, adminPut, adminUpload, getCategories } from '../../lib/api';
import type { Category, Product, ProductColor } from '../../lib/api';
import { classNames } from '../../lib/format';

export default function AdminProductEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = !id || id === 'new';

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Form State
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [categoryId, setCategoryId] = useState<number | string>('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState<string>('');
  const [compareAtPrice, setCompareAtPrice] = useState<string>('');
  const [isCustom, setIsCustom] = useState(true);
  const [isPublished, setIsPublished] = useState(true);
  const [featured, setFeatured] = useState(false);
  const [stock, setStock] = useState<string>('50');

  // Colours with 1 Image per Colour (Part 13.2)
  const [colors, setColors] = useState<Array<{ id?: number; color_name: string; hex: string; image_url: string; stock: number }>>([
    { color_name: 'Navy Blue', hex: '#1B2A4A', image_url: '', stock: 20 },
  ]);

  useEffect(() => {
    getCategories()
      .then((res) => {
        setCategories(res);
        if (isNew && res[0]) setCategoryId(res[0].id);
      })
      .catch(() => {});

    if (!isNew) {
      adminGet<Product>(`/admin/products/${id}`)
        .then((p) => {
          setName(p.name);
          setSlug(p.slug);
          setCategoryId(p.category_id || '');
          setDescription(p.description || '');
          setPrice(String(p.price));
          setCompareAtPrice(p.compare_at_price ? String(p.compare_at_price) : '');
          setIsCustom(p.is_custom);
          setIsPublished(p.is_published);
          setFeatured(p.featured);
          setStock(String(p.stock));
          if (p.colors && p.colors.length > 0) {
            setColors(
              p.colors.map((c) => ({
                id: c.id,
                color_name: c.color_name,
                hex: c.hex || '#000000',
                image_url: c.image_url || '',
                stock: c.stock,
              }))
            );
          }
        })
        .catch((e) => setError(e.message || 'Could not load product details'))
        .finally(() => setLoading(false));
    }
  }, [id, isNew]);

  // Auto-generate slug from name
  const handleNameChange = (val: string) => {
    setName(val);
    if (isNew) {
      setSlug(
        val
          .toLowerCase()
          .replace(/[^\w\s-]/g, '')
          .replace(/\s+/g, '-')
      );
    }
  };

  const handleAddColor = () => {
    setColors([...colors, { color_name: '', hex: '#000000', image_url: '', stock: 20 }]);
  };

  const handleRemoveColor = (index: number) => {
    setColors(colors.filter((_, i) => i !== index));
  };

  const handleColorChange = (index: number, key: string, value: any) => {
    const updated = [...colors];
    (updated[index] as any)[key] = value;
    setColors(updated);
  };

  const handleImageUpload = async (index: number, file: File) => {
    try {
      const res = await adminUpload(file);
      handleColorChange(index, 'image_url', res.url);
    } catch (e: any) {
      alert(e.message || 'Image upload failed');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError('Garment name is required');
    if (!price || Number(price) <= 0) return setError('Valid price is required');
    if (!categoryId) return setError('Please select a category');

    setError('');
    setSaving(true);

    const payload = {
      name: name.trim(),
      slug: slug.trim(),
      category_id: Number(categoryId),
      description: description.trim(),
      price: Number(price),
      compare_at_price: compareAtPrice ? Number(compareAtPrice) : null,
      is_custom: isCustom,
      is_published: isPublished,
      featured,
      stock: Number(stock) || 0,
      colors,
    };

    try {
      if (isNew) {
        await adminPost('/admin/products', payload);
      } else {
        await adminPut(`/admin/products/${id}`, payload);
      }
      navigate('/admin/products');
    } catch (err: any) {
      setError(err.message || 'Could not save product');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner label="Loading garment data…" className="min-h-[50vh]" />;

  return (
    <div className="space-y-6">
      <Link
        to="/admin/products"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-brand-900 transition"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Products
      </Link>

      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-brand-900">
          {isNew ? 'Add New Garment' : `Edit: ${name}`}
        </h1>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-rose-50 p-4 text-xs font-semibold text-rose-700 border border-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="grid gap-6 lg:grid-cols-3">
        {/* Main Details */}
        <div className="lg:col-span-2 space-y-6">
          <section className="rounded-2xl border border-border-subtle bg-white p-6 shadow-2xs space-y-4">
            <h2 className="font-display text-base font-bold text-brand-900">Garment Information</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-brand-900">Garment Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="e.g. Classic Tall Corporate Trouser"
                  className="w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs font-semibold focus:border-brand-600 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-brand-900">URL Slug *</label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="classic-tall-corporate-trouser"
                  className="w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs font-mono focus:border-brand-600 focus:outline-none"
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-brand-900">Category *</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs font-semibold focus:border-brand-600 focus:outline-none"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-brand-900">Base Stock Units</label>
                <input
                  type="number"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs font-semibold focus:border-brand-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-brand-900">Garment Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                placeholder="Details regarding cut, fabric, waistband structure, and tall proportions…"
                className="w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs focus:border-brand-600 focus:outline-none"
              />
            </div>
          </section>

          {/* SINGLE IMAGE PER COLOUR MANAGEMENT (Part 3.1 & 13.2) */}
          <section className="rounded-2xl border border-border-subtle bg-white p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-brand-100 pb-3">
              <div>
                <h2 className="font-display text-base font-bold text-brand-900">Colours &amp; Specific Photographs</h2>
                <p className="text-[11px] text-muted">1 image per colour per design.</p>
              </div>
              <button
                type="button"
                onClick={handleAddColor}
                className="inline-flex items-center gap-1 rounded-full bg-brand-100 px-3 py-1 text-xs font-bold text-brand-900 hover:bg-brand-200 transition"
              >
                <Plus className="h-3.5 w-3.5" /> Add Colour
              </button>
            </div>

            <div className="space-y-4">
              {colors.map((c, i) => (
                <div key={i} className="rounded-xl border border-border-subtle bg-surface p-4 flex flex-col sm:flex-row gap-4 items-center">
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={c.hex}
                      onChange={(e) => handleColorChange(i, 'hex', e.target.value)}
                      className="h-9 w-9 rounded-lg border border-border-subtle cursor-pointer bg-white p-0.5"
                    />
                    <div>
                      <label className="block text-[10px] font-bold text-muted uppercase">Colour Name</label>
                      <input
                        type="text"
                        value={c.color_name}
                        onChange={(e) => handleColorChange(i, 'color_name', e.target.value)}
                        placeholder="e.g. Charcoal Black"
                        className="rounded-lg border border-border-subtle bg-white px-2.5 py-1 text-xs font-semibold focus:border-brand-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex-1 w-full">
                    <label className="block text-[10px] font-bold text-muted uppercase">Specific Image URL</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={c.image_url}
                        onChange={(e) => handleColorChange(i, 'image_url', e.target.value)}
                        placeholder="/images/... or upload"
                        className="flex-1 rounded-lg border border-border-subtle bg-white px-2.5 py-1 text-xs font-mono focus:border-brand-600 focus:outline-none"
                      />
                      <label className="cursor-pointer rounded-lg bg-brand-900 px-3 py-1 text-xs font-bold text-white hover:bg-brand-950 flex items-center gap-1">
                        <Upload className="h-3 w-3" />
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files?.[0]) handleImageUpload(i, e.target.files[0]);
                          }}
                        />
                      </label>
                    </div>
                  </div>

                  {c.image_url && (
                    <img
                      src={c.image_url}
                      alt={c.color_name}
                      className="h-12 w-10 rounded-lg object-cover border border-border-subtle shrink-0"
                    />
                  )}

                  {colors.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveColor(i)}
                      className="text-muted hover:text-rose-600 p-1 shrink-0"
                      title="Remove colour"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Pricing, Sizing & Publication */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-border-subtle bg-white p-6 shadow-2xs space-y-4">
            <h2 className="font-display text-base font-bold text-brand-900">Pricing &amp; Discounts</h2>

            <div>
              <label className="mb-1 block text-xs font-semibold text-brand-900">Selling Price (NGN) *</label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="25000"
                className="w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs font-bold text-brand-900 focus:border-brand-600 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-brand-900">Original / Compare Price (NGN)</label>
              <input
                type="number"
                value={compareAtPrice}
                onChange={(e) => setCompareAtPrice(e.target.value)}
                placeholder="30000"
                className="w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs font-semibold text-muted focus:border-brand-600 focus:outline-none"
              />
            </div>

            <div className="border-t border-brand-100 pt-4 space-y-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isCustom}
                  onChange={(e) => setIsCustom(e.target.checked)}
                  className="h-4 w-4 text-brand-900 rounded focus:ring-brand-500"
                />
                <span className="text-xs font-bold text-brand-900">Enable Custom Sizing &amp; Tailoring</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="h-4 w-4 text-brand-900 rounded focus:ring-brand-500"
                />
                <span className="text-xs font-bold text-brand-900">Featured on Homepage</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="h-4 w-4 text-brand-900 rounded focus:ring-brand-500"
                />
                <span className="text-xs font-bold text-brand-900">Visible on Storefront</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-brand-900 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-md hover:bg-brand-950 disabled:opacity-75 transition"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4 text-gold-400" />}
              Save Garment
            </button>
          </section>
        </div>
      </form>
    </div>
  );
}
