import { useEffect, useState } from 'react';
import { Ruler, Plus, Trash2, Save, Loader2 } from 'lucide-react';
import Spinner from '../../components/Spinner';
import { adminGet, adminPost, adminPut, adminDelete } from '../../lib/api';
import type { SizeChartRow } from '../../lib/api';
import { DEFAULT_SIZE_CHART } from '../../lib/constants';

export default function AdminSizeChart() {
  const [rows, setRows] = useState<SizeChartRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const fetchChart = () => {
    setLoading(true);
    adminGet<SizeChartRow[]>('/admin/size-chart')
      .then((res) => setRows(Array.isArray(res) ? res : []))
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchChart();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-brand-900">Official Brand Size Chart (6–22)</h1>
        <p className="text-xs text-muted">
          All measurements are recorded in <strong>Inches (in)</strong>. Used for standard sizing and the customer size guide modal.
        </p>
      </div>

      <div className="rounded-2xl border border-border-subtle bg-white p-6 shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-brand-100 bg-brand-50/70 text-muted font-bold uppercase tracking-wider">
                <th className="py-2.5 px-3">Size Label</th>
                <th className="py-2.5 px-3">Bust (in)</th>
                <th className="py-2.5 px-3">Waist (in)</th>
                <th className="py-2.5 px-3">Hip (in)</th>
                <th className="py-2.5 px-3">Trouser Length (in)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-100">
              {DEFAULT_SIZE_CHART.map((r) => (
                <tr key={r.label} className="hover:bg-brand-50/50">
                  <td className="py-3 px-3 font-bold text-brand-900">Size {r.label}</td>
                  <td className="py-3 px-3 font-semibold text-muted">{r.bust}"</td>
                  <td className="py-3 px-3 font-semibold text-muted">{r.waist}"</td>
                  <td className="py-3 px-3 font-semibold text-muted">{r.hip}"</td>
                  <td className="py-3 px-3 font-bold text-brand-900">{r.trouserLength}"</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
