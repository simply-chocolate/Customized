import type { CreateUserInput, UpdateUserInput, UserSummary } from "../../../shared/user.ts";
import { request } from "./client.ts";

export const fetchUsers = () => request<UserSummary[]>("GET", "/api/users");
export const createUser = (input: CreateUserInput) => request<UserSummary>("POST", "/api/users", input);
export const updateUser = (id: number, changes: UpdateUserInput) => request<UserSummary>("PATCH", `/api/users/${id}`, changes);
export const resetPassword = (id: number, password: string) => request<void>("POST", `/api/users/${id}/password`, { password });
