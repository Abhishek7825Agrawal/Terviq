import "server-only";
import pg from "pg";

const globalForPool = globalThis as typeof globalThis & {
  __terviqPgPool?: pg.Pool;
};

export function getPgPool(): pg.Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_NOT_CONFIGURED");

  if (!globalForPool.__terviqPgPool) {
    const pool = new pg.Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
    });
    // Log safe operational metadata without exposing credentials, hostnames, or SQL parameters.
    pool.on("error", (error: unknown) => {
      const code =
        typeof error === "object" && error !== null && "code" in error && typeof error.code === "string"
          ? error.code
          : "UNKNOWN";
      const name = error instanceof Error ? error.name : "PoolError";
      console.error(`[pg-pool] Idle client error (${name}, code=${code})`);
    });
    globalForPool.__terviqPgPool = pool;
  }

  return globalForPool.__terviqPgPool;
}
