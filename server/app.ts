import { Application, Router } from "@oak/oak";
import { sql } from "drizzle-orm";
import type { Db } from "./db/client.ts";
import { CaseRepository } from "./repositories/caseRepository.ts";
import { createCaseRouter } from "./routes/caseRoutes.ts";
import { CaseService } from "./services/caseService.ts";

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

  // Wiring: repository → service → routes (what Spring's @Autowired does for you).
  const caseService = new CaseService(new CaseRepository(db));
  const caseRouter = createCaseRouter(caseService);

  const app = new Application();
  for (const r of [router, caseRouter]) {
    app.use(r.routes());
    app.use(r.allowedMethods());
  }
  return app;
}
