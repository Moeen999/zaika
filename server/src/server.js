import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';

const PORT = process.env.PORT || 5000;

async function bootstrap() {
  const { usingMemory } = await connectDB();

  // The in-memory database starts empty every run, so seed demo data
  // automatically — with Atlas, `npm run seed` is the explicit way.
  if (usingMemory) {
    const { seedDatabase } = await import('./seed/seed.js');
    await seedDatabase({ logCredentials: false });
  }

  app.listen(PORT, () => {
    console.log(`[server] Zaika API listening on http://localhost:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('[server] Failed to start:', err.message);
  process.exit(1);
});
