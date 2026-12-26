import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Banknote, ShieldCheck, ShoppingBag } from 'lucide-react';

import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { orderAPI } from '../api/services.js';
import { formatPKR, DELIVERY_FEE, FREE_DELIVERY_THRESHOLD } from '../lib/format.js';
import ItemImage from '../components/ItemImage.jsx';
import EmptyState from '../components/EmptyState.jsx';

/**
 * Checkout: delivery form → POST /api/orders. Payment is cash on delivery.
 * The server re-prices everything, so the totals shown here are estimates
 * until the API confirms them.
 */
export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(() => {
    // Pre-fill from the logged-in profile. Saved addresses are "street…, city",
    // so only the LAST segment is the city — the street may contain commas.
    const parts = (user?.address || '').split(',').map((s) => s.trim()).filter(Boolean);
    const city = parts.pop() || '';
    const street = parts.join(', ');
    return { name: user?.name || '', phone: user?.phone || '', street, city, notes: '' };
  });
  const [errors, setErrors] = useState({});
  const [placing, setPlacing] = useState(false);

  const deliveryFee = useMemo(
    () => (subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE),
    [subtotal]
  );
  const total = subtotal + deliveryFee;

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          text="Add a few dishes before checking out."
          actionLabel="Browse the menu"
          actionTo="/menu"
        />
      </div>
    );
  }

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const validate = () => {
    const errs = {};
    if (!form.name.trim() || form.name.trim().length < 2) errs.name = 'Please enter the recipient name';
    if (!/^[0-9+\-\s]{7,15}$/.test(form.phone.trim())) errs.phone = 'Enter a valid phone number (e.g., 0300 1234567)';
    if (!form.street.trim() || form.street.trim().length < 5) errs.street = 'Enter the full street address';
    if (!form.city.trim() || form.city.trim().length < 2) errs.city = 'Enter your city';
    return errs;
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setPlacing(true);
    try {
      const r = await orderAPI.create({
        items: items.map((i) => ({ itemId: i.id, qty: i.qty })),
        delivery: form,
        paymentMethod: 'cod',
      });
      clear();
      navigate(`/orders/${r.order._id}`, { state: { justPlaced: true } });
    } catch (err) {
      setErrors({ submit: err.response?.data?.message || 'Could not place the order — please try again' });
      setPlacing(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold text-ink-900">Checkout</h1>
      <p className="mt-1 text-sm text-ink-500">You're a few seconds away from good food.</p>

      <form onSubmit={placeOrder} noValidate className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        {/* ── Left column: forms ── */}
        <div className="space-y-6">
          {/* Delivery details */}
          <section className="card p-6" aria-labelledby="delivery-heading">
            <h2 id="delivery-heading" className="font-display text-xl font-bold">Delivery details</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="chk-name" className="label">Recipient name</label>
                <input id="chk-name" className="input" value={form.name} onChange={set('name')} placeholder="e.g., Ali Raza" autoComplete="name" />
                {errors.name && <p className="field-error">{errors.name}</p>}
              </div>
              <div>
                <label htmlFor="chk-phone" className="label">Phone number</label>
                <input id="chk-phone" className="input" value={form.phone} onChange={set('phone')} placeholder="0300 1234567" inputMode="tel" autoComplete="tel" />
                {errors.phone && <p className="field-error">{errors.phone}</p>}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="chk-street" className="label">Street address</label>
                <input id="chk-street" className="input" value={form.street} onChange={set('street')} placeholder="House 12, Street 5, Gulberg III" autoComplete="street-address" />
                {errors.street && <p className="field-error">{errors.street}</p>}
              </div>
              <div>
                <label htmlFor="chk-city" className="label">City</label>
                <input id="chk-city" className="input" value={form.city} onChange={set('city')} placeholder="Lahore" autoComplete="address-level2" />
                {errors.city && <p className="field-error">{errors.city}</p>}
              </div>
              <div>
                <label htmlFor="chk-notes" className="label">Delivery notes <span className="font-normal text-ink-400">(optional)</span></label>
                <input id="chk-notes" className="input" value={form.notes} onChange={set('notes')} placeholder="Ring the bell twice" />
              </div>
            </div>
          </section>

          {/* Payment — cash on delivery only */}
          <section className="card p-6" aria-labelledby="payment-heading">
            <h2 id="payment-heading" className="font-display text-xl font-bold">Payment method</h2>
            <div className="mt-4 flex items-center gap-4 rounded-2xl border-2 border-brand-600 bg-brand-50 p-4">
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-brand-600"
                aria-hidden="true"
              >
                <Banknote className="h-6 w-6" />
              </span>
              <div>
                <p className="font-bold text-ink-900">Cash on delivery</p>
                <p className="text-xs text-ink-500">Pay the rider when your food arrives.</p>
              </div>
            </div>
          </section>
        </div>

        {/* ── Right column: summary ── */}
        <aside className="lg:sticky lg:top-24 lg:self-start" aria-label="Order summary">
          <div className="card p-6">
            <h2 className="font-display text-xl font-bold">Order summary</h2>
            <ul className="mt-4 divide-y divide-ink-100">
              {items.map((i) => (
                <li key={i.id} className="flex items-center gap-3 py-3">
                  <ItemImage item={i} className="h-12 w-12 shrink-0 rounded-lg" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-ink-900">{i.name}</p>
                    <p className="text-xs font-semibold text-ink-500">{i.qty} × {formatPKR(i.price)}</p>
                  </div>
                  <p className="text-sm font-bold text-ink-900">{formatPKR(i.price * i.qty)}</p>
                </li>
              ))}
            </ul>
            <div className="mt-4 space-y-1.5 border-t border-dashed border-ink-200 pt-4 text-sm font-semibold text-ink-600">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatPKR(subtotal)}</span></div>
              <div className="flex justify-between">
                <span>Delivery</span>
                <span>{deliveryFee === 0 ? <span className="font-bold text-emerald-700">FREE</span> : formatPKR(deliveryFee)}</span>
              </div>
              <div className="flex justify-between border-t border-ink-100 pt-2 text-base font-extrabold text-ink-900">
                <span>Total</span>
                <span>{formatPKR(total)}</span>
              </div>
            </div>

            {errors.submit && (
              <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700" role="alert">{errors.submit}</p>
            )}

            <button type="submit" className="btn-primary mt-5 w-full py-3.5 text-base" disabled={placing}>
              {placing ? 'Placing your order…' : `Place order · ${formatPKR(total)}`}
            </button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-ink-400">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Your details are used only to deliver this order.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
