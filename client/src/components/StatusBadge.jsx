import { STATUS_META } from '../lib/format.js';

/** Colored pill for an order status. */
export default function StatusBadge({ status }) {
  const meta = STATUS_META[status] || { label: status, badge: 'bg-ink-100 text-ink-700' };
  return <span className={`badge ${meta.badge}`}>{meta.label}</span>;
}
