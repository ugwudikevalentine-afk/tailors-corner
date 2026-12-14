import { Link } from 'react-router-dom';
import { Trash2, ArrowRight, ShoppingBag, ArrowLeft } from 'lucide-react';
import SEO from '../components/SEO';
import { useCart } from '../contexts/CartContext';
import { ngn } from '../lib/format';
import { BRAND } from '../lib/constants';

export default function Cart() {
  const { items, remove, updateQty, subtotal, clear } = useCart();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-muted" />
        <h1 className="mt-4 font-display text-2xl font-bold text-brand-900">Your shopping bag is empty</h1>
        <p className="mt-1 text-sm text-muted">Explore our curated collections of trousers designed for tall professionals.</p>
        <Link
          to="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-900 px-7 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-brand-950 transition"
        >
          Browse Shop <ArrowRight className="h-4 w-4 text-gold-400" />
        </Link>
      </div>
    );
  }

  return (
    <>
      <SEO title="Shopping Bag" description="Review your selected garments and custom sizing specifications before checkout." />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-bold text-brand-900">Shopping Bag</h1>
        <p className="mt-1 text-xs text-muted">Review items and measurements before proceeding to checkout.</p>

        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            {items.map((it, idx) => (
              <div
                key={idx}
                className="flex gap-4 rounded-2xl border border-border-subtle bg-white p-4 shadow-2xs"
              >
                <img
                  src={it.image}
                  alt={it.name}
                  className="h-28 w-22 rounded-xl object-cover border border-border-subtle shrink-0"
                />
                <div className="flex flex-1 flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <h3 className="font-display text-base font-bold text-brand-900">{it.name}</h3>
                      <button
                        onClick={() => remove(idx)}
                        className="text-muted hover:text-rose-600 p-1"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <p className="text-xs text-muted mt-1">
                      {it.colorName && <span>{it.colorName} · </span>}
                      <span className="font-semibold text-brand-900">{it.size}</span>
                    </p>

                    {it.measurements && (
                      <div className="mt-2 rounded-lg bg-brand-50 p-2 text-xs text-brand-900 border border-brand-100">
                        {it.measurements.chartSize ? (
                          <p>
                            Option A (Standard Size): Length = <strong>{it.measurements.desiredLength}</strong>
                          </p>
                        ) : (
                          <p>
                            Option B (Custom): Waist: {it.measurements.waist} | Hips: {it.measurements.hips} | Lap:{' '}
                            {it.measurements.lap} | Length: {it.measurements.length}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-brand-50 pt-3">
                    <div className="flex items-center rounded-lg border border-border-subtle bg-surface">
                      <button
                        onClick={() => updateQty(idx, it.quantity - 1)}
                        className="px-2.5 py-1 text-xs text-muted hover:text-brand-900 font-bold"
                      >
                        -
                      </button>
                      <span className="px-3 text-xs font-bold text-brand-900">{it.quantity}</span>
                      <button
                        onClick={() => updateQty(idx, it.quantity + 1)}
                        className="px-2.5 py-1 text-xs text-muted hover:text-brand-900 font-bold"
                      >
                        +
                      </button>
                    </div>
                    <span className="text-sm font-bold text-brand-900">{ngn(it.price * it.quantity)}</span>
                  </div>
                </div>
              </div>
            ))}

            <button
              onClick={clear}
              className="text-xs font-semibold text-muted hover:text-rose-600 transition"
            >
              Clear shopping bag
            </button>
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-2xl border border-border-subtle bg-white p-6 shadow-2xs">
              <h2 className="font-display text-lg font-bold text-brand-900">Summary</h2>
              <div className="mt-4 flex justify-between text-sm">
                <span className="text-muted">Subtotal</span>
                <span className="font-bold text-brand-900">{ngn(subtotal)}</span>
              </div>
              <div className="mt-2 flex justify-between text-xs text-muted">
                <span>Home Delivery</span>
                <span>Calculated at checkout</span>
              </div>

              <div className="mt-4 rounded-xl bg-brand-50 p-3.5 text-xs text-brand-900 border border-brand-100">
                <p className="font-semibold text-brand-800">Production Window</p>
                <p className="mt-0.5 text-muted">
                  Handcrafted within {BRAND.productionDaysMin}–{BRAND.productionDaysMax} business days following owner review and approval.
                </p>
              </div>

              <Link
                to="/checkout"
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-brand-900 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-md hover:bg-brand-950 transition"
              >
                Proceed to Checkout <ArrowRight className="h-4 w-4 text-gold-400" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
