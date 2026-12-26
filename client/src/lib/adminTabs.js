import { STATUS_META } from './format.js';

/** Admin tab + dropdown labels — same wording as the customer side and dashboard. */
export const ORDER_FLOW_TABS = Object.fromEntries(
  Object.entries(STATUS_META).map(([status, meta]) => [status, meta.label])
);
