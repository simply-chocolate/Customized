import type { Middleware } from "@oak/oak";
import type { CurrentUser } from "../../shared/user.ts";
import { SESSION_COOKIE } from "../lib/sessionToken.ts";
import type { AuthService } from "../services/authService.ts";

// What a request carries after requireSession has run.
export interface AppState {
  user?: CurrentUser;
}

// Put in front of a route that needs a login: 401 without a valid session, otherwise
// the user is on ctx.state.user for the route to use.
export function createRequireSession(auth: AuthService): Middleware<AppState> {
  return async (ctx, next) => {
    const token = await ctx.cookies.get(SESSION_COOKIE);
    const user = token ? await auth.userForToken(token) : undefined;
    if (!user) {
      ctx.response.status = 401;
      ctx.response.body = { error: "Du er ikke logget ind" };
      return;
    }
    ctx.state.user = user;
    await next();
  };
}
