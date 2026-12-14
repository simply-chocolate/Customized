// Postgres error codes we react to (https://www.postgresql.org/docs/current/errcodes-appendix.html).

// 23505: a unique index refused the row, e.g. a username that's already taken.
export function isUniqueViolation(error: unknown): boolean {
  return (error as { code?: string } | null)?.code === "23505";
}
