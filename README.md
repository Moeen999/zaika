# Zaika — Online Food Ordering System (WD-46)

Final project for **Web Development (CS/IT/SE)** — full-stack track, topic **WD-46**.
A restaurant ordering web app with customer and admin portals: browse the menu, build a
cart, check out, track the order live — and manage menu items and incoming orders.

**Author:** _your name / roll number_

---

## Tech stack

| Layer     | Technology                                             |
| --------- | ------------------------------------------------------ |
| Front end | React 19, Vite, Tailwind CSS v4, React Router, Axios   |
| Back end  | Node.js, Express 4 (**ES Modules**), JWT, bcrypt, Helmet, express-rate-limit, express-mongo-sanitize |
| Database  | MongoDB (Atlas) via Mongoose — or an in-memory MongoDB for offline demos |

## Features

**Customer**
- Home page with categories and popular items
- Menu with category filter, live search (debounced) and sorting; item detail page
- Cart drawer: quantities, remove, subtotal, delivery fee, free-delivery meter — saved in `localStorage`
- Checkout with client-side **and** server-side validation; cash on delivery
- Order history and live order tracking (auto-refresh) with cancel-while-early
- Register / login

**Admin** (role-based)
- Dashboard: revenue, order counts, top sellers, status breakdown, recent orders
- Menu management: create, edit, delete, availability toggle, featured flag
- Orders: filter by status, update status through the kitchen pipeline

**Security & quality**
- Hashed passwords (bcrypt), signed JWTs, role middleware on every `/api/admin` route
- Helmet headers, CORS allow-list, rate limiting on auth, 50 KB JSON limit
- NoSQL-operator sanitization + type checks; Mongoose typed queries only (no raw SQL/strings)
- The server re-prices every order from the database — client-sent prices are ignored
- Order items are snapshotted, so history stays correct if a menu item is edited or deleted
- Responsive (phone / tablet / desktop), semantic HTML, labels, ARIA states, visible focus rings, alt text

## Project structure

```
server/                  Node + Express API (ES Modules)
  src/
    config/db.js         MongoDB connection + in-memory fallback
    models/              User, MenuItem, Order (Mongoose schemas)
    controllers/         auth, menu, order, admin
    routes/              auth, menu, order, admin routers
    middleware/          auth (JWT + roles), errors
    utils/               ApiError, asyncHandler, constants
    seed/seed.js         demo users, menu, sample orders
    app.js  server.js    Express app and entry point
  .env                   PORT, CLIENT_URL, MONGODB_URI, JWT_SECRET
client/                  React + Vite + Tailwind CSS
  public/img/            food photos
  src/
    api/                 axios instance + service wrappers
    components/          Navbar, CartDrawer, ItemCard, Modal, …
    context/             Auth, Cart, Toast
    lib/                 formatters + status metadata
    pages/               storefront pages and admin/
```

## Getting started

Requires **Node.js 18+**.

```bash
# 1. Install dependencies
cd server && npm install
cd ../client && npm install

# 2. Add your MongoDB Atlas connection string
#    open server/.env and paste it into MONGODB_URI
#    (database name goes at the end, e.g. ...mongodb.net/zaika?retryWrites=true&w=majority)

# 3. Load demo data (run once, from the server folder)
cd server && npm run seed

# 4. Run both servers — terminal A
cd server && npm run dev
#    terminal B
cd client && npm run dev
```

Open **http://localhost:5173**.

> **No Atlas link yet?** Leave `MONGODB_URI` empty: the server starts an in-memory
> MongoDB and seeds it automatically, so the app still runs offline. Data resets on
> every restart, and the first start downloads a ~600 MB MongoDB binary once.

**Demo accounts**

| Role     | Email          | Password       |
| -------- | -------------- | -------------- |
| Admin    | admin@zaika.pk | Admin@123      |
| Customer | ali@zaika.pk   | Customer@123   |

**Production build** — Express serves the built app from one port:

```bash
cd client && npm run build
cd ../server && npm start      # → http://localhost:5000
```

## API reference

Base URL: `/api`. Protected routes need `Authorization: Bearer <token>`.

| Method | Route                              | Access     | Purpose                              |
| ------ | ---------------------------------- | ---------- | ------------------------------------ |
| POST   | `/auth/register`                   | public     | Create account, return token         |
| POST   | `/auth/login`                      | public     | Log in (rate limited)                |
| GET    | `/auth/me`                         | user       | Current profile                      |
| GET    | `/menu`                            | public     | List items — `category`, `q`, `sort`, `featured=1` |
| GET    | `/menu/:id`                        | public     | One item                             |
| POST   | `/orders`                          | user       | Place an order                       |
| GET    | `/orders/my`                       | user       | Own order history                    |
| GET    | `/orders/:id`                      | owner/admin| Order detail                         |
| PATCH  | `/orders/:id/cancel`               | owner      | Cancel while pending/confirmed       |
| GET    | `/admin/stats`                     | admin      | Dashboard numbers                    |
| GET    | `/admin/menu`                      | admin      | All items incl. unavailable          |
| POST   | `/admin/menu`                      | admin      | Create item                          |
| PUT    | `/admin/menu/:id`                  | admin      | Update item                          |
| DELETE | `/admin/menu/:id`                  | admin      | Delete item                          |
| GET    | `/admin/orders`                    | admin      | All orders — optional `status`       |
| PUT    | `/admin/orders/:id/status`         | admin      | Update order status                  |
| GET    | `/health`                          | public     | Health check                         |

**Business rules** — flat delivery fee **Rs 99**, free above **Rs 1,500**; max 20 of any
item; statuses `pending → confirmed → preparing → out_for_delivery → delivered` (or `cancelled`).

## Notes

- Payment is **cash on delivery only** — no card details are ever collected.
- Food photos are free-to-use images from Unsplash and Pexels, stored locally in
  `client/public/img/` as compressed WebP files (about 50% smaller than the originals).
