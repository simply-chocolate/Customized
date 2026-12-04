import { Application, Router } from "@oak/oak";
import { sql } from "drizzle-orm";
import type { Db } from "./db/client.ts";

// Everything the app needs from outside is passed in here, so tests can pass in something else.
export interface AppDeps {
  db: Db;
}

// Builds the app without starting it, so tests can use it without opening a port.
export function createApp({ db }: AppDeps): Application {
  const router = new Router();

  router.get("/api/health", async (ctx) => {
    try {
      await db.execute(sql`select 1`);
      ctx.response.body = { status: "ok", database: "ok" };
    } catch {
      ctx.response.status = 503;
      ctx.response.body = { status: "error", database: "unreachable" };
    }
  });

  const app = new Application();
  app.use(router.routes());
  app.use(router.allowedMethods());
  return app;
}
