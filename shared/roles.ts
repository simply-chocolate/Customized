// Roles and permissions (like SCP). A user has one role, and the role gives a set of permissions.
// The code checks permissions, never role names: who may do what is decided here, in one place.

export const ROLES = ["admin", "seller", "designer"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  admin: "Administrator",
  seller: "Sælger",
  designer: "Designer",
};

export type Permission =
  | "cases.create" // create a case from a brief
  | "users.manage"; // the Brugere page: create users, change roles, deactivate, new password

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  admin: ["cases.create", "users.manage"],
  seller: ["cases.create"],
  designer: [], // gets cases.design with the designer handover (#15)
};

export function permissionsFor(role: Role): Permission[] {
  return [...ROLE_PERMISSIONS[role]];
}
