import { type Middleware, Router } from "@oak/oak";
import { z } from "zod";
import { briefSchema } from "../../shared/brief.ts";
import { requirePermission } from "../middleware/requirePermission.ts";
import type { AppState } from "../middleware/requireSession.ts";
import type { CaseService } from "../services/caseService.ts";

// Route layer: HTTP only. Reads the request, validates it, calls the service, sends the response.
export function createCaseRouter(service: CaseService, requireSession: Middleware<AppState>): Router<AppState> {
  const router = new Router<AppState>();

  // Logged in (requireSession) and allowed to create cases (sellers and the admin).
  router.post("/api/cases", requireSession, requirePermission("cases.create"), async (ctx) => {
    const body = await ctx.request.body.json().catch(() => null);
    const result = briefSchema.safeParse(body);
    if (!result.success) {
      ctx.response.status = 400;
      ctx.response.body = { error: "Invalid brief", fields: z.flattenError(result.error).fieldErrors };
      return;
    }

    ctx.response.status = 201;
    ctx.response.body = await service.createCase(result.data);
  });

  return router;
}
