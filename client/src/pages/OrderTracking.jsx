import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';

import { orderAPI } from '../api/services.js';
import { useToast } from '../context/ToastContext.jsx';
import StatusStepper from '../components/StatusStepper.jsx';
import ItemImage from '../components/ItemImage.jsx';
import Spinner from '../components/Spinner.jsx';
import { formatPKR, formatDateTime, STATUS_META } from '../lib/format.js';
import { PartyPopper, RefreshCw, SearchX } from 'lucide-react';

const ACTIVE = ['pending', 'confirmed', 'preparing', 'out_for_delivery'];

/** Live order tracker — auto-refreshes every 10 s while the order is active. */
export default function OrderTracking() {
  const { id } = useParams();
  const location = useLocation();
  const { push } = useToast();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const justPlaced = !!location.state?.justPlaced;

  const load = () =>
    orderAPI
      .get(id)
      .then((r) => setOrder(r.order))
      .catch(() => setError('Could not load this order. It may have been placed in a previous session.'));

  useEffect(() => {
    load();
    window.scrollTo(0, 0);
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Poll while the order is still moving through the pipeline
  useEffect(() => {
    if (!order || !ACTIVE.includes(order.status)) return;
    const timer = setInterval(load, 10_000);
    return () => clearInterval(timer);
  }, [order?.status, id]); // eslint-disable-line react-hooks/exhaustive-deps

  const cancelOrder = async () => {
    if (!window.confirm('Cancel this order? This cannot be undone.')) return;
    try {
      const r = await orderAPI.cancel(id);
      setOrder(r.order);
      push('info', 'Your order was cancelled');
    } catch (err) {
      push('error', err.response?.data?.message || 'Could not cancel the order');
    }
  };

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-5xl" aria-hidden="true"><SearchX className="h-12 w-12 text-ink-300" /></p>
        <h1 className="font-display mt-4 text-2xl font-bold">Order unavailable</h1>
        <p className="mt-2 text-sm text-ink-500">{error}</p>
        <Link to="/orders" className="btn-primary mt-6">My orders</Link>
      </div>
    );
  }

  if (!order) return <Spinner label="Tracking your order…" />;

  const meta = STATUS_META[order.status];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      {justPlaced && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5" role="status">
          <p className="font-display flex items-center gap-2 text-lg font-bold text-emerald-800">
            <PartyPopper className="h-5 w-5 shrink-0" aria-hidden="true" />
            Order {order.orderNumber} confirmed!
          </p>
          <p className="mt-1 text-sm font-semibold text-emerald-700">
            Our kitchen is on it — estimated delivery in 30–45 minutes. This page updates automatically.
          </p>
        </div>
      )}

      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-ink-900">{order.orderNumber}</h1>
          <p className="text-sm font-semibold text-ink-500">Placed {formatDateTime(order.createdAt)}</p>
        </div>
        <span className={`badge px-3 py-1.5 text-sm ${meta.badge}`}>
          {order.status === 'out_for_delivery' ? 'On the way' : meta.label}
        </span>
      </div>

      {/* Progress rail */}
      <div className="card mt-6 p-6">
        <StatusStepper status={order.status} history={order.statusHistory} />
        {ACTIVE.includes(order.status) && (
          <p className="mt-5 flex items-center justify-center gap-1.5 text-xs font-semibold text-ink-400">
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Auto-refreshing every 10 seconds
          </p>
        )}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Items */}
        <div className="card p-6">
          <h2 className="font-display text-lg font-bold">Your food</h2>
          <ul className="mt-3 divide-y divide-ink-100">
            {order.items.map((i, idx) => (
              <li key={idx} className="flex items-center gap-3 py-3">
                <ItemImage item={i} className="h-12 w-12 shrink-0 rounded-lg" emojiSize="text-xl" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-ink-900">{i.name}</p>
                  <p className="text-xs font-semibold text-ink-500">{i.qty} × {formatPKR(i.price)}</p>
                </div>
                <p className="text-sm font-bold">{formatPKR(i.price * i.qty)}</p>
              </li>
            ))}
          </ul>
          <div className="mt-3 space-y-1 border-t border-dashed border-ink-200 pt-3 text-sm font-semibold text-ink-600">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatPKR(order.subtotal)}</span></div>
            <div className="flex justify-between">
              <span>Delivery</span>
              <span>{order.deliveryFee === 0 ? 'FREE' : formatPKR(order.deliveryFee)}</span>
            </div>
            <div className="flex justify-between text-base font-extrabold text-ink-900">
              <span>Total</span>
              <span>{formatPKR(order.total)}</span>
            </div>
            <p className="pt-1 text-xs text-ink-500">
              {order.paymentMethod === 'card'
                ? 'Paid by card'
                : order.paymentStatus === 'paid'
                  ? 'Cash — collected on delivery'
                  : 'Cash on delivery — pay the rider'}
            </p>
          </div>
        </div>

        {/* Delivery info */}
        <div className="card self-start p-6">
          <h2 className="font-display text-lg font-bold">Delivering to</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div><dt className="font-bold text-ink-800">Name</dt><dd className="text-ink-600">{order.delivery.name}</dd></div>
            <div><dt className="font-bold text-ink-800">Phone</dt><dd className="text-ink-600">{order.delivery.phone}</dd></div>
            <div><dt className="font-bold text-ink-800">Address</dt><dd className="text-ink-600">{order.delivery.street}, {order.delivery.city}</dd></div>
            {order.delivery.notes && <div><dt className="font-bold text-ink-800">Notes</dt><dd className="text-ink-600">{order.delivery.notes}</dd></div>}
          </dl>
          {ACTIVE.includes(order.status) && (
            <button type="button" onClick={cancelOrder} className="btn-outline mt-5 w-full text-red-600 hover:border-red-400 hover:text-red-700">
              Cancel order
            </button>
          )}
          <Link to="/menu" className="btn-ghost mt-2 w-full">Order something else</Link>
        </div>
      </div>
    </div>
  );
}
