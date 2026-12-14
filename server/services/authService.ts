import { permissionsFor, type Role } from "../../shared/roles.ts";
import type { CurrentUser } from "../../shared/user.ts";
import { getDummyHash, verifyPassword } from "../lib/password.ts";
import { generateSessionToken, hashSessionToken } from "../lib/sessionToken.ts";
import type { SessionRepository } from "../repositories/sessionRepository.ts";
import type { UserRepository } from "../repositories/userRepository.ts";

// A login lasts one working day (like SCP).
const SESSION_HOURS = 12;

export class InvalidCredentialsError extends Error {
  constructor() {
    super("Forkert brugernavn eller adgangskode");
  }
}

// Service layer: logging in and out, and finding who is logged in.
export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly sessions: SessionRepository,
  ) {}

  async login(username: string, password: string): Promise<{ token: string; expiresAt: Date; user: CurrentUser }> {
    const found = await this.users.findForLogin(username);
    // Always check a hash, even for an unknown username, so the response time doesn't reveal which exist.
    const passwordMatches = await verifyPassword(password, found?.passwordHash ?? await getDummyHash());
    // One message for every failure, so it doesn't reveal whether the username or the password was wrong.
    if (!found || !passwordMatches || !found.isActive) throw new InvalidCredentialsError();

    await this.sessions.deleteExpired();
    const token = generateSessionToken();
    const expiresAt = new Date(Date.now() + SESSION_HOURS * 60 * 60 * 1000);
    await this.sessions.create(hashSessionToken(token), found.id, expiresAt);

    return { token, expiresAt, user: toCurrentUser(found) };
  }

  async logout(token: string): Promise<void> {
    await this.sessions.delete(hashSessionToken(token));
  }

  // Looked up on every request, so a new role or a deactivation counts from the very next request.
  async userForToken(token: string): Promise<CurrentUser | undefined> {
    const user = await this.sessions.findActiveUser(hashSessionToken(token));
    return user ? toCurrentUser(user) : undefined;
  }
}

// The user as the frontend gets them, with the permissions their role gives (shared/roles.ts).
function toCurrentUser(user: { id: number; displayName: string; role: Role }): CurrentUser {
  return { id: user.id, displayName: user.displayName, role: user.role, permissions: permissionsFor(user.role) };
}
