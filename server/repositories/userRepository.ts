import type { Role } from "../../shared/user.ts";
import type { Db } from "../db/client.ts";

// Repository layer: the only place that talks to the users table.
export class UserRepository {
  constructor(private readonly db: Db) {}

  async create(input: { username: string; displayName: string; passwordHash: string; role: Role }): Promise<number> {
    const [{ id }] = await this.db("users")
      .insert({
        username: input.username,
        display_name: input.displayName,
        password_hash: input.passwordHash,
        role: input.role,
      })
      .returning("id");
    return id;
  }

  // A deactivated admin doesn't count: they can't log in.
  listActiveAdminUsernames(): Promise<string[]> {
    return this.db("users").where({ role: "admin", is_active: true }).orderBy("username").pluck("username");
  }
}
