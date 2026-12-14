import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Truck, Lock, AlertCircle, Loader2 } from 'lucide-react';
import SEO from '../components/SEO';
import { useCart } from '../contexts/CartContext';
import { getDeliveryZones, getConfigCached, createOrder } from '../lib/api';
import type { DeliveryZone, AppConfig } from '../lib/api';
import { ngn, classNames } from '../lib/format';
import { NG_STATES, BRAND } from '../lib/constants';

interface Form {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country: string;
  note: string;
}

export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const navigate = useNavigate();
  const [zones, setZones] = useState<DeliveryZone[]>([]);
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [zoneId, setZoneId] = useState<number | null>(null);
  const [form, setForm] = useState<Form>({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: 'Ogun',
    country: 'Nigeria',
    note: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    getDeliveryZones()
      .then((z) => {
        const active = (z as DeliveryZone[]).filter((x) => x.active);
        setZones(active);
        if (active[0]) setZoneId(active[0].id);
      })
      .catch(() => {});
    getConfigCached().then(setConfig).catch(() => {});
  }, []);

  const selectedZone = zones.find((z) => z.id === zoneId);
  const deliveryFee = selectedZone?.fee ?? 0;
  const total = subtotal + deliveryFee;

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-display text-2xl font-bold text-brand-900">Your shopping bag is empty</h1>
        <p className="mt-2 text-sm text-muted">Add your desired trousers before checking out.</p>
        <Link
          to="/shop"
          className="mt-6 inline-block rounded-full bg-brand-900 px-7 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-brand-950 transition"
        >
          Browse Shop
        </Link>
      </div>
    );
  }

  const validate = (): boolean => {
    const e: Partial<Record<keyof Form, string>> = {};
    if (!form.name.trim()) e.name = 'Full name is required';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email address';
    if (!/^[\d+\-\s]{7,}$/.test(form.phone)) e.phone = 'Enter a valid phone number';
    if (!form.address.trim()) e.address = 'Delivery address is required';
    if (!form.city.trim()) e.city = 'City or town is required';
    if (!form.state) e.state = 'Select a state';
    if (!form.country.trim()) e.country = 'Country is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async () => {
    setServerError('');
    if (!validate()) return;
    if (!zoneId) {
      setServerError('Please select a delivery zone.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await createOrder({
        customer: form,
        deliveryZoneId: zoneId,
        items: items.map((it) => ({
          productId: it.productId,
          productName: it.name,
          color: it.colorName,
          size: it.size,
          quantity: it.quantity,
          isCustom: it.isCustom,
          measurements: it.measurements,
          unitPrice: it.price,
        })),
      });

      clear();
      if (res.authorizationUrl) {
        // Redirect to Paystack secure hosted payment
        window.location.href = res.authorizationUrl;
      } else {
        navigate(`/order/${res.order_number}`, {
          state: { order: res, pendingPayment: !res.paystackConfigured },
        });
      }
    } catch (err: any) {
      setServerError(err.message || 'Could not place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const field = (
    key: keyof Form,
    label: string,
    opts: { type?: string; placeholder?: string; required?: boolean; className?: string } = {}
  ) => (
    <div className={opts.className}>
      <label className="mb-1 block text-xs font-semibold text-brand-900">
        {label}
        {opts.required !== false && <span className="text-gold-600"> *</span>}
      </label>
      <input
        type={opts.type || 'text'}
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        placeholder={opts.placeholder}
        className={classNames(
          'w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm font-medium focus:outline-none transition',
          errors[key]
            ? 'border-rose-400 focus:border-rose-500'
            : 'border-border-subtle focus:border-brand-600'
        )}
      />
      {errors[key] && <p className="mt-1 text-xs text-rose-600">{errors[key]}</p>}
    </div>
  );

  return (
    <>
      <SEO
        title="Checkout"
        description="Secure guest checkout for The Tailors' Corner. Full payment, home delivery across Nigeria."
      />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-bold text-brand-900 sm:text-4xl">Checkout</h1>
        <p className="mt-1 text-xs text-muted">
          Guest checkout — no account required. Full payment required prior to owner tailoring approval.
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          {/* Customer & Address Form */}
          <div className="lg:col-span-2 space-y-6">
            <section className="rounded-2xl border border-border-subtle bg-white p-6 shadow-2xs">
              <h2 className="font-display text-lg font-bold text-brand-900">1. Contact & Delivery Information</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {field('name', 'Full Name')}
                {field('email', 'Email Address', { type: 'email' })}
                {field('phone', 'Phone Number', { placeholder: 'e.g. 0810 399 7429' })}
                {field('country', 'Country')}
                {field('address', 'Delivery Address', { placeholder: 'House number, street, landmark' })}
                {field('city', 'City / Town')}
                <div>
                  <label className="mb-1 block text-xs font-semibold text-brand-900">
                    State <span className="text-gold-600">*</span>
                  </label>
                  <select
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    className={classNames(
                      'w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm font-medium focus:outline-none transition',
                      errors.state ? 'border-rose-400' : 'border-border-subtle focus:border-brand-600'
                    )}
                  >
                    {NG_STATES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  {errors.state && <p className="mt-1 text-xs text-rose-600">{errors.state}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-brand-900">Order Note (Optional)</label>
                  <textarea
                    value={form.note}
                    onChange={(e) => setForm({ ...form, note: e.target.value })}
                    rows={2}
                    placeholder="Any specific instructions for the tailoring team…"
                    className="w-full rounded-lg border border-border-subtle bg-white px-3.5 py-2.5 text-sm font-medium focus:border-brand-600 focus:outline-none"
                  />
                </div>
              </div>
              <p className="mt-4 flex items-center gap-1.5 text-[11px] text-muted">
                <Lock className="h-3.5 w-3.5 text-brand-800" /> Your information is stored securely and used only for fulfilling your order.
              </p>
            </section>

            {/* Delivery Zones (Strict: No Free Delivery) */}
            <section className="rounded-2xl border border-border-subtle bg-white p-6 shadow-2xs">
              <h2 className="font-display text-lg font-bold text-brand-900">2. Select Delivery Zone</h2>
              <p className="mt-1 text-xs text-muted">
                Home delivery only. Delivery fees vary based on location (no free delivery).
              </p>

              <div className="mt-4 space-y-2.5">
                {zones.length === 0 ? (
                  <p className="rounded-lg bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 border border-amber-200">
                    Delivery zones will be confirmed with the owner. You may proceed to place your order.
                  </p>
                ) : (
                  zones.map((z) => (
                    <label
                      key={z.id}
                      className={classNames(
                        'flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3.5 transition',
                        zoneId === z.id
                          ? 'border-brand-900 bg-brand-50 shadow-2xs'
                          : 'border-border-subtle hover:border-brand-300'
                      )}
                    >
                      <span className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="zone"
                          checked={zoneId === z.id}
                          onChange={() => setZoneId(z.id)}
                          className="h-4 w-4 text-brand-900 focus:ring-brand-500"
                        />
                        <span>
                          <span className="block text-xs font-bold text-brand-900">{z.name}</span>
                          {z.description && <span className="block text-[11px] text-muted">{z.description}</span>}
                        </span>
                      </span>
                      <span className="text-xs font-bold text-brand-900">{ngn(z.fee)}</span>
                    </label>
                  ))
                )}
              </div>
            </section>
          </div>

          {/* Sticky Order Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-2xl border border-border-subtle bg-white p-6 shadow-2xs">
              <h2 className="font-display text-lg font-bold text-brand-900">Order Summary</h2>

              <ul className="mt-4 divide-y divide-brand-100 max-h-64 overflow-y-auto">
                {items.map((it, i) => (
                  <li key={i} className="py-3 first:pt-0 last:pb-0 flex gap-3 text-xs">
                    <img src={it.image} alt={it.name} className="h-14 w-11 rounded-lg object-cover border border-border-subtle shrink-0" />
                    <div className="flex-1">
                      <p className="font-bold text-brand-900 leading-tight">{it.name}</p>
                      <p className="text-[11px] text-muted mt-0.5">
                        {[it.colorName, it.size].filter(Boolean).join(' · ')} × {it.quantity}
                      </p>
                      {it.measurements && (
                        <p className="text-[10px] text-brand-800 font-medium">
                          {it.measurements.chartSize
                            ? `Len: ${it.measurements.desiredLength}`
                            : `W: ${it.measurements.waist}, L: ${it.measurements.length}`}
                        </p>
                      )}
                    </div>
                    <span className="font-bold text-brand-900">{ngn(it.price * it.quantity)}</span>
                  </li>
                ))}
              </ul>

              <dl className="mt-4 space-y-2 border-t border-brand-100 pt-4 text-xs">
                <div className="flex justify-between">
                  <dt className="text-muted">Subtotal</dt>
                  <dd className="font-semibold text-brand-900">{ngn(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Delivery Fee</dt>
                  <dd className="font-semibold text-brand-900">{deliveryFee > 0 ? ngn(deliveryFee) : '—'}</dd>
                </div>
                <div className="flex justify-between border-t border-brand-100 pt-2 text-sm">
                  <dt className="font-bold text-brand-900">Total (NGN)</dt>
                  <dd className="font-bold text-brand-900">{ngn(total)}</dd>
                </div>
              </dl>

              <div className="mt-4 rounded-xl bg-brand-50 p-3.5 text-[11px] text-brand-900 border border-brand-100">
                <p className="font-bold">Production Timeline</p>
                <p className="mt-0.5 text-muted leading-relaxed">
                  Tailoring window is <strong>{BRAND.productionDaysMin}–{BRAND.productionDaysMax} business days</strong> following owner review and approval.
                </p>
              </div>

              {serverError && (
                <div className="mt-3 rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700 border border-rose-200">
                  {serverError}
                </div>
              )}

              <button
                onClick={submit}
                disabled={submitting}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-brand-900 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-md hover:bg-brand-950 disabled:opacity-75 transition"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Processing Order…
                  </>
                ) : (
                  <>Place Order · {ngn(total)}</>
                )}
              </button>

              <div className="mt-3 space-y-1 text-center text-[11px] text-muted">
                <p className="flex items-center justify-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-brand-800" />
                  {config?.paystackConfigured ? 'Secured by Paystack' : 'Secured Checkout'}
                </p>
                <p className="flex items-center justify-center gap-1">
                  <Truck className="h-3.5 w-3.5 text-brand-800" /> Home Delivery Nationwide
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
