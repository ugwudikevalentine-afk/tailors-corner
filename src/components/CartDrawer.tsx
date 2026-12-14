import { Link } from 'react-router-dom';
import { X, Trash2, ShoppingBag, ArrowRight, Ruler } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { ngn, classNames } from '../lib/format';
import { BRAND } from '../lib/constants';

export default function CartDrawer() {
  const { items, remove, updateQty, subtotal, drawerOpen, setDrawerOpen } = useCart();

  if (!drawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true" aria-label="Shopping Cart">
      <div
        className="absolute inset-0 bg-brand-950/50 backdrop-blur-xs transition-opacity"
        onClick={() => setDrawerOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col border-l border-border-subtle">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-brand-100 p-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-brand-900">
              <ShoppingBag className="h-5 w-5 text-gold-500" />
              Shopping Bag ({items.reduce((n, i) => n + i.quantity, 0)})
            </h2>
            <button
              onClick={() => setDrawerOpen(false)}
              className="rounded-full p-1.5 text-muted hover:bg-brand-50 hover:text-brand-900 transition"
              aria-label="Close cart"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Cart Content */}
          {items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
              <ShoppingBag className="h-12 w-12 text-brand-200" />
              <p className="mt-3 font-display text-base font-semibold text-brand-900">Your bag is empty</p>
              <p className="mt-1 text-xs text-muted">Discover our tall and bespoke trouser collections.</p>
              <Link
                to="/shop"
                onClick={() => setDrawerOpen(false)}
                className="mt-5 rounded-full bg-brand-900 px-6 py-2.5 text-xs font-bold text-white hover:bg-brand-950 transition"
              >
                Browse Shop
              </Link>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto p-5 divide-y divide-brand-100">
                {items.map((it, idx) => (
                  <div key={idx} className="py-4 first:pt-0 last:pb-0 flex gap-3.5">
                    <img
                      src={it.image}
                      alt={it.name}
                      className="h-20 w-16 rounded-xl object-cover border border-border-subtle shrink-0"
                    />

                    <div className="flex-1 flex flex-col">
                      <div className="flex justify-between items-start">
                        <h3 className="font-display text-sm font-bold text-brand-900 leading-snug">{it.name}</h3>
                        <button
                          onClick={() => remove(idx)}
                          className="text-muted hover:text-rose-600 p-1"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <p className="text-xs text-muted mt-0.5">
                        {it.colorName && <span>{it.colorName} · </span>}
                        <span className="font-semibold text-brand-900">{it.size}</span>
                      </p>

                      {/* Display Measurements Spec */}
                      {it.measurements && (
                        <div className="mt-1 rounded-md bg-brand-50 p-1.5 text-[10.5px] text-brand-900 border border-brand-100">
                          {it.measurements.chartSize ? (
                            <p>
                              Length: <strong>{it.measurements.desiredLength}</strong>
                            </p>
                          ) : (
                            <p>
                              W: {it.measurements.waist} | H: {it.measurements.hips} | L: {it.measurements.lap} | Len:{' '}
                              {it.measurements.length}
                            </p>
                          )}
                        </div>
                      )}

                      <div className="mt-auto pt-2 flex items-center justify-between">
                        <div className="flex items-center rounded-lg border border-border-subtle bg-surface">
                          <button
                            onClick={() => updateQty(idx, it.quantity - 1)}
                            className="px-2 py-0.5 text-xs text-muted hover:text-brand-900"
                          >
                            -
                          </button>
                          <span className="px-2 text-xs font-bold text-brand-900">{it.quantity}</span>
                          <button
                            onClick={() => updateQty(idx, it.quantity + 1)}
                            className="px-2 py-0.5 text-xs text-muted hover:text-brand-900"
                          >
                            +
                          </button>
                        </div>
                        <span className="text-xs font-bold text-brand-900">{ngn(it.price * it.quantity)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="border-t border-brand-100 p-5 bg-brand-50/40">
                <div className="flex justify-between text-sm mb-3">
                  <span className="font-medium text-muted">Subtotal</span>
                  <span className="font-bold text-brand-900 text-base">{ngn(subtotal)}</span>
                </div>
                <p className="text-[11px] text-muted mb-4">
                  * Tailoring takes {BRAND.productionDaysMin}–{BRAND.productionDaysMax} days after owner approval. Delivery fee calculated at checkout.
                </p>

                <div className="space-y-2">
                  <Link
                    to="/checkout"
                    onClick={() => setDrawerOpen(false)}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-900 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-md hover:bg-brand-950 transition"
                  >
                    Proceed to Checkout <ArrowRight className="h-4 w-4 text-gold-400" />
                  </Link>
                  <button
                    onClick={() => setDrawerOpen(false)}
                    className="w-full text-center text-xs font-semibold text-muted hover:text-brand-900 py-1"
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
