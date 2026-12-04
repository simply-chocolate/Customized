import { fileURLToPath } from "node:url";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import type { Db } from "./client.ts";

const migrationsFolder = fileURLToPath(new URL("./migrations", import.meta.url));

// Applies the migrations the database hasn't had yet. Drizzle records the applied ones in its own table.
export async function runMigrations(db: Db): Promise<void> {
  await migrate(db, { migrationsFolder });
}
