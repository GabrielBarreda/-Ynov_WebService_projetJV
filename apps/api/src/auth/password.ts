import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

// scrypt de node:crypto plutôt qu'argon2/bcrypt : pas de module natif à compiler.
// Paramètres OWASP (N=2^14, r=8, p=5) : ~16 Mo par hash.
const PARAMS = { N: 2 ** 14, r: 8, p: 5 };
const KEY_LENGTH = 64;

function derive(password: string, salt: Buffer, length: number): Promise<Buffer> {
  return new Promise((resolve, reject) =>
    scrypt(password.normalize('NFKC'), salt, length, PARAMS, (err, key) =>
      err ? reject(err) : resolve(key),
    ),
  );
}

/** Format stocké : `scrypt$<sel base64>$<hash base64>` */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await derive(password, salt, KEY_LENGTH);
  return `scrypt$${salt.toString('base64')}$${key.toString('base64')}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [algo, salt, key] = stored.split('$');
  if (algo !== 'scrypt' || !salt || !key) return false;
  const expected = Buffer.from(key, 'base64');
  const actual = await derive(password, Buffer.from(salt, 'base64'), expected.length);
  return timingSafeEqual(actual, expected);
}
