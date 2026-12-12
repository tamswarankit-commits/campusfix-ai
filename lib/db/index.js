// Picks the database automatically:
//   DATABASE_URL set  -> PostgreSQL (Neon on Vercel)
//   not set           -> in-memory demo database
import * as postgres from "./postgres.js";
import * as memory from "./memory.js";

const hasPostgres = Boolean(process.env.DATABASE_URL || process.env.POSTGRES_URL);

export const DB_MODE = hasPostgres ? "postgres" : "memory";
const adapter = hasPostgres ? postgres : memory;

let ready = globalThis.__campusfixDbReady;

// Returns the database adapter after tables + demo data are ready.
export async function getDb() {
  if (!ready) {
    ready = adapter.init().catch((err) => {
      ready = globalThis.__campusfixDbReady = null; // allow retry on next request
      throw err;
    });
    globalThis.__campusfixDbReady = ready;
  }
  await ready;
  return adapter;
}
