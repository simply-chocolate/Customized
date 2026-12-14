import type { Role } from "../../shared/roles.ts";
import type { UserSummary } from "../../shared/user.ts";
import type { Db } from "../db/client.ts";

// The columns a UserSummary is made from.
const SUMMARY_COLUMNS = ["id", "username", "display_name", "role", "is_active"];

// deno-lint-ignore no-explicit-any
function toSummary(row: any): UserSummary {
  return { id: row.id, username: row.username, displayName: row.display_name, role: row.role, isActive: row.is_active };
}

// Repository layer: the only place that talks to the users table.
export class UserRepository {
  constructor(private readonly db: Db) {}

  // Active users first, then by name (the Brugere page).
  async list(): Promise<UserSummary[]> {
    const rows = await this.db("users").select(SUMMARY_COLUMNS).orderBy([
      { column: "is_active", order: "desc" },
      { column: "display_name" },
    ]);
    return rows.map(toSummary);
  }

  async findById(id: number): Promise<UserSummary | undefined> {
    const row = await this.db("users").select(SUMMARY_COLUMNS).where({ id }).first();
    return row ? toSummary(row) : undefined;
  }

  // Changes only the fields that are given.
  async update(id: number, changes: { displayName?: string; role?: Role; isActive?: boolean }): Promise<void> {
    await this.db("users").where({ id }).update({
      display_name: changes.displayName,
      role: changes.role,
      is_active: changes.isActive,
    });
  }

  async setPasswordHash(id: number, passwordHash: string): Promise<void> {
    await this.db("users").where({ id }).update({ password_hash: passwordHash });
  }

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

  // Runs `work` in a transaction that holds a Postgres lock. A second caller waits until the first
  // is done, so "check, then insert" can't interleave. The lock is released at commit/rollback.
  withAdminLock<T>(work: (users: UserRepository) => Promise<T>): Promise<T> {
    return this.db.transaction(async (trx) => {
      await trx.raw("select pg_advisory_xact_lock(hashtext('create_first_admin'))");
      return await work(new UserRepository(trx));
    });
  }

  // A deactivated admin doesn't count: they can't log in.
  listActiveAdminUsernames(): Promise<string[]> {
    return this.db("users").where({ role: "admin", is_active: true }).orderBy("username").pluck("username");
  }
}
