import type { Role } from "../../shared/roles.ts";
import type { Db } from "../db/client.ts";

// Repository layer: the only place that talks to the sessions table.
export class SessionRepository {
  constructor(private readonly db: Db) {}

  async create(tokenHash: string, userId: number, expiresAt: Date): Promise<void> {
    await this.db("sessions").insert({ token_hash: tokenHash, user_id: userId, expires_at: expiresAt });
  }

  // The user behind a session, only if it hasn't expired and the user is still active,
  // so deactivating a user locks them out on their very next request.
  async findActiveUser(tokenHash: string): Promise<{ id: number; displayName: string; role: Role } | undefined> {
    const row = await this.db("sessions")
      .join("users", "users.id", "sessions.user_id")
      .select("users.id", "users.display_name", "users.role")
      .where("sessions.token_hash", tokenHash)
      .andWhere("sessions.expires_at", ">", this.db.fn.now())
      .andWhere("users.is_active", true)
      .first();
    return row ? { id: row.id, displayName: row.display_name, role: row.role } : undefined;
  }

  async delete(tokenHash: string): Promise<void> {
    await this.db("sessions").where({ token_hash: tokenHash }).delete();
  }

  // Logs the user out everywhere (after a new password, or when deactivated).
  async deleteForUser(userId: number): Promise<void> {
    await this.db("sessions").where({ user_id: userId }).delete();
  }

  async deleteExpired(): Promise<void> {
    await this.db("sessions").where("expires_at", "<=", this.db.fn.now()).delete();
  }
}
