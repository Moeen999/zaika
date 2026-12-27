import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';
import MenuItem from '../models/MenuItem.js';
import Order from '../models/Order.js';
import { connectDB } from '../config/db.js';

/* ── Demo accounts ─────────────────────────────────────────────────────── */
const ADMIN = { name: 'Zaika Admin', email: 'admin@zaika.pk', password: 'Admin@123', role: 'admin' };
const CUSTOMER = {
  name: 'Ali Raza',
  email: 'ali@zaika.pk',
  password: 'Customer@123',
  role: 'customer',
  phone: '0300 1234567',
  address: 'House 12, Street 5, Gulberg III, Lahore',
};

/* ── Menu catalogue ────────────────────────────────────────────────────── */
// `image` points at files bundled with the client (client/public/img/menu).
// If a photo file is missing the client automatically renders the emoji tile.
const ITEMS = [
  // Deals
  { name: 'Zaika Family Feast', category: 'Deals', price: 2450, emoji: '🍱', image: '/img/menu/family-feast.webp', isFeatured: true, description: '2 Mighty Zinger burgers + 1 large Chicken Tikka pizza + 1.5L drink. Feeds the whole family.' },
  { name: 'Solo Chicken Combo', category: 'Deals', price: 850, emoji: '🍟', image: '/img/menu/solo-combo.webp', isFeatured: false, description: 'Crispy chicken burger + regular fries + a soft drink. The perfect lunch for one.' },
  { name: 'Desi Duo Deal', category: 'Deals', price: 1150, emoji: '🍛', image: '/img/menu/desi-duo.webp', isFeatured: false, description: 'Half chicken karahi with 3 fresh naans, raita and salad — enough for two.' },

  // Burgers
  { name: 'Mighty Zinger Burger', category: 'Burgers', price: 620, emoji: '🍔', image: '/img/menu/burger-zinger.webp', isFeatured: true, description: 'Crunchy fried chicken fillet, mayo-lettuce and our signature spicy sauce in a toasted sesame bun.' },
  { name: 'Classic Beef Burger', category: 'Burgers', price: 550, emoji: '🍔', image: '/img/menu/burger-beef.webp', isFeatured: false, description: 'Grilled beef patty with cheddar cheese, pickles, onion and smoky burger sauce.' },
  { name: 'Double Decker Cheese', category: 'Burgers', price: 780, emoji: '🍔', image: '/img/menu/burger-double.webp', isFeatured: false, description: 'Two flame-grilled patties, double cheese and caramelised onions. Come hungry.' },
  { name: 'Crispy Chicken Burger', category: 'Burgers', price: 520, emoji: '🍔', image: '/img/menu/burger-crispy.webp', isFeatured: false, description: 'Golden fried chicken thigh with garlic mayo and crunchy slaw.' },

  // Pizza
  { name: 'Chicken Tikka Pizza (Large)', category: 'Pizza', price: 1450, emoji: '🍕', image: '/img/menu/pizza-tikka.webp', isFeatured: true, description: 'Desi-spiced chicken tikka chunks, onions, capsicum and mozzarella on our signature sauce.' },
  { name: 'Margherita Pizza (Medium)', category: 'Pizza', price: 990, emoji: '🍕', image: '/img/menu/pizza-margherita.webp', isFeatured: false, description: 'Classic tomato sauce, fresh basil and a blanket of melted mozzarella.' },
  { name: 'BBQ Chicken Pizza (Medium)', category: 'Pizza', price: 1320, emoji: '🍕', image: '/img/menu/pizza-bbq.webp', isFeatured: false, description: 'Smoky BBQ chicken, red onions and coriander on tangy BBQ base.' },

  // Desi
  { name: 'Chicken Biryani (Single)', category: 'Desi', price: 380, emoji: '🍛', image: '/img/menu/biryani-chicken.webp', isFeatured: true, description: 'Fragrant basmati rice layered with masala-marinated chicken, served with raita.' },
  { name: 'Beef Biryani (Single)', category: 'Desi', price: 450, emoji: '🍛', image: '/img/menu/biryani-beef.webp', isFeatured: false, description: 'Slow-cooked beef and saffron rice with our secret spice blend. Served with salan.' },
  { name: 'Chicken Karahi (Half)', category: 'Desi', price: 1050, emoji: '🍲', image: '/img/menu/karahi-chicken.webp', isFeatured: false, description: 'Wok-tossed chicken karahi in tomato and green chilli masala, finished with ginger.' },
  { name: 'Lahori Chargha (Whole)', category: 'Desi', price: 1250, emoji: '🍗', image: '/img/menu/chargha.webp', isFeatured: false, description: 'Whole steamed-then-fried chicken marinated in Lahori spices with lemon.' },
  { name: 'Seekh Kebab (4 pcs)', category: 'Desi', price: 640, emoji: '🍢', image: '/img/menu/seekh-kebab.webp', isFeatured: false, description: 'Charcoal-grilled minced beef kebabs with mint chutney and salad.' },
  { name: 'Chicken Samosa (2 pcs)', category: 'Desi', price: 160, emoji: '🥟', image: '/img/menu/samosa.webp', isFeatured: false, description: 'Crispy pastry triangles stuffed with spiced chicken — the perfect chai companion.' },

  // Sandwiches & Wraps
  { name: 'Chicken Club Sandwich', category: 'Sandwiches & Wraps', price: 590, emoji: '🥪', image: '/img/menu/club-sandwich.webp', isFeatured: false, description: 'Triple-decker with grilled chicken, fried egg, cheese and garlic mayo. Fries on the side.' },
  { name: 'Zinger Paratha Wrap', category: 'Sandwiches & Wraps', price: 480, emoji: '🌯', image: '/img/menu/paratha-wrap.webp', isFeatured: true, description: 'Zinger strips, chutney and onions rolled in a flaky tawa paratha.' },

  // Desserts
  { name: 'Chocolate Lava Cake', category: 'Desserts', price: 420, emoji: '🍰', image: '/img/menu/lava-cake.webp', isFeatured: true, description: 'Warm chocolate cake with a molten centre and a scoop of vanilla ice cream.' },
  { name: 'Strawberry Sundae', category: 'Desserts', price: 350, emoji: '🍨', image: '/img/menu/sundae.webp', isFeatured: false, description: 'Three scoops of creamy ice cream with strawberry sauce and nuts.' },
  { name: 'Gulab Jamun (4 pcs)', category: 'Desserts', price: 280, emoji: '🍮', image: '/img/menu/gulab-jamun.webp', isFeatured: false, description: 'Soft milk dumplings soaked in cardamom syrup — a timeless dessert.' },

  // Drinks
  { name: 'Fresh Lime Soda', category: 'Drinks', price: 220, emoji: '🥤', image: '/img/menu/lime-soda.webp', isFeatured: false, description: 'Cooling lemon fizz with mint — sweet, salted or mixed. Your call.' },
  { name: 'Cold Coffee', category: 'Drinks', price: 380, emoji: '☕', image: '/img/menu/cold-coffee.webp', isFeatured: false, description: 'Blended espresso, milk and ice topped with whipped cream.' },
  { name: 'Soft Drink (1.5L)', category: 'Drinks', price: 200, emoji: '🥤', image: '/img/menu/soft-drink.webp', isFeatured: false, description: 'Chilled 1.5 litre bottle — cola, orange or lemon-lime.' },
];

