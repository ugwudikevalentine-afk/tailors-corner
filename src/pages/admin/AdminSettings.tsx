import { useEffect, useState } from 'react';
import { Save, Loader2, ShieldCheck, Phone, Mail, MapPin } from 'lucide-react';
import Spinner from '../../components/Spinner';
import { adminGet, adminPut, getConfigCached, resetConfigCache } from '../../lib/api';
import type { AppConfig } from '../../lib/api';
import { BRAND } from '../../lib/constants';

export default function AdminSettings() {
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    getConfigCached()
      .then((cfg) => {
        setConfig(cfg);
        setAnnouncement(cfg.announcement || '');
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    try {
      await adminPut('/admin/settings', { announcement });
      resetConfigCache();
      setMsg('Store settings updated successfully');
      setTimeout(() => setMsg(''), 3500);
    } catch (e: any) {
      alert(e.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner label="Loading settings…" className="min-h-[50vh]" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-brand-900">Store Settings &amp; Configuration</h1>
        <p className="text-xs text-muted">Manage business announcements, production parameters, and contact info.</p>
      </div>

      {msg && (
        <div className="rounded-xl bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-800 border border-emerald-200">
          {msg}
        </div>
      )}

      <form onSubmit={handleSave} className="grid gap-6 lg:grid-cols-2">
        {/* Announcements & Store Parameters */}
        <section className="rounded-2xl border border-border-subtle bg-white p-6 shadow-2xs space-y-4">
          <h2 className="font-display text-base font-bold text-brand-900">Storefront Announcement</h2>
          <div>
            <label className="mb-1 block text-xs font-semibold text-brand-900">Header Banner Announcement</label>
            <textarea
              value={announcement}
              onChange={(e) => setAnnouncement(e.target.value)}
              rows={3}
              placeholder="e.g. Handcrafted corporate trousers with custom length for tall clients. Nationwide delivery across Nigeria."
              className="w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs focus:border-brand-600 focus:outline-none"
            />
          </div>

          <div className="rounded-xl bg-brand-50 p-3.5 text-xs text-brand-900 border border-brand-100 space-y-1">
            <p className="font-bold">Production Window</p>
            <p className="text-muted">Standard tailoring timeframe is locked at <strong>5–7 business days</strong> following owner review and approval.</p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-full bg-brand-900 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-xs hover:bg-brand-950 transition"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4 text-gold-400" />}
            Save Settings
          </button>
        </section>

        {/* Business Profile (Official Read-Only Summary) */}
        <section className="rounded-2xl border border-border-subtle bg-white p-6 shadow-2xs space-y-3">
          <h2 className="font-display text-base font-bold text-brand-900">Official Brand Record</h2>
          <div className="space-y-2.5 text-xs">
            <div className="flex items-center gap-2 text-muted">
              <Phone className="h-4 w-4 text-gold-500" />
              <span>Official Phone: <strong>{BRAND.phone}</strong></span>
            </div>
            <div className="flex items-center gap-2 text-muted">
              <Mail className="h-4 w-4 text-gold-500" />
              <span>Official Email: <strong>{BRAND.email}</strong></span>
            </div>
            <div className="flex items-center gap-2 text-muted">
              <MapPin className="h-4 w-4 text-gold-500" />
              <span>Location: <strong>{BRAND.address}</strong></span>
            </div>
          </div>
        </section>
      </form>
    </div>
  );
}
