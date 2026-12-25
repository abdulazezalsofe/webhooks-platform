import { argon2, randomBytes, timingSafeEqual } from 'node:crypto';

// Version 1 fixes parameters so untrusted stored values cannot request excessive work.
const parameters = { parallelism: 1, tagLength: 32, memory: 19456, passes: 2 };

function derive(password: string, nonce: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    argon2(
      'argon2id',
      { ...parameters, message: password, nonce },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      },
    );
  });
}

export async function hashPassword(password: string): Promise<string> {
  const nonce = randomBytes(16);
  const hash = await derive(password, nonce);
  return `argon2id:v1:${nonce.toString('base64')}:${hash.toString('base64')}`;
}

export async function verifyPassword(
  password: string,
  encoded: string,
): Promise<boolean> {
  if (encoded.length > 100) return false;
  const parts = encoded.split(':');
  if (parts.length !== 4 || parts[0] !== 'argon2id' || parts[1] !== 'v1')
    return false;
  const nonce = Buffer.from(parts[2], 'base64');
  const expected = Buffer.from(parts[3], 'base64');
  if (
    nonce.length !== 16 ||
    expected.length !== 32 ||
    nonce.toString('base64') !== parts[2] ||
    expected.toString('base64') !== parts[3]
  )
    return false;
  const actual = await derive(password, nonce);
  return timingSafeEqual(actual, expected);
}
