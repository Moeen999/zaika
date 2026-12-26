import Order from '../models/Order.js';
import MenuItem from '../models/MenuItem.js';
import User from '../models/User.js';
import { ApiError, assert } from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD, MAX_QTY_PER_ITEM } from '../utils/constants.js';

const PHONE_RX = /^[0-9+\-\s]{7,15}$/;

/** POST /api/orders — place an order from the client cart. */
export const createOrder = asyncHandler(async (req, res) => {
  const { items: requested, delivery, paymentMethod = 'cod' } = req.body;

  assert(Array.isArray(requested) && requested.length > 0, 400, 'Your cart is empty');
  assert(paymentMethod === 'cod', 400, 'Only cash on delivery is available');

  // ── Validate delivery details server-side (never trust the client) ──
  assert(delivery, 400, 'Delivery details are required');
  assert(delivery.name?.trim().length >= 2, 400, 'Recipient name is required');
  assert(PHONE_RX.test(delivery.phone?.trim() || ''), 400, 'Please provide a valid phone number');
  assert(delivery.street?.trim().length >= 5, 400, 'Please provide a full street address');
  assert(delivery.city?.trim().length >= 2, 400, 'Please provide a city');

  // ── Re-price every line from the DB so client-sent prices are ignored ──
  const ids = requested.map((i) => i.itemId);
  const dbItems = await MenuItem.find({ _id: { $in: ids }, isAvailable: true });
  const byId = new Map(dbItems.map((d) => [d._id.toString(), d]));

  const lineItems = requested.map((line) => {
    const dbItem = byId.get(line.itemId);
    assert(dbItem, 400, 'One of the items is no longer available — please refresh your cart');
    const qty = Number(line.qty);
    assert(Number.isInteger(qty) && qty >= 1 && qty <= MAX_QTY_PER_ITEM,
      400, `Quantity for "${dbItem.name}" must be between 1 and ${MAX_QTY_PER_ITEM}`);
    return {
      item: dbItem._id,
      name: dbItem.name,
      price: dbItem.price,
      qty,
      emoji: dbItem.emoji,
      image: dbItem.image,
    };
  });

  const subtotal = lineItems.reduce((sum, li) => sum + li.price * li.qty, 0);
  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;

  // Cash on delivery only — payment is collected by the rider, so it starts unpaid
  const paymentStatus = 'pending';

  const order = await Order.create({
    user: req.user._id,
    items: lineItems,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    paymentMethod,
    paymentStatus,
    delivery: {
      name: delivery.name.trim(),
      phone: delivery.phone.trim(),
      street: delivery.street.trim(),
      city: delivery.city.trim(),
      notes: delivery.notes?.trim() || '',
    },
    statusHistory: [{ status: 'pending', at: new Date() }],
  });

  // Remember the address so the checkout form pre-fills next time
  await User.findByIdAndUpdate(req.user._id, {
    address: `${order.delivery.street}, ${order.delivery.city}`,
    phone: order.delivery.phone,
  });

  res.status(201).json({ success: true, order });
});

/** GET /api/orders/my — the logged-in customer's order history. */
export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .sort('-createdAt')
    .limit(100)
    .lean();
  res.json({ success: true, count: orders.length, orders });
});

/** GET /api/orders/:id — order detail (owner or admin only). */
export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).lean();
  assert(order, 404, 'Order not found');

  const isOwner = order.user.toString() === req.user._id.toString();
  assert(isOwner || req.user.role === 'admin', 403, 'You can only view your own orders');

  res.json({ success: true, order });
});

/** PATCH /api/orders/:id/cancel — customer cancels while it's still early. */
export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  assert(order, 404, 'Order not found');
  assert(order.user.toString() === req.user._id.toString(), 403, 'You can only cancel your own orders');
  assert(
    ['pending', 'confirmed'].includes(order.status),
    400,
    'This order is already being prepared and can no longer be cancelled'
  );

  order.changeStatus('cancelled');
  await order.save();

  res.json({ success: true, order });
});
