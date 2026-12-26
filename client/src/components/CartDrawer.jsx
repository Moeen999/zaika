import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { useCart } from '../context/CartContext.jsx';
import { formatPKR, DELIVERY_FEE, FREE_DELIVERY_THRESHOLD } from '../lib/format.js';
import ItemImage from './ItemImage.jsx';
import QtyStepper from './QtyStepper.jsx';
import { ArrowRight, PartyPopper, ShoppingCart, X } from 'lucide-react';

import EmptyState from './EmptyState.jsx';

/** Slide-over shopping bag with a free-delivery progress meter. */
export default function CartDrawer() {
  const { items, isOpen, setIsOpen, setQty, removeItem, subtotal } = useCart();
  const navigate = useNavigate();

  // Escape closes the drawer and page scroll locks while it's open
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => e.key === 'Escape' && setIsOpen(false);
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, setIsOpen]);

  if (!isOpen) return null;

  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD || subtotal === 0 ? 0 : DELIVERY_FEE;
  const progress = Math.min(100, Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100));

  return (
    <div className="fixed inset-0 z-[80]">
      <div className="absolute inset-0 bg-ink-950/50 backdrop-blur-sm" onClick={() => setIsOpen(false)} aria-hidden="true" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className="absolute top-0 right-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
          <h2 className="font-display text-xl font-bold">
            Your bag {items.length > 0 && <span className="text-ink-400">({items.length})</span>}
          </h2>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close cart"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-lg font-bold text-ink-500 transition hover:bg-ink-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 px-4">
            <EmptyState
              icon={ShoppingCart}
              title="Your bag is empty"
              text="Explore the menu and add something delicious."
              actionLabel="Browse the menu"
              actionTo="/menu"
            />
          </div>
        ) : (
          <>
            {/* Free delivery meter */}
            <div className="border-b border-ink-100 px-5 py-3">
              {deliveryFee === 0 ? (
                <p className="flex items-center gap-1.5 text-sm font-bold text-emerald-700">
                  <PartyPopper className="h-4 w-4 shrink-0" aria-hidden="true" />
                  You've unlocked FREE delivery!
                </p>
              ) : (
                <p className="text-sm font-semibold text-ink-700">
                  Add <span className="font-bold text-brand-700">{formatPKR(FREE_DELIVERY_THRESHOLD - subtotal)}</span> more for free delivery
                </p>
              )}
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink-100" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
                <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${progress}%` }} />
              </div>
            </div>

            <ul className="flex-1 divide-y divide-ink-100 overflow-y-auto px-5">
              {items.map((item) => (
                <li key={item.id} className="flex gap-3 py-4">
                  <ItemImage item={item} className="h-16 w-16 shrink-0 rounded-xl" emojiSize="text-2xl" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-ink-900">{item.name}</p>
                    <p className="text-sm font-semibold text-brand-700">{formatPKR(item.price)}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <QtyStepper small value={item.qty} onChange={(q) => setQty(item.id, q)} />
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="text-xs font-bold text-ink-400 transition hover:text-red-600"
                        aria-label={`Remove ${item.name} from cart`}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-ink-100 px-5 py-4">
              <div className="flex items-center justify-between text-sm font-semibold text-ink-600">
                <span>Subtotal</span>
                <span>{formatPKR(subtotal)}</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-sm font-semibold text-ink-600">
                <span>Delivery</span>
                <span>{deliveryFee === 0 ? <span className="font-bold text-emerald-700">FREE</span> : formatPKR(deliveryFee)}</span>
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-dashed border-ink-200 pt-2 text-base font-bold text-ink-900">
                <span>Total</span>
                <span>{formatPKR(subtotal + deliveryFee)}</span>
              </div>
              <button
                type="button"
                className="btn-primary mt-4 w-full py-3 text-base"
                onClick={() => {
                  setIsOpen(false);
                  navigate('/checkout');
                }}
              >
                Checkout
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
              <p className="mt-2 text-center text-xs text-ink-400">
                or{' '}
                <Link to="/menu" onClick={() => setIsOpen(false)} className="font-bold text-brand-700 hover:underline">
                  keep browsing
                </Link>
              </p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
