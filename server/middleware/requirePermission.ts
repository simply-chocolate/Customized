import type { Middleware } from "@oak/oak";
import type { Permission } from "../../shared/roles.ts";
import type { AppState } from "./requireSession.ts";

// Put after requireSession on a route that needs a permission (shared/roles.ts): 403 without it.
// Like Spring's @PreAuthorize("hasAuthority('users.manage')"). Hiding a button in the frontend
// is only for the user's sake; this is the real check.
export function requirePermission(permission: Permission): Middleware<AppState> {
  return async (ctx, next) => {
    if (!ctx.state.user?.permissions.includes(permission)) {
      ctx.response.status = 403;
      ctx.response.body = { error: "Du har ikke adgang til dette" };
      return;
    }
    await next();
  };
}
