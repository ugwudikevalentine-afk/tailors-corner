import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, ShoppingBag, ArrowRight } from 'lucide-react';
import Spinner from '../../components/Spinner';
import { adminGet } from '../../lib/api';
import type { Order } from '../../lib/api';
import { ngn, fmtDateTime, classNames } from '../../lib/format';
import { ORDER_STATUSES } from '../../lib/constants';

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    adminGet<Order[]>('/admin/orders')
      .then((res) => setOrders(Array.isArray(res) ? res : []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = orders.filter((o) => {
    const matchesStatus = filterStatus === 'all' || o.status === filterStatus;
    const matchesSearch =
      search === '' ||
      o.order_number.toLowerCase().includes(search.toLowerCase()) ||
      o.customer_name.toLowerCase().includes(search.toLowerCase()) ||
      o.email.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  if (loading) return <Spinner label="Loading customer orders…" className="min-h-[50vh]" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-brand-900">Orders & Tailoring Queue</h1>
          <p className="text-xs text-muted">Review measurements, approve bespoke cutting, and update delivery status.</p>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border-subtle bg-white p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order #, customer name, email…"
            className="w-full rounded-xl border border-border-subtle bg-surface py-2 pl-9 pr-3 text-xs font-medium focus:border-brand-600 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto">
          {['all', 'awaiting_review', 'in_production', 'dispatched', 'delivered'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={classNames(
                'rounded-lg px-3 py-1.5 text-xs font-bold transition shrink-0',
                filterStatus === st
                  ? 'bg-brand-900 text-white shadow-xs'
                  : 'bg-surface border border-border-subtle text-muted hover:text-brand-900'
              )}
            >
              {st === 'all' ? 'All Orders' : ORDER_STATUSES[st]?.label || st}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <div className="rounded-2xl border border-border-subtle bg-white p-6 shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-brand-100 bg-brand-50/70 text-muted font-bold uppercase tracking-wider">
                <th className="py-2.5 px-3">Order #</th>
                <th className="py-2.5 px-3">Customer</th>
                <th className="py-2.5 px-3">Garments</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Total</th>
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3 text-right">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-100">
              {filtered.length > 0 ? (
                filtered.map((o) => {
                  const st = ORDER_STATUSES[o.status] || ORDER_STATUSES.awaiting_review;
                  return (
                    <tr key={o.id} className="hover:bg-brand-50/50 transition">
                      <td className="py-3 px-3 font-mono font-bold text-brand-900">{o.order_number}</td>
                      <td className="py-3 px-3">
                        <p className="font-semibold text-brand-900">{o.customer_name}</p>
                        <p className="text-[11px] text-muted">{o.phone}</p>
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-bold text-brand-900">{o.items?.length || 1} item(s)</span>
                        {o.items?.some((i) => i.is_custom || i.measurements) && (
                          <span className="ml-1.5 rounded-sm bg-brand-100 px-1.5 py-0.5 text-[10px] font-bold text-brand-900">
                            Custom Sized
                          </span>
                        )}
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
                          Review &amp; Update →
                        </Link>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-xs text-muted">
                    No orders match your filter criteria.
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
