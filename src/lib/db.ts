import { Pool } from "pg";

declare global {
  var __pgPool: Pool | undefined;
}

function getDatabaseUrl() {
  const value = process.env.DATABASE_URL;
  if (!value) {
    throw new Error("DATABASE_URL is not set.");
  }
  return value;
}

export const pool =
  globalThis.__pgPool ??
  new Pool({
    connectionString: getDatabaseUrl(),
  });

if (process.env.NODE_ENV !== "production") {
  globalThis.__pgPool = pool;
}
