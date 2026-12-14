import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Ruler,
  CheckCircle2,
  Clock,
  Scissors,
  Truck,
  MessageCircle,
  AlertCircle,
  Save,
  Loader2,
} from 'lucide-react';
import Spinner from '../../components/Spinner';
import { adminGet, adminPut } from '../../lib/api';
import type { Order } from '../../lib/api';
import { ngn, fmtDateTime, classNames } from '../../lib/format';
import { BRAND, ORDER_STATUSES, STATUS_ORDER } from '../../lib/constants';

export default function AdminOrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  // Editable Order Management Fields
  const [status, setStatus] = useState('');
  const [courier, setCourier] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [internalNote, setInternalNote] = useState('');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    adminGet<Order>(`/admin/orders/${id}`)
      .then((o) => {
        setOrder(o);
        setStatus(o.status);
        setCourier(o.courier || '');
        setTrackingNumber(o.tracking_number || '');
        setInternalNote(o.note || '');
      })
      .catch((e) => setError(e.message || 'Could not load order'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleUpdate = async (overrideStatus?: string) => {
    setSaving(true);
    setMsg('');
    setError('');
    const targetStatus = overrideStatus || status;
    try {
      const updated = await adminPut<Order>(`/admin/orders/${id}`, {
        status: targetStatus,
        courier,
        tracking_number: trackingNumber,
        note: internalNote,
      });
      setOrder(updated);
      setStatus(updated.status);
      setMsg(`Order updated successfully (Status: ${ORDER_STATUSES[targetStatus]?.label || targetStatus})`);
      setTimeout(() => setMsg(''), 4000);
    } catch (err: any) {
      setError(err.message || 'Failed to update order');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner label="Loading order details & measurements…" className="min-h-[50vh]" />;
  if (!order) return <p className="text-center py-12 text-xs text-muted">Order not found.</p>;

  const currentSt = ORDER_STATUSES[order.status] || ORDER_STATUSES.awaiting_review;

  const whatsappMessage = encodeURIComponent(
    `Hello ${order.customer_name}, this is Silvia from The Tailors' Corner regarding your order ${order.order_number}.`
  );

  return (
    <div className="space-y-6">
      <Link
        to="/admin/orders"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-brand-900 transition"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Orders List
      </Link>

      {/* Top Header */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border-subtle bg-white p-6 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-xs text-muted">Order Reference:</span>
          <h1 className="font-mono text-2xl font-bold text-brand-900">{order.order_number}</h1>
          <p className="mt-0.5 text-xs text-muted">Placed on {fmtDateTime(order.created_at)}</p>
        </div>

        <div className="flex items-center gap-3">
          <span className={`rounded-full px-3.5 py-1 text-xs font-bold border ${currentSt.tone}`}>
            {currentSt.label}
          </span>
          <a
            href={`https://wa.me/${order.phone.replace(/\D/g, '')}?text=${whatsappMessage}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition"
          >
            <MessageCircle className="h-3.5 w-3.5" /> WhatsApp Customer
          </a>
        </div>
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

      {/* CRITICAL: Measurements & Garments Specification Card (Part 13.4) */}
      <section className="rounded-2xl border-2 border-brand-800 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between border-b border-brand-100 pb-3">
          <h2 className="font-display text-base font-bold text-brand-900 flex items-center gap-2">
            <Ruler className="h-5 w-5 text-gold-500" /> Sizing &amp; Tailoring Specifications
          </h2>
          <span className="text-xs text-muted font-medium">Verify before cutting fabric</span>
        </div>

        <div className="mt-4 space-y-4">
          {order.items?.map((it, idx) => (
            <div key={idx} className="rounded-xl border border-brand-200 bg-brand-50/50 p-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-brand-900 text-sm">{it.product_name}</h3>
                  <p className="text-xs text-muted">
                    Colour: <span className="font-semibold text-brand-900">{it.color || 'Standard'}</span> | Qty:{' '}
                    <span className="font-semibold text-brand-900">{it.quantity}</span> | Base Size:{' '}
                    <span className="font-semibold text-brand-900">{it.size || 'Custom'}</span>
                  </p>
                </div>
                <span className="font-bold text-brand-900 text-xs">{ngn(it.unit_price * it.quantity)}</span>
              </div>

              {/* Exact Measurement Details */}
              <div className="mt-3 rounded-lg border border-brand-200 bg-white p-3.5">
                {it.measurements ? (
                  it.measurements.chartSize ? (
                    <div className="text-xs">
                      <p className="font-bold text-brand-900 uppercase tracking-wide text-[11px] text-gold-600">
                        Option A: Standard Size + Custom Length
                      </p>
                      <div className="mt-1.5 grid grid-cols-2 gap-2 text-xs">
                        <p>
                          Standard Chart Size: <strong>Size {it.measurements.chartSize}</strong>
                        </p>
                        <p>
                          Desired Trouser Length: <strong className="text-brand-900 text-sm">{it.measurements.desiredLength}</strong>
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs">
                      <p className="font-bold text-brand-900 uppercase tracking-wide text-[11px] text-gold-600">
                        Option B: Full Custom Measurements
                      </p>
                      <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                        <div className="rounded-md bg-brand-50 p-2">
                          <span className="text-muted block text-[10.5px]">Waist</span>
                          <span className="font-bold text-brand-900 text-sm">{it.measurements.waist}</span>
                        </div>
                        <div className="rounded-md bg-brand-50 p-2">
                          <span className="text-muted block text-[10.5px]">Hips</span>
                          <span className="font-bold text-brand-900 text-sm">{it.measurements.hips}</span>
                        </div>
                        <div className="rounded-md bg-brand-50 p-2">
                          <span className="text-muted block text-[10.5px]">Lap / Thigh</span>
                          <span className="font-bold text-brand-900 text-sm">{it.measurements.lap}</span>
                        </div>
                        <div className="rounded-md bg-brand-50 p-2">
                          <span className="text-muted block text-[10.5px]">Trouser Length</span>
                          <span className="font-bold text-brand-900 text-sm">{it.measurements.length}</span>
                        </div>
                      </div>
                    </div>
                  )
                ) : (
                  <p className="text-xs text-muted">Ready-to-wear sizing: {it.size}</p>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Quick Action: Approve for Production (Part 4.5 & 13.3) */}
        {order.status === 'awaiting_review' || order.status === 'paid' ? (
          <div className="mt-5 rounded-xl bg-gold-50 p-4 border border-gold-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-gold-950 flex items-center gap-1.5">
                <Scissors className="h-4 w-4 text-gold-700" /> Measurements Inspected?
              </p>
              <p className="text-[11px] text-gold-800">
                Clicking Approve starts the official 5–7 business day production window.
              </p>
            </div>
            <button
              onClick={() => handleUpdate('approved')}
              disabled={saving}
              className="rounded-full bg-brand-900 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-xs hover:bg-brand-950 transition"
            >
              Approve for Production →
            </button>
          </div>
        ) : null}
      </section>

      {/* Grid: Customer Details & Order Status Controls */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Customer & Delivery Information */}
        <section className="rounded-2xl border border-border-subtle bg-white p-6 shadow-2xs space-y-4">
          <h2 className="font-display text-base font-bold text-brand-900">Customer &amp; Delivery Details</h2>
          <div className="space-y-2 text-xs">
            <p>
              <span className="text-muted">Name:</span> <strong className="text-brand-900">{order.customer_name}</strong>
            </p>
            <p>
              <span className="text-muted">Email:</span> <span className="font-mono">{order.email}</span>
            </p>
            <p>
              <span className="text-muted">Phone:</span> <span className="font-mono">{order.phone}</span>
            </p>
            <p>
              <span className="text-muted">Address:</span> <span>{order.address}, {order.city}, {order.state}, {order.country}</span>
            </p>
            {order.note && (
              <div className="mt-3 rounded-lg bg-surface p-3 border border-border-subtle">
                <span className="text-muted block font-semibold">Customer Note:</span>
                <p className="mt-0.5 text-brand-900">{order.note}</p>
              </div>
            )}
          </div>
        </section>

        {/* Order Status & Courier Tracking Update */}
        <section className="rounded-2xl border border-border-subtle bg-white p-6 shadow-2xs space-y-4">
          <h2 className="font-display text-base font-bold text-brand-900">Update Order State &amp; Logistics</h2>

          <div>
            <label className="mb-1 block text-xs font-semibold text-brand-900">Production / Order Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs font-bold text-brand-900 focus:border-brand-600 focus:outline-none"
            >
              {STATUS_ORDER.map((s) => (
                <option key={s} value={s}>
                  {ORDER_STATUSES[s]?.label || s}
                </option>
              ))}
              <option value="cancelled">Cancelled</option>
              <option value="rejected">Order Rejected</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-brand-900">Courier / Dispatcher</label>
              <input
                type="text"
                value={courier}
                onChange={(e) => setCourier(e.target.value)}
                placeholder="e.g. GIG Logistics / Rider"
                className="w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs focus:border-brand-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-brand-900">Tracking Reference</label>
              <input
                type="text"
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                placeholder="e.g. TC-DISP-998"
                className="w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs focus:border-brand-600 focus:outline-none"
              />
            </div>
          </div>

          <button
            onClick={() => handleUpdate()}
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-900 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-xs hover:bg-brand-950 transition"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4 text-gold-400" />}
            Save Status &amp; Tracking
          </button>
        </section>
      </div>
    </div>
  );
}
