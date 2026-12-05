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
    const admins = await this.activeAdmins();
    if (admins.length > 0) throw new AdminExistsError(admins);

    return await this.repository.create({
      username: input.username,
      displayName: input.displayName,
      passwordHash: await hashPassword(input.password),
      role: "admin",
    });
  }
}
