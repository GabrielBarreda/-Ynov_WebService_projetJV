// Génère la paire de clés ES256 des JWT, au format .env : `pnpm --silent gen:keys >> .env`
import { generateKeyPairSync } from 'node:crypto';

const { privateKey, publicKey } = generateKeyPairSync('ec', {
  namedCurve: 'P-256',
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  publicKeyEncoding: { type: 'spki', format: 'pem' },
});
console.log(`JWT_PRIVATE_KEY="${privateKey.trim()}"\nJWT_PUBLIC_KEY="${publicKey.trim()}"`);
