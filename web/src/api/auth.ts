import type { CurrentUser } from "../../../shared/user.ts";
import { request } from "./client.ts";

export const fetchMe = () => request<CurrentUser>("GET", "/api/auth/me");
export const login = (username: string, password: string) => request<CurrentUser>("POST", "/api/auth/login", { username, password });
export const logout = () => request<void>("POST", "/api/auth/logout");
