import { Application, Router } from "@oak/oak";
import type { Db } from "./db/client.ts";
import { type AppState, createRequireSession } from "./middleware/requireSession.ts";
import { CaseRepository } from "./repositories/caseRepository.ts";
import { SessionRepository } from "./repositories/sessionRepository.ts";
import { UserRepository } from "./repositories/userRepository.ts";
import { createAuthRouter } from "./routes/authRoutes.ts";
import { createCaseRouter } from "./routes/caseRoutes.ts";
import { AuthService } from "./services/authService.ts";
import { CaseService } from "./services/caseService.ts";

// Everything the app needs from outside is passed in here, so tests can pass in something else.
export interface AppDeps {
  db: Db;
}

// Builds the app without starting it, so tests can use it without opening a port.
export function createApp({ db }: AppDeps): Application<AppState> {
  // Public: the health check needs no login.
  const healthRouter = new Router<AppState>();
  healthRouter.get("/api/health", async (ctx) => {
    try {
      await db.raw("select 1");
      ctx.response.body = { status: "ok", database: "ok" };
    } catch {
      ctx.response.status = 503;
      ctx.response.body = { status: "error", database: "unreachable" };
    }
  });

  // Wiring: repositories → services → routes (what Spring's @Autowired does for you).
  const authService = new AuthService(new UserRepository(db), new SessionRepository(db));
  const requireSession = createRequireSession(authService);
  const caseService = new CaseService(new CaseRepository(db));

  const routers = [
    healthRouter,
    createAuthRouter(authService, requireSession),
    createCaseRouter(caseService, requireSession),
  ];

  const app = new Application<AppState>();
  for (const r of routers) {
    app.use(r.routes());
    app.use(r.allowedMethods());
  }
  return app;
}
