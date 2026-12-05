import { createApp } from "./app.ts";
import { createDb } from "./db/client.ts";
import { runMigrations } from "./db/migrate.ts";

const PORT = 8000;

const databaseUrl = Deno.env.get("DATABASE_URL");
if (!databaseUrl) throw new Error("DATABASE_URL is not set. Copy .env.example to .env.");

const db = createDb(databaseUrl);
const applied = await runMigrations(db);
if (applied.length) console.log(`Applied migrations: ${applied.join(", ")}`);

const app = createApp({ db });
console.log(`Server running on http://localhost:${PORT}`);
await app.listen({ port: PORT });
