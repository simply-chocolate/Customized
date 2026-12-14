import { type Middleware, Router } from "@oak/oak";
import { createUserSchema, resetPasswordSchema, updateUserSchema } from "../../shared/user.ts";
import { parseBody, parseId } from "../lib/validation.ts";
import { requirePermission } from "../middleware/requirePermission.ts";
import type { AppState } from "../middleware/requireSession.ts";
import type { UserService } from "../services/userService.ts";

// The Brugere page's API. Every route needs a login and users.manage (the admin).
// Errors from the service (AppError) are turned into responses by errorHandler.
export function createUserRouter(users: UserService, requireSession: Middleware<AppState>): Router<AppState> {
  const router = new Router<AppState>();
  const adminOnly = [requireSession, requirePermission("users.manage")] as const;

  router.get("/api/users", ...adminOnly, async (ctx) => {
    ctx.response.body = await users.list();
  });

  router.post("/api/users", ...adminOnly, async (ctx) => {
    const input = await parseBody(ctx, createUserSchema);
    ctx.response.status = 201;
    ctx.response.body = await users.create(input);
  });

  router.patch("/api/users/:id", ...adminOnly, async (ctx) => {
    const id = parseId(ctx.params.id);
    const changes = await parseBody(ctx, updateUserSchema);
    ctx.response.body = await users.update(id, changes, ctx.state.user!.id);
  });

  router.post("/api/users/:id/password", ...adminOnly, async (ctx) => {
    const id = parseId(ctx.params.id);
    const { password } = await parseBody(ctx, resetPasswordSchema);
    await users.resetPassword(id, password);
    ctx.response.status = 204;
  });

  return router;
}
