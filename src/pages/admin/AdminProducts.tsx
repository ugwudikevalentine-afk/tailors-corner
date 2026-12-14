import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Edit2, Trash2, Eye, EyeOff, Package } from 'lucide-react';
import Spinner from '../../components/Spinner';
import { adminGet, adminDelete, adminPut } from '../../lib/api';
import type { Product } from '../../lib/api';
import { ngn, classNames } from '../../lib/format';

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const fetchProducts = () => {
    setLoading(true);
    adminGet<Product[]>('/admin/products')
      .then((res) => setProducts(Array.isArray(res) ? res : []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;
    setDeletingId(id);
    try {
      await adminDelete(`/admin/products/${id}`);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (e: any) {
      alert(e.message || 'Could not delete product');
    } finally {
      setDeletingId(null);
    }
  };

  const togglePublished = async (p: Product) => {
    try {
      await adminPut(`/admin/products/${p.id}`, { is_published: !p.is_published });
      setProducts((prev) =>
        prev.map((item) => (item.id === p.id ? { ...item, is_published: !item.is_published } : item))
      );
    } catch (e: any) {
      alert(e.message || 'Could not update publication state');
    }
  };

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.category?.name || '').toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <Spinner label="Loading product catalogue…" className="min-h-[50vh]" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-brand-900">Product Catalogue</h1>
          <p className="text-xs text-muted">Manage corporate pants, jorts, joggers, and tailored shorts.</p>
        </div>
        <Link
          to="/admin/products/new"
          className="inline-flex items-center gap-1.5 rounded-full bg-brand-900 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-xs hover:bg-brand-950 transition"
        >
          <Plus className="h-4 w-4 text-gold-400" /> Add New Garment
        </Link>
      </div>

      {/* Search Bar */}
      <div className="relative rounded-2xl border border-border-subtle bg-white p-3 shadow-2xs">
        <Search className="pointer-events-none absolute left-6 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search garments by name or category…"
          className="w-full rounded-xl border border-border-subtle bg-surface py-2 pl-10 pr-4 text-xs font-medium focus:border-brand-600 focus:outline-none"
        />
      </div>

      {/* Products Table */}
      <div className="rounded-2xl border border-border-subtle bg-white p-6 shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-brand-100 bg-brand-50/70 text-muted font-bold uppercase tracking-wider">
                <th className="py-3 px-3">Garment</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3">Type</th>
                <th className="py-3 px-3">Colours</th>
                <th className="py-3 px-3">Price</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-100">
              {filtered.length > 0 ? (
                filtered.map((p) => {
                  const img = p.colors?.[0]?.image_url || p.images?.[0]?.url || '/images/corporate-pants.jpg';
                  return (
                    <tr key={p.id} className="hover:bg-brand-50/50 transition">
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={img}
                            alt={p.name}
                            className="h-12 w-10 rounded-lg object-cover border border-border-subtle shrink-0"
                          />
                          <div>
                            <p className="font-bold text-brand-900 text-sm leading-tight">{p.name}</p>
                            <span className="font-mono text-[10.5px] text-muted">/{p.slug}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 font-semibold text-brand-900">
                        {p.category?.name || 'Uncategorized'}
                      </td>
                      <td className="py-3 px-3">
                        {p.is_custom ? (
                          <span className="rounded-sm bg-brand-100 px-2 py-0.5 text-[10.5px] font-bold text-brand-900">
                            Custom-Made
                          </span>
                        ) : (
                          <span className="rounded-sm bg-surface px-2 py-0.5 text-[10.5px] font-bold text-muted border border-border-subtle">
                            Ready-to-Wear
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1">
                          {p.colors && p.colors.length > 0 ? (
                            p.colors.map((c) => (
                              <span
                                key={c.id}
                                title={c.color_name}
                                className="h-3.5 w-3.5 rounded-full border border-border-subtle"
                                style={{ backgroundColor: c.hex || '#ddd' }}
                              />
                            ))
                          ) : (
                            <span className="text-muted text-[11px]">—</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-3 font-bold text-brand-900">{ngn(p.price)}</td>
                      <td className="py-3 px-3">
                        <button
                          onClick={() => togglePublished(p)}
                          className={classNames(
                            'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-bold transition',
                            p.is_published
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-stone-200 text-stone-700'
                          )}
                        >
                          {p.is_published ? (
                            <>
                              <Eye className="h-3 w-3" /> Live
                            </>
                          ) : (
                            <>
                              <EyeOff className="h-3 w-3" /> Hidden
                            </>
                          )}
                        </button>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/admin/products/${p.id}`}
                            className="rounded-lg border border-border-subtle p-1.5 text-muted hover:border-brand-600 hover:text-brand-900 transition"
                            title="Edit Garment"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </Link>
                          <button
                            onClick={() => handleDelete(p.id, p.name)}
                            disabled={deletingId === p.id}
                            className="rounded-lg border border-border-subtle p-1.5 text-muted hover:border-rose-400 hover:text-rose-600 transition"
                            title="Delete Garment"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-xs text-muted">
                    No products found. Click "Add New Garment" to create your first design.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
