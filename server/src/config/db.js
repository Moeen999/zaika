import mongoose from 'mongoose';

/**
 * Connects to MongoDB.
 *
 * Priority order:
 *  1. MONGODB_URI from .env (your MongoDB Atlas cluster)
 *  2. In-memory MongoDB fallback (offline demo mode) so the project always
 *     runs — useful for a viva/demo without internet. Data is not persistent
 *     in this mode and the server auto-seeds it on every start.
 */
export async function connectDB() {
  let uri = process.env.MONGODB_URI;
  let usingMemory = false;

  if (!uri) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const mem = await MongoMemoryServer.create();
    uri = mem.getUri('zaika');
    usingMemory = true;
    console.warn(
      '\n[db] MONGODB_URI is empty → starting in-memory MongoDB (offline demo mode).\n' +
        '[db] Data will reset on restart. Paste your Atlas URI into server/.env to persist data.\n'
    );
  }

  // family: 4 forces IPv4 — avoids a ~30-second stall on networks where IPv6 to Atlas hangs
  await mongoose.connect(uri, { family: 4 });

  const label = usingMemory ? 'in-memory MongoDB (offline demo mode)' : mongoose.connection.host;
  console.log(`[db] MongoDB connected → ${label}`);

  return { usingMemory };
}
