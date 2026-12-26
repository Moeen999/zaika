import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { adminAPI } from '../../api/services.js';
import StatusBadge from '../../components/StatusBadge.jsx';
import Spinner from '../../components/Spinner.jsx';
import { ArrowRight, Banknote, Hourglass, Plus, Receipt, Store, UtensilsCrossed } from 'lucide-react';

import { formatPKR, formatDateTime } from '../../lib/format.js';
import ItemIcon from '../../components/ItemIcon.jsx';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    adminAPI
      .stats()
      .then(setData)
      .catch(() => setError('Could not load dashboard stats.'));
  }, []);

  if (error) return <p className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">{error}</p>;
  if (!data) return <Spinner label="Crunching the numbers…" />;

  const { stats, recentOrders } = data;

  const cards = [
    { label: 'Total revenue', value: formatPKR(stats.revenue), icon: Banknote, accent: 'bg-emerald-50 text-emerald-800' },
    { label: 'Orders placed', value: stats.orders, icon: Receipt, accent: 'bg-blue-50 text-blue-800' },
    { label: 'Pending review', value: stats.pendingOrders, icon: Hourglass, accent: 'bg-amber-50 text-amber-800' },
    { label: 'Menu items', value: stats.menuCount, icon: UtensilsCrossed, accent: 'bg-brand-50 text-brand-800' },
  ];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-ink-900">Dashboard</h1>
          <p className="text-sm text-ink-500">Today's heartbeat of the kitchen.</p>
        </div>
        <Link to="/admin/orders" className="btn-primary">Manage orders
          <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
      </div>

      {/* Stat cards */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="card p-5">
            <span className={`badge px-2 py-1 ${c.accent}`} aria-hidden="true"><c.icon className="h-6 w-6" /></span>
            <p className="font-display mt-3 text-2xl font-extrabold text-ink-900">{c.value}</p>
            <p className="text-xs font-bold text-ink-500">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Top sellers */}
        <div className="card p-6">
          <h2 className="font-display text-lg font-bold">Top sellers</h2>
          {stats.topItems.length === 0 ? (
            <p className="mt-3 text-sm text-ink-500">No sales yet — orders will appear here.</p>
          ) : (
            <ol className="mt-4 space-y-3">
              {stats.topItems.map((t, i) => (
                <li key={t._id} className="flex items-center gap-3">
                  <span className="badge h-7 w-7 justify-center bg-ink-100 text-sm" aria-hidden="true">{i + 1}</span>
                  <ItemIcon emoji={t.emoji} className="h-6 w-6 shrink-0 text-brand-600" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-ink-900">{t._id}</p>
                    <p className="text-xs text-ink-500">{t.sold} sold · {formatPKR(t.revenue)}</p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>

        {/* Status breakdown */}
        <div className="card p-6">
          <h2 className="font-display text-lg font-bold">Orders by status</h2>
          {stats.statusBreakdown.length === 0 ? (
            <p className="mt-3 text-sm text-ink-500">No orders yet.</p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {stats.statusBreakdown.map((s) => (
                <li key={s._id} className="flex items-center justify-between">
                  <StatusBadge status={s._id} />
                  <span className="text-sm font-bold text-ink-900">{s.count}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Quick actions */}
        <div className="card p-6">
          <h2 className="font-display text-lg font-bold">Quick actions</h2>
          <div className="mt-4 space-y-2">
            <Link to="/admin/menu" className="btn-outline w-full justify-start"><Plus className="h-4 w-4" aria-hidden="true" /> Add or edit menu items</Link>
            <Link to="/admin/orders" className="btn-outline w-full justify-start"><Receipt className="h-4 w-4" aria-hidden="true" /> Review incoming orders</Link>
            <Link to="/" className="btn-ghost w-full justify-start"><Store className="h-4 w-4" aria-hidden="true" /> View the storefront</Link>
          </div>
          <p className="mt-4 rounded-xl bg-amber-50 p-3 text-xs font-semibold text-amber-800">
            {stats.pendingOrders > 0
              ? `${stats.pendingOrders} order${stats.pendingOrders === 1 ? '' : 's'} waiting for confirmation`
              : 'No pending orders — all caught up!'}
          </p>
        </div>
      </div>

      {/* Recent orders */}
      <div className="card mt-6 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4">
          <h2 className="font-display text-lg font-bold">Recent orders</h2>
          <Link to="/admin/orders" className="text-sm font-bold text-brand-700 hover:underline">View all</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead className="bg-ink-50">
              <tr>
                <th className="th">Order</th>
                <th className="th">Customer</th>
                <th className="th">Items</th>
                <th className="th">Total</th>
                <th className="th">Status</th>
                <th className="th">Placed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {recentOrders.map((o) => (
                <tr key={o._id} className="transition hover:bg-ink-50/60">
                  <td className="td font-bold">{o.orderNumber}</td>
                  <td className="td">
                    <p className="font-semibold">{o.user?.name || '—'}</p>
                    <p className="text-xs text-ink-400">{o.user?.email}</p>
                  </td>
                  <td className="td text-ink-600">{o.items.reduce((s, i) => s + i.qty, 0)} items</td>
                  <td className="td font-bold">{formatPKR(o.total)}</td>
                  <td className="td"><StatusBadge status={o.status} /></td>
                  <td className="td text-xs text-ink-500">{formatDateTime(o.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
