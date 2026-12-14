import { useEffect, useState } from 'react';
import { Truck, Plus, Trash2, Save, Loader2, AlertCircle } from 'lucide-react';
import Spinner from '../../components/Spinner';
import { adminGet, adminPost, adminPut, adminDelete } from '../../lib/api';
import type { DeliveryZone } from '../../lib/api';
import { ngn } from '../../lib/format';

export default function AdminDelivery() {
  const [zones, setZones] = useState<DeliveryZone[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  // New Zone State
  const [newZoneName, setNewZoneName] = useState('');
  const [newZoneFee, setNewZoneFee] = useState('');
  const [newZoneDesc, setNewZoneDesc] = useState('');

  const fetchZones = () => {
    setLoading(true);
    adminGet<DeliveryZone[]>('/admin/delivery-zones')
      .then((res) => setZones(Array.isArray(res) ? res : []))
      .catch(() => setZones([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchZones();
  }, []);

  const handleAddZone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newZoneName.trim() || !newZoneFee) {
      setError('Please provide a zone name and delivery fee.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const created = await adminPost<DeliveryZone>('/admin/delivery-zones', {
        name: newZoneName.trim(),
        fee: Number(newZoneFee),
        description: newZoneDesc.trim() || null,
        active: true,
      });
      setZones([...zones, created]);
      setNewZoneName('');
      setNewZoneFee('');
      setNewZoneDesc('');
      setMsg('Delivery zone created successfully');
      setTimeout(() => setMsg(''), 3500);
    } catch (err: any) {
      setError(err.message || 'Could not create zone');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleZone = async (z: DeliveryZone) => {
    try {
      await adminPut(`/admin/delivery-zones/${z.id}`, { active: !z.active });
      setZones(zones.map((item) => (item.id === z.id ? { ...item, active: !item.active } : item)));
    } catch (err: any) {
      alert(err.message || 'Could not update zone');
    }
  };

  const handleDeleteZone = async (id: number) => {
    if (!confirm('Are you sure you want to delete this delivery zone?')) return;
    try {
      await adminDelete(`/admin/delivery-zones/${id}`);
      setZones(zones.filter((z) => z.id !== id));
    } catch (err: any) {
      alert(err.message || 'Could not delete zone');
    }
  };

  if (loading) return <Spinner label="Loading delivery zones…" className="min-h-[50vh]" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-brand-900">Delivery Zones &amp; Rates</h1>
        <p className="text-xs text-muted">
          Manage shipping fees across Ogun State and Nigeria. Strictly home delivery — no free shipping.
        </p>
      </div>

      {msg && (
        <div className="rounded-xl bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-800 border border-emerald-200">
          {msg}
        </div>
      )}
      {error && (
        <div className="rounded-xl bg-rose-50 p-3.5 text-xs font-semibold text-rose-800 border border-rose-200">
          {error}
        </div>
      )}

      {/* Existing Delivery Zones */}
      <div className="rounded-2xl border border-border-subtle bg-white p-6 shadow-2xs">
        <h2 className="font-display text-base font-bold text-brand-900 mb-4">Active Delivery Rates</h2>

        <div className="space-y-3">
          {zones.length > 0 ? (
            zones.map((z) => (
              <div
                key={z.id}
                className="flex items-center justify-between rounded-xl border border-border-subtle bg-surface p-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-brand-900 text-sm">{z.name}</span>
                    <span className="font-bold text-gold-600 text-xs">({ngn(z.fee)})</span>
                  </div>
                  {z.description && <p className="text-xs text-muted mt-0.5">{z.description}</p>}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleToggleZone(z)}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                      z.active ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-700'
                    }`}
                  >
                    {z.active ? 'Active' : 'Disabled'}
                  </button>
                  <button
                    onClick={() => handleDeleteZone(z.id)}
                    className="p-1.5 text-muted hover:text-rose-600 transition"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-center py-6 text-xs text-muted">
              No delivery zones configured yet. Add your first zone below.
            </p>
          )}
        </div>
      </div>

      {/* Add Zone Form */}
      <form onSubmit={handleAddZone} className="rounded-2xl border border-border-subtle bg-white p-6 shadow-2xs space-y-4">
        <h2 className="font-display text-base font-bold text-brand-900">Create New Delivery Zone</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-brand-900">Zone Name *</label>
            <input
              type="text"
              value={newZoneName}
              onChange={(e) => setNewZoneName(e.target.value)}
              placeholder="e.g. Ogun State (Local Delivery)"
              className="w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs font-semibold focus:border-brand-600 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-brand-900">Delivery Fee (NGN) *</label>
            <input
              type="number"
              value={newZoneFee}
              onChange={(e) => setNewZoneFee(e.target.value)}
              placeholder="3500"
              className="w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs font-bold text-brand-900 focus:border-brand-600 focus:outline-none"
              required
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-brand-900">Delivery Estimate / Notes</label>
          <input
            type="text"
            value={newZoneDesc}
            onChange={(e) => setNewZoneDesc(e.target.value)}
            placeholder="e.g. 1–2 days after production completion"
            className="w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs focus:border-brand-600 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-brand-900 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-xs hover:bg-brand-950 disabled:opacity-75 transition"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4 text-gold-400" />}
          Add Delivery Zone
        </button>
      </form>
    </div>
  );
}
