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

  // For login: case doesn't matter ("Chris" and "chris" are the same user).
  async findForLogin(username: string): Promise<
    { id: number; displayName: string; role: Role; passwordHash: string; isActive: boolean } | undefined
  > {
    const row = await this.db("users").whereRaw("lower(username) = lower(?)", [username]).first();
    return row
      ? { id: row.id, displayName: row.display_name, role: row.role, passwordHash: row.password_hash, isActive: row.is_active }
      : undefined;
  }

  // A deactivated admin doesn't count: they can't log in.
  listActiveAdminUsernames(): Promise<string[]> {
    return this.db("users").where({ role: "admin", is_active: true }).orderBy("username").pluck("username");
  }
}
