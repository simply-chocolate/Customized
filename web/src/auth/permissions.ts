import type { Permission } from "../../../shared/roles.ts";
import type { CurrentUser } from "../../../shared/user.ts";

// What the logged-in user may do, by permission, never by role name (like SCP). Used to hide tabs and
// pages. Hiding is only for the user's sake: the server checks the same permission (requirePermission).
export function can(user: CurrentUser | null | undefined, permission: Permission): boolean {
  return !!user?.permissions.includes(permission);
}
