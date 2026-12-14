import { useEffect, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  MessageCircle,
  Truck,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import SEO from '../components/SEO';
import Spinner from '../components/Spinner';
import { trackOrder, verifyPayment } from '../lib/api';
import type { Order } from '../lib/api';
import { ngn, fmtDateTime } from '../lib/format';
import { BRAND, ORDER_STATUSES } from '../lib/constants';

export default function Confirmation() {
  const { orderNumber } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState<Order | null>(
    (location.state as any)?.order || null
  );
  const [loading, setLoading] = useState(!order);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    // If redirected back from Paystack with a transaction reference
    const query = new URLSearchParams(location.search);
    const reference = query.get('reference') || query.get('trxref');

    if (reference) {
      setVerifying(true);
      verifyPayment(reference)
        .then((res) => {
          if (res.order) setOrder(res.order);
        })
        .catch(() => {})
        .finally(() => setVerifying(false));
    }
  }, [location.search]);

  if (loading || verifying) {
    return <Spinner label="Verifying and fetching order details…" className="min-h-[50vh]" />;
  }

  const num = order?.order_number || orderNumber || 'TC-000000';
  const stConfig = ORDER_STATUSES[order?.status || 'awaiting_review'] || ORDER_STATUSES.awaiting_review;

  // Post-Order WhatsApp Message Format (Part 10.1)
  const whatsappMessage = encodeURIComponent(
    `Hello, I need assistance with my order.\nOrder number: ${num}\nPlease assist me with my order.`
  );
  const whatsappUrl = `https://wa.me/${BRAND.phoneIntl}?text=${whatsappMessage}`;

  return (
    <>
      <SEO title={`Order Confirmed · ${num}`} description="Your order with The Tailors' Corner has been recorded." />

      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-border-subtle bg-white p-6 shadow-sm sm:p-10">
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
              <CheckCircle2 className="h-9 w-9 text-emerald-600" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-bold text-brand-900 sm:text-3xl">
              Order Received Successfully!
            </h1>
            <p className="mt-1 text-xs font-semibold text-muted">
              Order Reference:{' '}
              <span className="font-mono text-sm font-bold text-brand-900">{num}</span>
            </p>
          </div>

          {/* Status Badge */}
          <div className="mt-6 rounded-2xl bg-brand-50 p-4 border border-brand-100">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted">Current Order State:</span>
              <span className={`rounded-full px-3 py-1 text-xs font-bold border ${stConfig.tone}`}>
                {stConfig.label}
              </span>
            </div>
            <p className="mt-2 text-xs text-brand-900 leading-relaxed">
              {stConfig.description}
            </p>
          </div>

          {/* Post-Order WhatsApp Support Button (Part 10.1) */}
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                  <MessageCircle className="h-4 w-4 text-emerald-600" /> Need Help or Sizing Clarification?
                </p>
                <p className="text-[11.5px] text-emerald-800 mt-0.5">
                  Chat directly with Silvia on WhatsApp regarding this specific order.
                </p>
              </div>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 transition"
              >
                <MessageCircle className="h-4 w-4" /> Message on WhatsApp
              </a>
            </div>
          </div>

          {/* Production & Review Breakdown */}
          <div className="mt-6 border-t border-brand-100 pt-6">
            <h3 className="font-display text-sm font-bold text-brand-900">Next Steps for Your Order</h3>
            <ul className="mt-3 space-y-2 text-xs text-muted">
              <li className="flex items-start gap-2">
                <Clock className="mt-0.5 h-3.5 w-3.5 text-gold-600 shrink-0" />
                <span>
                  <strong>Owner Inspection:</strong> The owner will review your fit measurements before tailoring starts.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="mt-0.5 h-3.5 w-3.5 text-gold-600 shrink-0" />
                <span>
                  <strong>Tailoring Timeframe:</strong> Production requires 5–7 business days after owner approval.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Truck className="mt-0.5 h-3.5 w-3.5 text-gold-600 shrink-0" />
                <span>
                  <strong>Home Delivery:</strong> When completed, your parcel will be dispatched for home delivery.
                </span>
              </li>
            </ul>
          </div>

          {/* Order Details (if loaded) */}
          {order && (
            <div className="mt-6 border-t border-brand-100 pt-6">
              <h3 className="font-display text-sm font-bold text-brand-900 mb-3">Order Summary</h3>
              <div className="rounded-xl border border-border-subtle bg-surface p-4 divide-y divide-brand-100">
                {order.items?.map((it) => (
                  <div key={it.id} className="py-2.5 first:pt-0 last:pb-0 flex justify-between text-xs">
                    <div>
                      <p className="font-bold text-brand-900">{it.product_name}</p>
                      <p className="text-muted">
                        {[it.color, it.size].filter(Boolean).join(' · ')} × {it.quantity}
                      </p>
                      {it.measurements && (
                        <p className="text-[10.5px] text-brand-800 font-medium">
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

              <div className="mt-4 flex justify-between text-xs font-bold text-brand-900">
                <span>Total Paid:</span>
                <span>{ngn(order.total)}</span>
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-wrap justify-between gap-3 border-t border-brand-100 pt-6">
            <Link
              to="/track"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-900 hover:text-gold-600"
            >
              Track Order Anytime →
            </Link>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 rounded-full bg-brand-900 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-brand-950"
            >
              Continue Shopping <ArrowRight className="h-3.5 w-3.5 text-gold-400" />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
