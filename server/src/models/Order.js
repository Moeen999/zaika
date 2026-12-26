import mongoose from 'mongoose';
import { ORDER_STATUSES } from '../utils/constants.js';

/**
 * Line items are snapshotted (name/price copied at purchase time) so historic
 * orders stay accurate even if the admin later edits or deletes a menu item.
 */
const orderItemSchema = new mongoose.Schema(
  {
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem', required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    qty: { type: Number, required: true, min: 1 },
    emoji: { type: String, default: '🍽️' },
    image: { type: String, default: '' },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, unique: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (v) => Array.isArray(v) && v.length > 0,
        message: 'Order must contain at least one item',
      },
    },
    subtotal: { type: Number, required: true, min: 0 },
    deliveryFee: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: { values: ORDER_STATUSES, message: 'Invalid order status' },
      default: 'pending',
      index: true,
    },
    paymentMethod: { type: String, enum: ['cod', 'card'], default: 'cod' },
    // Cash on delivery is marked paid once the order is delivered
    paymentStatus: { type: String, enum: ['pending', 'paid'], default: 'pending' },
    delivery: {
      name: { type: String, required: true, trim: true, maxlength: 60 },
      phone: { type: String, required: true, trim: true },
      street: { type: String, required: true, trim: true, maxlength: 200 },
      city: { type: String, required: true, trim: true, maxlength: 60 },
      notes: { type: String, trim: true, maxlength: 200, default: '' },
    },
    // Audit trail powering the tracking timeline on the client
    statusHistory: [
      {
        status: { type: String, required: true },
        at: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

// Human-friendly order number, e.g. ZK-4F7K2Q
orderSchema.pre('validate', function (next) {
  if (this.orderNumber) return next();
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  this.orderNumber = `ZK-${random}`;
  next();
});

/** Updates the status and records the change in the history trail. */
orderSchema.methods.changeStatus = function (newStatus) {
  this.status = newStatus;
  this.statusHistory.push({ status: newStatus, at: new Date() });
};

export default mongoose.model('Order', orderSchema);
