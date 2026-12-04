import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema.ts";

// A pool keeps a few connections open and reuses them, instead of connecting for every query.
export function createDb(connectionString: string) {
  const pool = new pg.Pool({ connectionString });
  // An idle connection can be closed by the database (e.g. on restart). Without a listener,
  // that error would crash the whole server; the pool simply opens a new connection next time.
  pool.on("error", (err) => console.error("Database connection lost:", err.message));
  return drizzle(pool, { schema, casing: "snake_case" });
}

export type Db = ReturnType<typeof createDb>;
