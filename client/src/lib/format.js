/** Shared formatting helpers + status/category metadata used across pages. */

export const formatPKR = (n) => `Rs ${Number(n || 0).toLocaleString('en-PK')}`;

export const formatDateTime = (iso) =>
  new Date(iso).toLocaleString('en-PK', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });

/** The happy-path order lifecycle (cancelled branches off separately). */
export const STATUS_FLOW = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered'];

export const STATUS_META = {
  pending: { label: 'Order placed', badge: 'bg-amber-100 text-amber-800', dot: 'bg-amber-500' },
  confirmed: { label: 'Confirmed', badge: 'bg-blue-100 text-blue-800', dot: 'bg-blue-500' },
  preparing: { label: 'In the kitchen', badge: 'bg-orange-100 text-orange-800', dot: 'bg-orange-500' },
  out_for_delivery: { label: 'On the way', badge: 'bg-purple-100 text-purple-800', dot: 'bg-purple-500' },
  delivered: { label: 'Delivered', badge: 'bg-emerald-100 text-emerald-800', dot: 'bg-emerald-500' },
  cancelled: { label: 'Cancelled', badge: 'bg-red-100 text-red-700', dot: 'bg-red-500' },
};

/** Menu categories — must match MENU_CATEGORIES on the server. */
export const CATEGORIES = ['Deals', 'Burgers', 'Pizza', 'Desi', 'Sandwiches & Wraps', 'Desserts', 'Drinks'];

/** Mirrors the server's delivery rules (server stays the source of truth). */
export const DELIVERY_FEE = 99;
export const FREE_DELIVERY_THRESHOLD = 1500;
