import { type Middleware, Router } from "@oak/oak";
import { briefSchema } from "../../shared/brief.ts";
import { parseBody } from "../lib/validation.ts";
import { requirePermission } from "../middleware/requirePermission.ts";
import type { AppState } from "../middleware/requireSession.ts";
import type { CaseService } from "../services/caseService.ts";

// Route layer: HTTP only. Reads the request, validates it, calls the service, sends the response.
export function createCaseRouter(service: CaseService, requireSession: Middleware<AppState>): Router<AppState> {
  const router = new Router<AppState>();

  // Logged in (requireSession) and allowed to create cases (sellers and the admin).
  router.post("/api/cases", requireSession, requirePermission("cases.create"), async (ctx) => {
    const brief = await parseBody(ctx, briefSchema);
    ctx.response.status = 201;
    ctx.response.body = await service.createCase(brief);
  });

  return router;
}
