// Every call to the server goes through request(), so errors are handled the same way everywhere.

// An error the user should read: the server's message, and its message per field when there is one.
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status = 0, // 0: the server didn't answer
    public readonly fields: Record<string, string[] | undefined> = {},
  ) {
    super(message);
  }
}

export async function request<T>(method: string, url: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Serveren svarer ikke.");
  }
  // Check the status before reading the body: a 500 from Oak isn't JSON.
  if (res.status >= 500) throw new ApiError("Der skete en fejl på serveren. Prøv igen senere.", res.status);
  if (!res.ok) {
    // 400, 401, 403, 404, 409: the server's AppError, { error, fields } (server/middleware/errorHandler.ts).
    const error = await res.json().catch(() => ({}));
    throw new ApiError(error.error ?? "Noget gik galt.", res.status, error.fields);
  }
  return res.status === 204 ? (undefined as T) : await res.json();
}
