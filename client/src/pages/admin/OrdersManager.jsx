import { useEffect, useState } from 'react';

import { adminAPI } from '../../api/services.js';
import { useToast } from '../../context/ToastContext.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import Spinner from '../../components/Spinner.jsx';
import { formatPKR, formatDateTime } from '../../lib/format.js';
import { RefreshCw } from 'lucide-react';

import { ORDER_FLOW_TABS } from '../../lib/adminTabs.js';

const ALL_STATUSES = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];

/** Incoming orders with status tabs, live polling and one-click status updates. */
export default function OrdersManager() {
  const { push } = useToast();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('');
  const [updating, setUpdating] = useState(false);

  const load = () =>
    adminAPI
      .listOrders()
      .then((r) => setOrders(r.orders))
      .catch(() => setError('Could not load orders.'));

  useEffect(() => {
    load();
    // Gentle polling so the kitchen sees new orders without a manual refresh
    const timer = setInterval(load, 15_000);
    return () => clearInterval(timer);
  }, []);

  const changeStatus = async (order, status) => {
    if (status === order.status) return;
    setUpdating(true);
    try {
      const r = await adminAPI.updateStatus(order._id, status);
      setOrders((prev) => prev.map((o) => (o._id === order._id ? r.order : o)));
      push('success', `${order.orderNumber} → ${ORDER_FLOW_TABS[r.order.status]}`);
    } catch (err) {
      push('error', err.response?.data?.message || 'Could not update the status');
    } finally {
      setUpdating(false);
    }
  };

  if (error) return <p className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">{error}</p>;
  if (!orders) return <Spinner label="Loading orders…" />;

  const visible = tab ? orders.filter((o) => o.status === tab) : orders;
  const countFor = (s) => (s ? orders.filter((o) => o.status === s).length : orders.length);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-ink-900">Orders</h1>
          <p className="flex items-center gap-1.5 text-sm text-ink-500"><RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Auto-refreshing every 15 seconds</p>
        </div>
        <button type="button" onClick={load} className="btn-outline">Refresh now</button>
      </div>

      {/* Status tabs */}
      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter orders by status">
        <button type="button" onClick={() => setTab('')} aria-pressed={!tab} className={`chip ${!tab ? 'chip-active' : ''}`}>
          All ({countFor('')})
        </button>
        {ALL_STATUSES.map((s) => (
          <button key={s} type="button" onClick={() => setTab(s === tab ? '' : s)} aria-pressed={s === tab} className={`chip ${s === tab ? 'chip-active' : ''}`}>
            {ORDER_FLOW_TABS[s]} ({countFor(s)})
          </button>
        ))}
      </div>

      {/* Orders table */}
      <div className="card mt-4 overflow-hidden">
        {/* `relative` keeps the dropdowns' hidden labels inside this scroll box */}
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[1008px] table-fixed">
            <thead className="bg-ink-50">
              {/* Fixed layout + explicit widths: stops the long "Items" text from squeezing the status dropdown */}
              <tr>
                <th className="th w-[110px]">Order</th>
                <th className="th w-[135px]">Customer</th>
                <th className="th w-[250px]">Items</th>
                <th className="th w-[115px]">Payment</th>
                <th className="th w-[95px]">Total</th>
                <th className="th w-[130px]">Placed</th>
                <th className="th w-[170px]">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {visible.map((o) => (
                <tr key={o._id} className="transition hover:bg-ink-50/60">
                  <td className="td font-bold whitespace-nowrap">{o.orderNumber}</td>
                  <td className="td">
                    <p className="font-semibold">{o.user?.name || o.delivery.name}</p>
                    <p className="text-xs text-ink-400">{o.user?.email || o.delivery.phone}</p>
                  </td>
                  <td className="td max-w-xs">
                    <p className="truncate text-ink-600" title={o.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}>
                      {o.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
                    </p>
                    <p className="text-xs text-ink-400">{o.delivery.street}, {o.delivery.city}</p>
                  </td>
                  <td className="td whitespace-nowrap">
                    <p className="text-xs font-semibold">{o.paymentMethod === 'card' ? 'Card' : 'Cash on delivery'}</p>
                    <p className={`text-xs font-bold ${o.paymentStatus === 'paid' ? 'text-emerald-700' : 'text-amber-700'}`}>
                      {o.paymentStatus}
                    </p>
                  </td>
                  <td className="td font-bold whitespace-nowrap">{formatPKR(o.total)}</td>
                  <td className="td text-xs text-ink-500 whitespace-nowrap">{formatDateTime(o.createdAt)}</td>
                  <td className="td">
                    {o.status === 'delivered' || o.status === 'cancelled' ? (
                      <StatusBadge status={o.status} />
                    ) : (
                      <div>
                        <label htmlFor={`st-${o._id}`} className="sr-only">Update status of {o.orderNumber}</label>
                        <select
                          id={`st-${o._id}`}
                          value={o.status}
                          disabled={updating}
                          onChange={(e) => changeStatus(o, e.target.value)}
                          className="input cursor-pointer py-1.5 text-xs font-bold"
                        >
                          {[o.status, ...ALL_STATUSES.filter((s) => s !== o.status)].map((s) => (
                            <option key={s} value={s}>{ORDER_FLOW_TABS[s]}</option>
                          ))}
                        </select>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {visible.length === 0 && (
                <tr><td colSpan={7} className="td py-10 text-center text-ink-500">No orders in this view yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