/** Seeds users, menu and a few sample orders. Wipes the collections first. */
export async function seedDatabase({ logCredentials = true } = {}) {
  await Promise.all([User.deleteMany({}), MenuItem.deleteMany({}), Order.deleteMany({})]);

  const admin = await User.create(ADMIN);
  const customer = await User.create(CUSTOMER);
  const menuItems = await MenuItem.insertMany(ITEMS);

  // A couple of historic orders so the admin dashboard has life on first load
  const pick = (name) => menuItems.find((m) => m.name === name);
  const now = Date.now();

  const sampleOrders = [
    {
      user: customer,
      items: [
        { item: pick('Chicken Biryani (Single)')._id, name: 'Chicken Biryani (Single)', price: 380, qty: 2, emoji: '🍛', image: '/img/menu/biryani-chicken.webp' },
        { item: pick('Fresh Lime Soda')._id, name: 'Fresh Lime Soda', price: 220, qty: 1, emoji: '🥤', image: '/img/menu/lime-soda.webp' },
      ],
      subtotal: 980,
      deliveryFee: 99,
      total: 1079,
      status: 'delivered',
      paymentMethod: 'cod',
      paymentStatus: 'paid',
      createdAt: new Date(now - 26 * 60 * 60 * 1000),
      historyOffsets: [26, 25, 24, 22.5, 21.5],
    },
    {
      user: customer,
      items: [
        { item: pick('Zaika Family Feast')._id, name: 'Zaika Family Feast', price: 2450, qty: 1, emoji: '🍱', image: '/img/menu/family-feast.webp' },
      ],
      subtotal: 2450,
      deliveryFee: 0,
      total: 2450,
      status: 'preparing',
      paymentMethod: 'cod',
      paymentStatus: 'pending',
      createdAt: new Date(now - 20 * 60 * 1000),
      historyOffsets: [20, 18, 15],
    },
    {
      user: customer,
      items: [
        { item: pick('Mighty Zinger Burger')._id, name: 'Mighty Zinger Burger', price: 620, qty: 2, emoji: '🍔', image: '/img/menu/burger-zinger.webp' },
        { item: pick('Soft Drink (1.5L)')._id, name: 'Soft Drink (1.5L)', price: 200, qty: 1, emoji: '🥤', image: '/img/menu/soft-drink.webp' },
      ],
      subtotal: 1440,
      deliveryFee: 99,
      total: 1539,
      status: 'pending',
      paymentMethod: 'cod',
      paymentStatus: 'pending',
      createdAt: new Date(now - 3 * 60 * 1000),
      historyOffsets: [3],
    },
  ];

  const statusFlow = {
    delivered: ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered'],
    preparing: ['pending', 'confirmed', 'preparing'],
    pending: ['pending'],
  };

  for (const so of sampleOrders) {
    const hoursAgo = so.historyOffsets[0];
    await Order.create({
      user: so.user,
      items: so.items,
      subtotal: so.subtotal,
      deliveryFee: so.deliveryFee,
      total: so.total,
      status: so.status,
      paymentMethod: so.paymentMethod,
      paymentStatus: so.paymentStatus,
      createdAt: new Date(now - hoursAgo * 60 * 60 * 1000),
      delivery: { name: CUSTOMER.name, phone: CUSTOMER.phone, street: 'House 12, Street 5', city: 'Lahore', notes: '' },
      statusHistory: statusFlow[so.status].map((status, i) => ({
        status,
        at: new Date(now - so.historyOffsets[i] * 60 * 60 * 1000),
      })),
    });
  }

  if (logCredentials) {
    console.log('──────────────────────────────────────────────────');
    console.log(`  Seed complete → ${menuItems.length} menu items, 3 sample orders`);
    console.log(`  Admin login    : admin@zaika.pk / Admin@123`);
    console.log(`  Customer login : ali@zaika.pk   / Customer@123`);
    console.log('──────────────────────────────────────────────────');
  }
}

/* Run directly: `npm run seed` */
const isDirectRun = process.argv[1] && process.argv[1].endsWith('seed.js');
if (isDirectRun) {
  const { usingMemory } = await connectDB();
  if (usingMemory) console.warn('[seed] Note: seeding an in-memory DB — data resets on restart.');
  await seedDatabase();
  await mongoose.disconnect();
  process.exit(0);
}
