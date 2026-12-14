import { z } from "zod";
import type { Permission, Role } from "./roles.ts";

// The rules for usernames and passwords (SCP's), used by the create-admin script and later the Brugere page.
export const usernameSchema = z
  .string({ message: "Brugernavn mangler" })
  .trim()
  .min(3, "Brugernavnet skal være mindst 3 tegn")
  .max(50, "Brugernavnet må højst være 50 tegn")
  .regex(/^[a-zA-Z0-9._-]+$/, "Brugernavnet må kun indeholde bogstaver (a-z), tal, punktum, bindestreg og understreg");

export const passwordSchema = z
  .string({ message: "Adgangskode mangler" })
  .min(8, "Adgangskoden skal være mindst 8 tegn")
  .max(200, "Adgangskoden må højst være 200 tegn");

export const displayNameSchema = z
  .string({ message: "Navn mangler" })
  .trim()
  .min(1, "Navn mangler")
  .max(100, "Navnet må højst være 100 tegn");

// Looser than the rules above on purpose (like SCP): login must accept whatever was valid when the
// account was created, even if the rules are tightened later.
export const loginSchema = z.object({
  username: z.string({ message: "Brugernavn mangler" }).trim().min(1, "Brugernavn mangler"),
  password: z.string({ message: "Adgangskode mangler" }).min(1, "Adgangskode mangler"),
});

// The logged-in user, as GET /api/auth/me and login return it. `permissions` comes from the role
// (shared/roles.ts), so the frontend can hide what the user may not do. The server checks it again.
export interface CurrentUser {
  id: number;
  displayName: string;
  role: Role;
  permissions: Permission[];
}
