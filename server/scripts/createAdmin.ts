import { displayNameSchema, passwordSchema, usernameSchema } from "../../shared/user.ts";
import { createDb } from "../db/client.ts";
import { runMigrations } from "../db/migrate.ts";
import { SessionRepository } from "../repositories/sessionRepository.ts";
import { UserRepository } from "../repositories/userRepository.ts";
import { AdminExistsError, UserService } from "../services/userService.ts";

// Creates the first admin, since an empty database has no other way in (like SCP's createAdmin).
// Refuses once an active admin exists. Further users are created by the admin in the app.
// Run in a terminal: `deno task create-admin`.

function ask(question: string): string {
  const answer = prompt(question)?.trim();
  if (!answer) throw new Error(`No answer to "${question}"`);
  return answer;
}

const db = createDb(Deno.env.get("DATABASE_URL")!);
const users = new UserService(new UserRepository(db), new SessionRepository(db));

try {
  await runMigrations(db);

  // Checked here so you don't answer the questions for nothing. The real check is in the service,
  // under a lock, so two runs at once can't both make an admin.
  const admins = await users.activeAdmins();
  if (admins.length > 0) throw new AdminExistsError(admins);

  const username = usernameSchema.parse(ask("Brugernavn:"));
  const displayName = displayNameSchema.parse(ask("Fulde navn:"));
  const password = passwordSchema.parse(ask("Adgangskode (min. 8 tegn):"));

  const id = await users.createFirstAdmin({ username, displayName, password });
  console.log(`Admin "${username}" oprettet (id ${id}).`);
} catch (error) {
  if (error instanceof AdminExistsError) {
    console.error(`${error.message} Nothing was created.`);
  } else {
    console.error(error instanceof Error ? error.message : error);
  }
  Deno.exitCode = 1;
} finally {
  await db.destroy();
}
