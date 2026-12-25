import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { Database } from '../../../infrastructure/database/database.js';

@Injectable()
export class AuthThrottle {
  constructor(private readonly database: Database) {}

  async consume(
    address: string | undefined,
    email: string | undefined,
  ): Promise<void> {
    const keys = [
      createHash('sha256')
        .update(`ip:${address ?? 'unknown'}`)
        .digest('hex'),
    ];
    if (email && email.length <= 254) {
      keys.push(
        createHash('sha256')
          .update(`email:${email.trim().toLowerCase()}`)
          .digest('hex'),
      );
    }
    const counts = await this.database.transaction(async (client) => {
      await client.query(`DELETE FROM auth_throttle WHERE key IN (
        SELECT key FROM auth_throttle WHERE expires_at < now() LIMIT 100 FOR UPDATE SKIP LOCKED
      )`);
      const attempts: number[] = [];
      for (const key of keys.sort()) {
        const result = await client.query<{ attempts: number }>(
          `
          INSERT INTO auth_throttle (key, attempts, expires_at) VALUES ($1, 1, now() + interval '15 minutes')
          ON CONFLICT (key) DO UPDATE SET
            attempts = CASE WHEN auth_throttle.expires_at < now() THEN 1 ELSE least(auth_throttle.attempts + 1, 1000) END,
            expires_at = CASE WHEN auth_throttle.expires_at < now() THEN excluded.expires_at ELSE auth_throttle.expires_at END
          RETURNING attempts`,
          [key],
        );
        attempts.push(result.rows[0].attempts);
      }
      return attempts;
    });
    if (counts.some((count) => count > 10))
      throw new HttpException(
        'Too many requests',
        HttpStatus.TOO_MANY_REQUESTS,
      );
  }
}
