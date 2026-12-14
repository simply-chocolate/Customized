import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

// Copied from SCP: scrypt with OWASP's recommended parameters (N=2^15, r=8, p=3), built into Deno's
// node:crypto. A random salt per password, so two equal passwords get different hashes. The parameters
// are stored in the hash itself, so they can be raised later without breaking existing passwords.
const N = 2 ** 15;
const R = 8;
const P = 3;
const KEY_LENGTH = 64;
const MAX_MEMORY = 64 * 1024 * 1024;

function deriveKey(password: string, salt: Buffer, n: number, r: number, p: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, KEY_LENGTH, { N: n, r, p, maxmem: MAX_MEMORY }, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });
}

// Stored as "scrypt$N$r$p$salt$key".
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await deriveKey(password, salt, N, R, P);
  return ["scrypt", N, R, P, salt.toString("base64"), key.toString("base64")].join("$");
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const [algorithm, n, r, p, salt, key] = storedHash.split("$");
  if (algorithm !== "scrypt" || !salt || !key) return false;

  const expected = Buffer.from(key, "base64");
  const actual = await deriveKey(password, Buffer.from(salt, "base64"), Number(n), Number(r), Number(p));
  // timingSafeEqual: comparing takes the same time whether the first or last byte differs.
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

// Checked against when the username doesn't exist, so a failed login takes the same time
// either way and the response time doesn't reveal which usernames are real.
let dummyHash: Promise<string> | undefined;
export function getDummyHash(): Promise<string> {
  dummyHash ??= hashPassword(crypto.randomUUID());
  return dummyHash;
}
