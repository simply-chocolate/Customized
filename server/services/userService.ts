import { hashPassword } from "../lib/password.ts";
import type { UserRepository } from "../repositories/userRepository.ts";

export class AdminExistsError extends Error {
  constructor(public readonly admins: string[]) {
    super(`There is already an active admin (${admins.join(", ")}).`);
  }
}

// Service layer: the rules for users.
export class UserService {
  constructor(private readonly repository: UserRepository) {}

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
}
