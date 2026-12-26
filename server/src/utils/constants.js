/**
 * Shared business constants. The client mirrors the delivery-fee values so it
 * can show the same summary — the server remains the source of truth.
 */
export const DELIVERY_FEE = 99; // flat fee in PKR
export const FREE_DELIVERY_THRESHOLD = 1500; // subtotal (PKR) that qualifies for free delivery
export const MAX_QTY_PER_ITEM = 20;

export const ORDER_STATUSES = [
  'pending',
  'confirmed',
  'preparing',
  'out_for_delivery',
  'delivered',
  'cancelled',
];

export const MENU_CATEGORIES = [
  'Deals',
  'Burgers',
  'Pizza',
  'Desi',
  'Sandwiches & Wraps',
  'Desserts',
  'Drinks',
];

export const PAYMENT_METHODS = ['cod'];

/** Escapes user input before building a RegExp so special chars can't break the query. */
export const escapeRegex = (str = '') => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
