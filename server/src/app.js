import path from 'node:path';
import fs from 'node:fs';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import mongoSanitize from 'express-mongo-sanitize';

import authRoutes from './routes/authRoutes.js';
import menuRoutes from './routes/menuRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { notFound, errorHandler } from './middleware/errors.js';

const app = express();

/* ── Security & parsing middleware ──
   helmet → secure HTTP headers
   cors   → only the frontend origins in CLIENT_URL may call the API
   mongoSanitize → strips keys starting with "$"/"." so NoSQL operator
   injection ($gt: {} etc.) can't reach the queries               */
app.use(helmet({ contentSecurityPolicy: false })); // CSP relaxed so the built SPA can be served same-origin with Google Fonts
app.use(
  cors({
    origin: (process.env.CLIENT_URL || 'http://localhost:5173').split(','),
  })
);
app.use(express.json({ limit: '50kb' })); // small payloads only — a cart needs no more
app.use(mongoSanitize());

if (process.env.NODE_ENV !== 'production') app.use(morgan('dev'));

/* ── API routes ── */
app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/health', (req, res) =>
  res.json({ success: true, message: 'Zaika API is running', uptime: process.uptime() })
);

/* ── Serve the built React app in production (single-port deploy) ── */
const clientDist = path.resolve(process.cwd(), '../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

/* ── 404 + central error handling must stay last ── */
app.use(notFound);
app.use(errorHandler);

export default app;
