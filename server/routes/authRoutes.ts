import { type Middleware, Router } from "@oak/oak";
import { z } from "zod";
import { loginSchema } from "../../shared/user.ts";
import { SESSION_COOKIE } from "../lib/sessionToken.ts";
import type { AppState } from "../middleware/requireSession.ts";
import { type AuthService, InvalidCredentialsError } from "../services/authService.ts";

export function createAuthRouter(auth: AuthService, requireSession: Middleware<AppState>): Router<AppState> {
  const router = new Router<AppState>();

  router.post("/api/auth/login", async (ctx) => {
    const body = await ctx.request.body.json().catch(() => null);
    const result = loginSchema.safeParse(body);
    if (!result.success) {
      ctx.response.status = 400;
      ctx.response.body = { error: "Ugyldig forespørgsel", fields: z.flattenError(result.error).fieldErrors };
      return;
    }

    try {
      const { token, expiresAt, user } = await auth.login(result.data.username, result.data.password);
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
    } catch (error) {
      if (!(error instanceof InvalidCredentialsError)) throw error;
      ctx.response.status = 401;
      ctx.response.body = { error: error.message };
    }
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
