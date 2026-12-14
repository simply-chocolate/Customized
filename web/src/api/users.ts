import type { CreateUserInput, UpdateUserInput, UserSummary } from "../../../shared/user.ts";

// An error the user should read, with the server's message per field when there is one.
export class ApiError extends Error {
  constructor(message: string, public readonly fields: Record<string, string[] | undefined> = {}) {
    super(message);
  }
}

// One place for fetch and its errors, so every form shows them the same way.
async function request<T>(method: string, url: string, body?: unknown): Promise<T> {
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
  if (res.status === 401) throw new ApiError("Du er ikke længere logget ind. Genindlæs siden og log ind igen.");
  if (res.status >= 500) throw new ApiError("Der skete en fejl på serveren. Prøv igen senere.");
  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new ApiError(error.error ?? "Noget gik galt.", error.fields);
  }
  return res.status === 204 ? (undefined as T) : await res.json();
}

export const fetchUsers = () => request<UserSummary[]>("GET", "/api/users");
export const createUser = (input: CreateUserInput) => request<UserSummary>("POST", "/api/users", input);
export const updateUser = (id: number, changes: UpdateUserInput) => request<UserSummary>("PATCH", `/api/users/${id}`, changes);
export const resetPassword = (id: number, password: string) => request<void>("POST", `/api/users/${id}/password`, { password });
