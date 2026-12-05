import { migrationSource } from "../../migrations/index.ts";
import { createDb, type Db } from "./client.ts";

// Applies the migrations the database hasn't had yet. Knex records them in its knex_migrations table.
export async function runMigrations(db: Db): Promise<string[]> {
  const [, applied] = await db.migrate.latest({ migrationSource });
  return applied;
}

// `deno task db:rollback` undoes the last batch of migrations (their `down` functions).
if (import.meta.main && Deno.args.includes("--rollback")) {
  const db = createDb(Deno.env.get("DATABASE_URL")!);
  const [, rolledBack] = await db.migrate.rollback({ migrationSource });
  console.log(`Rolled back: ${rolledBack.join(", ") || "nothing"}`);
  await db.destroy();
}
