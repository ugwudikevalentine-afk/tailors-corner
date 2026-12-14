import { useEffect, useState } from 'react';
import { Plus, Trash2, Save, Tag, Loader2 } from 'lucide-react';
import SEO from '../../components/SEO';
import Spinner from '../../components/Spinner';
import { adminGet, adminPost, adminPut, adminDelete } from '../../lib/api';
import type { Promotion } from '../../lib/api';
import { classNames } from '../../lib/format';

export default function AdminPromotions() {
  const [items, setItems] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState({ title: '', description: '', banner_text: '' });

  const load = () => { setLoading(true); adminGet<Promotion[]>('/admin/promotions').then((d) => setItems(d as Promotion[])).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);

  const add = async () => {
    if (!draft.title.trim()) return;
    setBusy(true);
    try { await adminPost('/admin/promotions', { ...draft, active: true }); setDraft({ title: '', description: '', banner_text: '' }); load(); }
    catch (e: any) { alert(e.message); } finally { setBusy(false); }
  };
  const save = async (p: Promotion) => { setBusy(true); try { await adminPut(`/admin/promotions/${p.id}`, { title: p.title, description: p.description, banner_text: p.banner_text, active: p.active }); load(); } catch (e: any) { alert(e.message); } finally { setBusy(false); } };
  const remove = async (p: Promotion) => { if (!confirm('Delete this promotion?')) return; try { await adminDelete(`/admin/promotions/${p.id}`); load(); } catch (e: any) { alert(e.message); } };

  if (loading) return <Spinner label="Loading promotions…" />;

  return (
    <>
      <SEO title="Promotions · Owner Admin" description="Manage promotions and banners." />
      <h1 className="font-display text-2xl font-semibold text-pine-800">Promotions</h1>
      <p className="mt-1 text-sm text-stone">Owner-managed banners and product offers. Set per-product sale prices from the product editor (Compare-at price). Coupon codes and gift cards are not supported.</p>

      <div className="mt-5 rounded-2xl border border-linen bg-white p-5">
        <div className="grid gap-3 sm:grid-cols-3">
          <div><label className="mb-1 block text-xs font-medium text-stone">Title</label><input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className="w-full rounded-lg border border-linen px-3 py-2.5 text-sm focus:border-pine-400 focus:outline-none" /></div>
          <div><label className="mb-1 block text-xs font-medium text-stone">Banner text (optional)</label><input value={draft.banner_text} onChange={(e) => setDraft({ ...draft, banner_text: e.target.value })} placeholder="Shows in site banner" className="w-full rounded-lg border border-linen px-3 py-2.5 text-sm focus:border-pine-400 focus:outline-none" /></div>
          <div><label className="mb-1 block text-xs font-medium text-stone">Description</label><input value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} className="w-full rounded-lg border border-linen px-3 py-2.5 text-sm focus:border-pine-400 focus:outline-none" /></div>
        </div>
        <button onClick={add} disabled={busy} className="mt-3 inline-flex items-center gap-2 rounded-full bg-pine-700 px-4 py-2.5 text-sm font-semibold text-cream hover:bg-pine-800 disabled:opacity-70">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Add promotion</button>
      </div>

      <div className="mt-5 space-y-3">
        {items.length === 0 ? (
          <p className="py-8 text-center text-sm text-stone"><Tag className="mx-auto mb-2 h-6 w-6 text-stone/40" /> No promotions yet.</p>
        ) : items.map((p) => (
          <div key={p.id} className="rounded-2xl border border-linen bg-white p-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <input value={p.title} onChange={(e) => setItems(items.map((x) => x.id === p.id ? { ...x, title: e.target.value } : x))} className="rounded-lg border border-linen px-3 py-2 text-sm focus:border-pine-400 focus:outline-none" />
              <input value={p.banner_text || ''} onChange={(e) => setItems(items.map((x) => x.id === p.id ? { ...x, banner_text: e.target.value } : x))} placeholder="Banner text" className="rounded-lg border border-linen px-3 py-2 text-sm focus:border-pine-400 focus:outline-none" />
              <input value={p.description || ''} onChange={(e) => setItems(items.map((x) => x.id === p.id ? { ...x, description: e.target.value } : x))} placeholder="Description" className="rounded-lg border border-linen px-3 py-2 text-sm focus:border-pine-400 focus:outline-none" />
            </div>
            <div className="mt-3 flex items-center gap-2">
              <label className="flex items-center gap-1.5 text-xs text-stone"><input type="checkbox" checked={p.active} onChange={(e) => setItems(items.map((x) => x.id === p.id ? { ...x, active: e.target.checked } : x))} className="h-4 w-4 rounded text-pine-700" /> Active</label>
              <button onClick={() => save(p)} disabled={busy} className={classNames('ml-auto rounded-lg bg-pine-100 p-2 text-pine-700 hover:bg-pine-200')}><Save className="h-4 w-4" /></button>
              <button onClick={() => remove(p)} className="rounded-lg p-2 text-stone hover:bg-rose-50 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
