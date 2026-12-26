import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { orderAPI } from '../api/services.js';
import StatusBadge from '../components/StatusBadge.jsx';
import Spinner from '../components/Spinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { formatPKR, formatDateTime } from '../lib/format.js';
import { Receipt } from 'lucide-react';

export default function MyOrders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    orderAPI
      .mine()
      .then((r) => setOrders(r.orders))
      .catch(() => setError('Could not load your orders — please refresh.'));
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold text-ink-900">My orders</h1>
      <p className="mt-1 text-sm text-ink-500">Everything you've ordered, newest first.</p>

      {error && <p className="mt-4 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">{error}</p>}
      {!orders && !error && <Spinner label="Fetching your orders…" />}

      {orders && orders.length === 0 && (
        <div className="mt-6">
          <EmptyState
            icon={Receipt}
            title="No orders yet"
            text="Your order history will appear here after your first meal."
            actionLabel="Start an order"
            actionTo="/menu"
          />
        </div>
      )}

      <ul className="mt-6 space-y-4">
        {orders?.map((order) => {
          const summary = order.items.map((i) => `${i.qty}× ${i.name}`).join(', ');
          return (
            <li key={order._id} className="card p-5 transition hover:shadow-md">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display text-lg font-bold text-ink-900">{order.orderNumber}</p>
                  <p className="text-xs font-semibold text-ink-500">Placed {formatDateTime(order.createdAt)}</p>
                </div>
                <StatusBadge status={order.status} />
              </div>
              <p className="mt-3 truncate text-sm text-ink-600">{summary}</p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-ink-100 pt-3">
                <p className="text-sm font-bold text-ink-900">
                  {formatPKR(order.total)}{' '}
                  <span className="ml-1 text-xs font-semibold text-ink-500">
                    · {order.paymentMethod === 'card' ? 'Paid by card' : 'Cash on delivery'}
                  </span>
                </p>
                <Link to={`/orders/${order._id}`} className="btn-outline px-4 py-2 text-xs">
                  {order.status === 'delivered' || order.status === 'cancelled' ? 'View details' : 'Track order'}
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
