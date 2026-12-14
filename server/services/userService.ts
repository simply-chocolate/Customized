import type { CreateUserInput, UpdateUserInput, UserSummary } from "../../shared/user.ts";
import { isUniqueViolation } from "../db/errors.ts";
import { AppError } from "../lib/errors.ts";
import { hashPassword } from "../lib/password.ts";
import type { SessionRepository } from "../repositories/sessionRepository.ts";
import type { UserRepository } from "../repositories/userRepository.ts";

export class AdminExistsError extends Error {
  constructor(public readonly admins: string[]) {
    super(`There is already an active admin (${admins.join(", ")}).`);
  }
}

// Service layer: the rules for users.
export class UserService {
  constructor(
    private readonly repository: UserRepository,
    private readonly sessions: SessionRepository,
  ) {}

  async activeAdmins(): Promise<string[]> {
    return await this.repository.listActiveAdminUsernames();
  }

  // Only the very first admin is created this way (the create-admin script). Once an active admin exists
  // it refuses, so access to the server's shell isn't a way to make yourself an admin.
  async createFirstAdmin(input: { username: string; displayName: string; password: string }): Promise<number> {
    // Hash first: scrypt is slow, and we don't want to hold the lock while it runs.
    const passwordHash = await hashPassword(input.password);

    // Check and insert under one lock, so two runs at once can't both create an admin.
    // Throwing inside rolls the transaction back.
    return await this.repository.withAdminLock(async (users) => {
      const admins = await users.listActiveAdminUsernames();
      if (admins.length > 0) throw new AdminExistsError(admins);

      return await users.create({
        username: input.username,
        displayName: input.displayName,
        passwordHash,
        role: "admin",
      });
    });
  }

  // --- The Brugere page (the admin) ---

  list(): Promise<UserSummary[]> {
    return this.repository.list();
  }

  async create(input: CreateUserInput): Promise<UserSummary> {
    const passwordHash = await hashPassword(input.password);
    let id: number;
    try {
      id = await this.repository.create({ ...input, passwordHash });
    } catch (error) {
      // The unique index decides, so two admins creating the same username at once can't both succeed.
      if (isUniqueViolation(error)) {
        throw new AppError("conflict", "Brugernavnet er allerede i brug", { username: ["Brugernavnet er allerede i brug"] });
      }
      throw error;
    }
    return (await this.repository.findById(id))!;
  }

  // `actingUserId`: the admin making the change.
  async update(id: number, changes: UpdateUserInput, actingUserId: number): Promise<UserSummary> {
    if (!(await this.repository.findById(id))) throw new AppError("notFound", "Brugeren findes ikke");
    assertNotLockingSelfOut(id, changes, actingUserId);

    await this.repository.update(id, changes);
    // A deactivated user is already refused on their next request (SessionRepository.findActiveUser);
    // this also removes their sessions. A new role needs nothing: it's read on every request.
    if (changes.isActive === false) await this.sessions.deleteForUser(id);
    return (await this.repository.findById(id))!;
  }

  // The admin sets a new password, e.g. when someone has forgotten theirs. They're logged out everywhere.
  async resetPassword(id: number, password: string): Promise<void> {
    if (!(await this.repository.findById(id))) throw new AppError("notFound", "Brugeren findes ikke");
    await this.repository.setPasswordHash(id, await hashPassword(password));
    await this.sessions.deleteForUser(id);
  }
}

// An admin can't deactivate themselves or take away their own admin role (like SCP). Otherwise the last
// admin could lock everyone out of the Brugere page, and only the database would let you back in.
function assertNotLockingSelfOut(id: number, changes: UpdateUserInput, actingUserId: number): void {
  if (id !== actingUserId) return;
  if (changes.isActive === false) throw new AppError("invalid", "Du kan ikke deaktivere dig selv");
  if (changes.role && changes.role !== "admin") throw new AppError("invalid", "Du kan ikke fjerne din egen administrator-rolle");
}
