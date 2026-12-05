import { createHash, randomBytes } from "node:crypto";

export const SESSION_COOKIE = "customized_session";

// 32 random bytes: impossible to guess. The raw token only ever lives in the user's cookie.
export function generateSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

// What the database stores instead of the token itself.
export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
