import Order from '../models/Order.js';
import MenuItem from '../models/MenuItem.js';
import { assert } from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { MENU_CATEGORIES, ORDER_STATUSES } from '../utils/constants.js';

/* ─────────────────────────── Menu management ─────────────────────────── */

/** GET /api/admin/menu — full catalog including unavailable items. */
export const listAllItems = asyncHandler(async (req, res) => {
  const items = await MenuItem.find().sort('category name').lean();
  res.json({ success: true, count: items.length, items });
});

/** POST /api/admin/menu — create a menu item. */
export const createItem = asyncHandler(async (req, res) => {
  const { name, description, category, price, image = '', emoji = '🍽️', isAvailable = true, isFeatured = false } = req.body;

  assert(name?.trim().length >= 2, 400, 'Item name is required');
  assert(description?.trim().length >= 5, 400, 'Please add a short description');
  assert(MENU_CATEGORIES.includes(category), 400, 'Please choose a valid category');
  const priceNum = Number(price);
  assert(Number.isFinite(priceNum) && priceNum >= 1, 400, 'Price must be at least Rs 1');

  const item = await MenuItem.create({ name, description, category, price: priceNum, image, emoji, isAvailable, isFeatured });
  res.status(201).json({ success: true, item });
});

/** PUT /api/admin/menu/:id — update any field of a menu item. */
export const updateItem = asyncHandler(async (req, res) => {
  const item = await MenuItem.findById(req.params.id);
  assert(item, 404, 'Menu item not found');

  const allowed = ['name', 'description', 'category', 'price', 'image', 'emoji', 'isAvailable', 'isFeatured'];
  for (const key of allowed) {
    if (req.body[key] !== undefined) item[key] = req.body[key];
  }
  await item.save(); // runValidators catches bad categories/prices

  res.json({ success: true, item });
});

/** DELETE /api/admin/menu/:id — remove an item (past orders keep their snapshot). */
export const deleteItem = asyncHandler(async (req, res) => {
  const item = await MenuItem.findByIdAndDelete(req.params.id);
  assert(item, 404, 'Menu item not found');
  res.json({ success: true, message: `"${item.name}" was removed from the menu` });
});

/* ─────────────────────────── Order management ─────────────────────────── */

/** GET /api/admin/orders — all orders, optionally filtered by status. */
export const listAllOrders = asyncHandler(async (req, res) => {
  const filter = ORDER_STATUSES.includes(req.query.status) ? { status: req.query.status } : {};
  const orders = await Order.find(filter)
    .sort('-createdAt')
    .limit(200)
    .populate('user', 'name email')
    .lean();
  res.json({ success: true, count: orders.length, orders });
});

/** PUT /api/admin/orders/:id/status — advance an order through the kitchen pipeline. */
export const updateOrderStatus = asyncHandler(async (req, res) => {
  assert(ORDER_STATUSES.includes(req.body.status), 400, 'Invalid order status');

  const order = await Order.findById(req.params.id);
  assert(order, 404, 'Order not found');
  assert(order.status !== req.body.status, 400, 'Order is already in that status');
  assert(order.status !== 'delivered', 400, 'Delivered orders cannot be changed');
  assert(order.status !== 'cancelled', 400, 'Cancelled orders cannot be changed');

  order.changeStatus(req.body.status);
  // Cash on delivery is settled when the rider hands the food over
  if (req.body.status === 'delivered' && order.paymentMethod === 'cod') {
    order.paymentStatus = 'paid';
  }
  await order.save();

  res.json({ success: true, order });
});

/* ─────────────────────────── Dashboard stats ─────────────────────────── */

/** GET /api/admin/stats — headline numbers + recent activity for the dashboard. */
export const getStats = asyncHandler(async (req, res) => {
  const [aggregate] = await Order.aggregate([
    { $match: { status: { $ne: 'cancelled' } } },
    { $group: { _id: null, revenue: { $sum: '$total' }, orders: { $sum: 1 } } },
  ]);

  const pendingOrders = await Order.countDocuments({ status: 'pending' });
  const activeOrders = await Order.countDocuments({ status: { $in: ['confirmed', 'preparing', 'out_for_delivery'] } });
  const menuCount = await MenuItem.countDocuments();

  const topItems = await Order.aggregate([
    { $match: { status: { $ne: 'cancelled' } } },
    { $unwind: '$items' },
    { $group: { _id: '$items.name', emoji: { $first: '$items.emoji' }, sold: { $sum: '$items.qty' }, revenue: { $sum: { $multiply: ['$items.price', '$items.qty'] } } } },
    { $sort: { sold: -1 } },
    { $limit: 5 },
  ]);

  const recentOrders = await Order.find()
    .sort('-createdAt')
    .limit(8)
    .populate('user', 'name email')
    .lean();

  const statusBreakdown = await Order.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  res.json({
    success: true,
    stats: {
      revenue: aggregate?.revenue || 0,
      orders: aggregate?.orders || 0,
      pendingOrders,
      activeOrders,
      menuCount,
      topItems,
      statusBreakdown,
    },
    recentOrders,
  });
});
