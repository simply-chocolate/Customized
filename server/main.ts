import { createApp } from "./app.ts";
import { createDb } from "./db/client.ts";
import { runMigrations } from "./db/migrate.ts";

const PORT = 8000;

const databaseUrl = Deno.env.get("DATABASE_URL");
if (!databaseUrl) throw new Error("DATABASE_URL is not set. Copy .env.example to .env.");

const db = createDb(databaseUrl);
await runMigrations(db);

const app = createApp({ db });
console.log(`Server running on http://localhost:${PORT}`);
await app.listen({ port: PORT });
