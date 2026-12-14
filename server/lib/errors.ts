// An error the user should see, and which HTTP status it is (like SCP's AppError).
// Services throw it; errorHandler (server/middleware/errorHandler.ts) turns it into the response.
// Any other error is a bug and becomes a 500.

const STATUS = {
  invalid: 400,
  unauthorized: 401,
  forbidden: 403,
  notFound: 404,
  conflict: 409,
} as const;

export type AppErrorKind = keyof typeof STATUS;

export class AppError extends Error {
  constructor(
    public readonly kind: AppErrorKind,
    message: string,
    // Per-field messages for a form, as z.flattenError gives them.
    public readonly fields?: Record<string, string[] | undefined>,
  ) {
    super(message);
  }

  get status(): number {
    return STATUS[this.kind];
  }
}
