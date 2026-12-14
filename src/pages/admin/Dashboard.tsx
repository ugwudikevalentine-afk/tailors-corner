import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  Clock,
  Scissors,
  Truck,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import Spinner from '../../components/Spinner';
import { adminGet } from '../../lib/api';
import type { Order } from '../../lib/api';
import { ngn, fmtDateTime } from '../../lib/format';
import { ORDER_STATUSES } from '../../lib/constants';

interface Stats {
  totalOrders: number;
  awaitingReview: number;
  inProduction: number;
  dispatched: number;
  completed: number;
  revenue: number;
  recentOrders: Order[];
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    adminGet<Stats>('/admin/stats')
      .then(setStats)
      .catch((e) => setError(e.message || 'Could not load store statistics'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner label="Loading owner dashboard…" className="min-h-[50vh]" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-brand-900">Owner Dashboard</h1>
          <p className="text-xs text-muted">Real-time overview of orders, tailoring pipeline, and revenue.</p>
        </div>
        <Link
          to="/admin/orders"
          className="inline-flex items-center gap-1.5 rounded-full bg-brand-900 px-5 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-xs hover:bg-brand-950 transition"
        >
          View All Orders <ArrowRight className="h-3.5 w-3.5 text-gold-400" />
        </Link>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-muted uppercase tracking-wider">Awaiting Review</span>
            <Clock className="h-5 w-5 text-amber-500" />
          </div>
          <p className="mt-3 text-2xl font-bold text-brand-900">{stats?.awaitingReview || 0}</p>
          <p className="mt-1 text-[11px] text-amber-700 font-medium">Needs sizing approval</p>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-muted uppercase tracking-wider">In Production</span>
            <Scissors className="h-5 w-5 text-brand-800" />
          </div>
          <p className="mt-3 text-2xl font-bold text-brand-900">{stats?.inProduction || 0}</p>
          <p className="mt-1 text-[11px] text-brand-800 font-medium">5–7 day window active</p>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-muted uppercase tracking-wider">Dispatched</span>
            <Truck className="h-5 w-5 text-sky-600" />
          </div>
          <p className="mt-3 text-2xl font-bold text-brand-900">{stats?.dispatched || 0}</p>
          <p className="mt-1 text-[11px] text-muted">Out for home delivery</p>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-muted uppercase tracking-wider">Total Sales</span>
            <TrendingUp className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-3 text-2xl font-bold text-brand-900">{ngn(stats?.revenue || 0)}</p>
          <p className="mt-1 text-[11px] text-emerald-700 font-medium">{stats?.totalOrders || 0} total orders</p>
        </div>
      </div>

      {/* Recent Orders Section */}
      <div className="rounded-2xl border border-border-subtle bg-white p-6 shadow-2xs">
        <div className="flex items-center justify-between border-b border-brand-100 pb-4">
          <h2 className="font-display text-base font-bold text-brand-900">Recent Customer Orders</h2>
          <Link to="/admin/orders" className="text-xs font-semibold text-brand-800 hover:text-gold-600">
            View all →
          </Link>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-brand-100 bg-brand-50/70 text-muted font-bold uppercase tracking-wider">
                <th className="py-2.5 px-3">Order Number</th>
                <th className="py-2.5 px-3">Customer</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Amount</th>
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-100">
              {stats?.recentOrders && stats.recentOrders.length > 0 ? (
                stats.recentOrders.map((o) => {
                  const st = ORDER_STATUSES[o.status] || ORDER_STATUSES.awaiting_review;
                  return (
                    <tr key={o.id} className="hover:bg-brand-50/50 transition">
                      <td className="py-3 px-3 font-mono font-bold text-brand-900">{o.order_number}</td>
                      <td className="py-3 px-3">
                        <p className="font-semibold text-brand-900">{o.customer_name}</p>
                        <p className="text-[11px] text-muted">{o.email}</p>
                      </td>
                      <td className="py-3 px-3">
                        <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10.5px] font-bold border ${st.tone}`}>
                          {st.label}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-bold text-brand-900">{ngn(o.total)}</td>
                      <td className="py-3 px-3 text-muted">{fmtDateTime(o.created_at)}</td>
                      <td className="py-3 px-3 text-right">
                        <Link
                          to={`/admin/orders/${o.id}`}
                          className="rounded-lg bg-brand-900 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-brand-950 transition"
                        >
                          Inspect & Approve →
                        </Link>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-muted">
                    No recent orders found.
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
