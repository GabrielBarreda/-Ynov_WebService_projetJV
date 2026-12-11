import { describe, expect, it } from 'vitest';

import { hashPassword, verifyPassword } from './password.js';

describe('password', () => {
  it('vérifie le bon mot de passe et refuse les autres', async () => {
    const hash = await hashPassword('motdepasse-solide');
    expect(hash).toMatch(/^scrypt\$/);
    expect(await verifyPassword('motdepasse-solide', hash)).toBe(true);
    expect(await verifyPassword('motdepasse-Solide', hash)).toBe(false);
  });

  it('sale chaque hash', async () => {
    expect(await hashPassword('x')).not.toBe(await hashPassword('x'));
  });

  it('refuse un hash mal formé', async () => {
    expect(await verifyPassword('x', 'pas-un-hash')).toBe(false);
  });
});
