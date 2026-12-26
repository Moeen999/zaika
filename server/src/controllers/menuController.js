import MenuItem from '../models/MenuItem.js';
import { MENU_CATEGORIES, escapeRegex } from '../utils/constants.js';
import { assert } from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

/** GET /api/menu — public catalog with category filter, search and sorting. */
export const listMenu = asyncHandler(async (req, res) => {
  const { category, q, featured, sort = 'popular' } = req.query;

  const filter = { isAvailable: true };
  if (category && MENU_CATEGORIES.includes(category)) filter.category = category;
  if (featured === '1') filter.isFeatured = true;
  if (q && q.trim()) {
    const rx = new RegExp(escapeRegex(q.trim()), 'i');
    filter.$or = [{ name: rx }, { description: rx }];
  }

  const sortOptions = {
    popular: { isFeatured: -1, createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    newest: { createdAt: -1 },
    name: { name: 1 },
  };

  const items = await MenuItem.find(filter)
    .sort(sortOptions[sort] || sortOptions.popular)
    .lean();

  res.json({ success: true, count: items.length, categories: MENU_CATEGORIES, items });
});

/** GET /api/menu/:id — one item by id. */
export const getItem = asyncHandler(async (req, res) => {
  const item = await MenuItem.findById(req.params.id).lean();
  assert(item, 404, 'Menu item not found');
  res.json({ success: true, item });
});
