import mongoose from 'mongoose';
import { MENU_CATEGORIES } from '../utils/constants.js';

const menuItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Item name is required'],
      trim: true,
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [300, 'Description cannot exceed 300 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: MENU_CATEGORIES,
      index: true,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [1, 'Price must be at least Rs 1'],
    },
    // Path (/img/menu/burger.jpg) or full URL. Empty → client renders the emoji tile.
    image: { type: String, default: '' },
    // Fallback visual used when no photo is available
    emoji: { type: String, default: '🍽️' },
    // Admin can take items off the menu without deleting them
    isAvailable: { type: Boolean, default: true, index: true },
    // Featured items appear in the "Popular right now" section on the home page
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Text index powers the search bar (name + description)
menuItemSchema.index({ name: 'text', description: 'text' });

export default mongoose.model('MenuItem', menuItemSchema);
