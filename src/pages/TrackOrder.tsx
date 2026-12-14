import { useState } from 'react';
import { Search, Package, Clock, Truck, CheckCircle2, MessageCircle, AlertCircle, Loader2 } from 'lucide-react';
import SEO from '../components/SEO';
import { trackOrder } from '../lib/api';
import type { Order } from '../lib/api';
import { ngn, fmtDateTime } from '../lib/format';
import { BRAND, ORDER_STATUSES, STATUS_ORDER } from '../lib/constants';

export default function TrackOrder() {
  const [orderNumber, setOrderNumber] = useState('');
  const [email, setEmail] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNumber.trim() || !email.trim()) {
      setError('Please provide both your order number and email address.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await trackOrder(orderNumber.trim(), email.trim());
      setOrder(res);
    } catch (err: any) {
      setError(err.message || 'No order found with those details. Please check and try again.');
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  const stConfig = order ? ORDER_STATUSES[order.status] || ORDER_STATUSES.awaiting_review : null;

  const whatsappMessage = order
    ? encodeURIComponent(
        `Hello, I need assistance with my order.\nOrder number: ${order.order_number}\nPlease assist me with my order.`
      )
    : '';

  return (
    <>
      <SEO title="Track Your Order" description="Check the status and production stage of your order." />

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">Real-Time Tracking</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-brand-900 sm:text-4xl">Track Your Order</h1>
          <p className="mt-2 text-xs text-muted">
            Enter your order reference (e.g. TC-123456) and the email address used during checkout.
          </p>
        </div>

        {/* Tracking Form */}
        <form onSubmit={handleTrack} className="mx-auto mt-8 max-w-xl rounded-2xl border border-border-subtle bg-white p-6 shadow-2xs">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-brand-900">Order Number</label>
              <input
                type="text"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                placeholder="e.g. TC-00123"
                className="w-full rounded-lg border border-border-subtle bg-surface px-3.5 py-2.5 text-xs font-medium focus:border-brand-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-brand-900">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="customer@example.com"
                className="w-full rounded-lg border border-border-subtle bg-surface px-3.5 py-2.5 text-xs font-medium focus:border-brand-600 focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700 border border-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-brand-900 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-brand-950 transition disabled:opacity-75"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4 text-gold-400" />}
            Track Status
          </button>
        </form>

        {/* Order Result Card */}
        {order && (
          <div className="mt-10 rounded-3xl border border-border-subtle bg-white p-6 shadow-xs sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-brand-100 pb-5">
              <div>
                <span className="text-xs text-muted">Order Reference:</span>
                <h2 className="font-mono text-xl font-bold text-brand-900">{order.order_number}</h2>
              </div>
              <div className="flex items-center gap-2">
                <span className={`rounded-full px-3.5 py-1 text-xs font-bold border ${stConfig?.tone}`}>
                  {stConfig?.label}
                </span>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-brand-900 bg-brand-50 p-3.5 rounded-xl border border-brand-100">
              {stConfig?.description}
            </p>

            {/* Post-Order WhatsApp Button */}
            <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                  <MessageCircle className="h-4 w-4 text-emerald-600" /> Have Questions Regarding this Order?
                </p>
                <p className="text-[11px] text-emerald-800">
                  Chat with the owner directly on WhatsApp regarding your order specifications.
                </p>
              </div>
              <a
                href={`https://wa.me/${BRAND.phoneIntl}?text=${whatsappMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition flex items-center gap-1.5 shrink-0"
              >
                <MessageCircle className="h-3.5 w-3.5" /> WhatsApp Support
              </a>
            </div>

            {/* Items */}
            <div className="mt-6 border-t border-brand-100 pt-6">
              <h3 className="font-display text-sm font-bold text-brand-900 mb-3">Garments in this Order</h3>
              <div className="space-y-3">
                {order.items?.map((it) => (
                  <div key={it.id} className="rounded-xl border border-border-subtle bg-surface p-3.5 flex justify-between text-xs">
                    <div>
                      <p className="font-bold text-brand-900">{it.product_name}</p>
                      <p className="text-muted">
                        {[it.color, it.size].filter(Boolean).join(' · ')} × {it.quantity}
                      </p>
                      {it.measurements && (
                        <p className="mt-1 text-[11px] text-brand-800 font-medium">
                          {it.measurements.chartSize
                            ? `Option A: Length ${it.measurements.desiredLength}`
                            : `Option B: W ${it.measurements.waist}, H ${it.measurements.hips}, L ${it.measurements.lap}, Len ${it.measurements.length}`}
                        </p>
                      )}
                    </div>
                    <span className="font-bold text-brand-900">{ngn(it.unit_price * it.quantity)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
