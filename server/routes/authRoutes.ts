import { type Middleware, Router } from "@oak/oak";
import { loginSchema } from "../../shared/user.ts";
import { SESSION_COOKIE } from "../lib/sessionToken.ts";
import { parseBody } from "../lib/validation.ts";
import type { AppState } from "../middleware/requireSession.ts";
import type { AuthService } from "../services/authService.ts";

export function createAuthRouter(auth: AuthService, requireSession: Middleware<AppState>): Router<AppState> {
  const router = new Router<AppState>();

  router.post("/api/auth/login", async (ctx) => {
    const { username, password } = await parseBody(ctx, loginSchema);
    const { token, expiresAt, user } = await auth.login(username, password);
    // httpOnly: JavaScript in the page can't read it (protects against XSS stealing it).
    // sameSite lax: the browser doesn't send it with POSTs from other sites (protects against CSRF).
    // secure: only over HTTPS when the site runs on HTTPS.
    await ctx.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: ctx.request.secure,
      path: "/",
      expires: expiresAt,
    });
    ctx.response.body = user;
  });

  router.post("/api/auth/logout", async (ctx) => {
    const token = await ctx.cookies.get(SESSION_COOKIE);
    if (token) await auth.logout(token);
    await ctx.cookies.delete(SESSION_COOKIE, { path: "/" });
    ctx.response.status = 204;
  });

  // Who is logged in. The frontend asks this when it starts.
  router.get("/api/auth/me", requireSession, (ctx) => {
    ctx.response.body = ctx.state.user;
  });

  return router;
}
