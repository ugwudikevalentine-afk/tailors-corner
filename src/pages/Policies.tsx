import { Link, useParams } from 'react-router-dom';
import { RotateCcw, Truck, ShieldCheck, FileText, Ruler } from 'lucide-react';
import SEO from '../components/SEO';
import { BRAND } from '../lib/constants';
import { classNames } from '../lib/format';

const SECTIONS = [
  { key: 'returns', label: 'Returns & Exchanges', icon: RotateCcw },
  { key: 'shipping', label: 'Delivery', icon: Truck },
  { key: 'privacy', label: 'Privacy', icon: ShieldCheck },
  { key: 'terms', label: 'Terms', icon: FileText },
  { key: 'measurements', label: 'Measurements', icon: Ruler },
];

export default function Policies() {
  const { section } = useParams();
  const active = SECTIONS.find((s) => s.key === section) ? section! : 'returns';

  return (
    <>
      <SEO title="Policies" description="Returns, delivery, privacy and terms for The Tailors’ Corner." />
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-semibold text-pine-800 sm:text-4xl">Policies & Information</h1>
        <p className="mt-2 text-sm text-stone">Please review these before placing your order. Clear, fair and built around a perfect fit.</p>

        <div className="mt-8 grid gap-8 lg:grid-cols-4">
          <aside className="lg:col-span-1">
            <nav className="flex flex-row flex-wrap gap-2 lg:flex-col">
              {SECTIONS.map((s) => (
                <Link key={s.key} to={`/policies/${s.key}`} className={classNames('flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium', active === s.key ? 'bg-pine-700 text-cream' : 'text-ink hover:bg-linen')}>
                  <s.icon className="h-4 w-4" /> {s.label}
                </Link>
              ))}
            </nav>
          </aside>

          <div className="lg:col-span-3">
            <div className="rounded-2xl border border-linen bg-white p-6 sm:p-8">
              {active === 'returns' && (
                <>
                  <h2 className="font-display text-2xl font-semibold text-pine-800">Returns & Exchanges</h2>
                  <div className="mt-4 space-y-4 text-sm leading-relaxed text-stone">
                    <p>We want you to love your fit. Claims are accepted <strong>only for issues caused by the business or production team</strong>, and must be reported within <strong>14 days of receipt</strong>.</p>
                    <div className="rounded-lg bg-pine-50 p-4">
                      <p className="font-semibold text-pine-800">Eligible (we will fix at no cost to you)</p>
                      <ul className="mt-2 space-y-1 text-stone">
                        <li>• Production defects</li>
                        <li>• Wrong product or colour supplied</li>
                        <li>• Business-caused damage</li>
                        <li>• Production measurement error, where your submitted measurements were correct</li>
                      </ul>
                    </div>
                    <div className="rounded-lg bg-rose-50 p-4">
                      <p className="font-semibold text-rose-700">Not eligible</p>
                      <ul className="mt-2 space-y-1 text-stone">
                        <li>• Incorrect measurements supplied by the customer</li>
                        <li>• Customer-selected wrong size</li>
                        <li>• Change of mind</li>
                        <li>• Customer-caused damage</li>
                        <li>• Differences from personal preference where your submitted specifications were followed</li>
                      </ul>
                      <p className="mt-2 text-xs text-stone">Custom-made items are not eligible for customer-caused issues.</p>
                    </div>
                    <p>If a business-caused error is confirmed, we will correct or replace the item, or agree another resolution at no cost to fix our mistake. To file a claim, use your order number on the <Link to="/track" className="font-medium text-pine-700 underline">track order</Link> page or <Link to="/contact" className="font-medium text-pine-700 underline">contact us</Link> within 14 days of receiving your order.</p>
                  </div>
                </>
              )}

              {active === 'shipping' && (
                <>
                  <h2 className="font-display text-2xl font-semibold text-pine-800">Delivery</h2>
                  <div className="mt-4 space-y-4 text-sm leading-relaxed text-stone">
                    <p><strong>Home delivery only.</strong> There is no pickup option. We deliver within Ota, across Ogun State, and nationwide within Nigeria. International delivery is currently unconfirmed and is not offered.</p>
                    <p><strong>Production timeline:</strong> Production takes {BRAND.productionDaysMin}–{BRAND.productionDaysMax} business days after full payment and owner approval. The owner must approve every order (and its measurements) before production starts.</p>
                    <p><strong>Delivery fees</strong> depend on your destination and are shown at checkout based on the delivery zone you select. There is <strong>no free delivery</strong> under any circumstance.</p>
                    <p>Once your order is dispatched, the owner enters the courier and tracking details, which appear on your <Link to="/track" className="font-medium text-pine-700 underline">order tracking</Link> page.</p>
                  </div>
                </>
              )}

              {active === 'privacy' && (
                <>
                  <h2 className="font-display text-2xl font-semibold text-pine-800">Privacy</h2>
                  <div className="mt-4 space-y-3 text-sm leading-relaxed text-stone">
                    <p>We collect only the information needed to fulfil your order: name, email, phone, delivery address, and any measurements you submit for custom-made items.</p>
                    <p>We never collect or store raw card numbers, CVVs or PINs. Payments are handled by a secure, tokenised provider (Paystack).</p>
                    <p>Your order data is private. Order tracking requires both your order number and the email used at checkout, so no one else can view your order.</p>
                    <p>If a newsletter is offered, it requires explicit consent — the sign-up is never pre-checked — and you can unsubscribe at any time.</p>
                  </div>
                </>
              )}

              {active === 'terms' && (
                <>
                  <h2 className="font-display text-2xl font-semibold text-pine-800">Terms</h2>
                  <div className="mt-4 space-y-3 text-sm leading-relaxed text-stone">
                    <p>All prices are in Nigerian Naira (₦). <strong>Full payment is required</strong> — no deposits or instalments.</p>
                    <p>Orders are reviewed and approved by the owner before production. The owner may reject an order that cannot be fulfilled; in that case any payment made will be addressed per the resolution agreed with you.</p>
                    <p>Custom-made items are made to your submitted specifications. Please ensure your measurements and selections are correct before placing your order.</p>
                    <p>By placing an order you agree to these terms and our returns and delivery policies.</p>
                  </div>
                </>
              )}

              {active === 'measurements' && (
                <>
                  <h2 className="font-display text-2xl font-semibold text-pine-800">Size Guide & Measurements</h2>
                  <div className="mt-4 space-y-3 text-sm leading-relaxed text-stone">
                    <p>The Tailors’ Corner uses its <strong>own official size chart</strong> — it is not a standard UK/US/EU chart. The owner will upload the official chart separately. We use its exact labels, units and measurements without converting or guessing.</p>
                    <p>For custom-made trousers you can either:</p>
                    <ul className="space-y-1">
                      <li>• Select a chart size and enter your desired trouser length, or</li>
                      <li>• Enter full custom measurements: waist, hips, lap (thigh) and trouser length.</li>
                    </ul>
                    <p>Your measurements are saved with your order and reviewed by the owner before production begins.</p>
                    <p className="rounded-lg bg-amber-50 p-3 text-amber-700">If the official chart is not yet published, please use the full custom measurements option on the product page so your order is not delayed.</p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
