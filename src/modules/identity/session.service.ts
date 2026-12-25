import { Injectable, UnauthorizedException } from '@nestjs/common';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { Database } from '../../infrastructure/database/database.js';
import { verifyPassword, hashPassword } from './infrastructure/password.js';

export const sessionCookie = '__Host-webhooks_session';
export interface SessionRequest {
  headers: {
    cookie?: string;
    'x-csrf-token'?: string;
    'content-type'?: string;
    authorization?: string;
  };
  socket: { remoteAddress?: string };
}
export interface Principal {
  userId: string;
  memberships: { organizationId: string; role: string }[];
}
const digest = (value: string) =>
  createHash('sha256').update(value).digest('hex');
const token = () => randomBytes(32).toString('base64url');

@Injectable()
export class SessionService {
  private readonly dummyHash = hashPassword('synthetic-unusable-password');

  constructor(private readonly database: Database) {}

  async login(
    email: string,
    password: string,
  ): Promise<{ session: string; csrfToken: string }> {
    const result = await this.database.query<{
      id: string;
      password_hash: string;
    }>('SELECT id, password_hash FROM users WHERE normalized_email = $1', [
      email.trim().toLowerCase(),
    ]);
    const user = result.rows[0];
    const valid = await verifyPassword(
      password,
      user?.password_hash ?? (await this.dummyHash),
    );
    if (!user || !valid) throw new UnauthorizedException('Invalid credentials');
    return this.issue(user.id);
  }

  async issue(userId: string): Promise<{ session: string; csrfToken: string }> {
    const session = token();
    const csrfToken = token();
    await this.database.query(
      `INSERT INTO sessions (token_hash, user_id, csrf_hash, expires_at)
      VALUES ($1, $2, $3, now() + interval '12 hours')`,
      [digest(session), userId, digest(csrfToken)],
    );
    return { session, csrfToken };
  }

  async authenticate(
    request: SessionRequest,
    requireCsrf = false,
  ): Promise<Principal> {
    const session = this.readCookie(request);
    if (!session) throw new UnauthorizedException();
    const result = await this.database.query<{
      user_id: string;
      csrf_hash: string;
    }>(
      `
      SELECT user_id, csrf_hash FROM sessions WHERE token_hash = $1 AND revoked_at IS NULL AND expires_at > now()`,
      [digest(session)],
    );
    const row = result.rows[0];
    if (!row) throw new UnauthorizedException();
    if (requireCsrf) {
      const csrf = request.headers['x-csrf-token'];
      if (
        !csrf ||
        !/^[A-Za-z0-9_-]{43}$/.test(csrf) ||
        !timingSafeEqual(
          Buffer.from(digest(csrf), 'hex'),
          Buffer.from(row.csrf_hash, 'hex'),
        )
      )
        throw new UnauthorizedException();
    }
    const memberships = await this.database.query<{
      organization_id: string;
      role: string;
    }>(
      'SELECT organization_id, role FROM memberships WHERE user_id = $1 ORDER BY organization_id',
      [row.user_id],
    );
    return {
      userId: row.user_id,
      memberships: memberships.rows.map((m) => ({
        organizationId: m.organization_id,
        role: m.role,
      })),
    };
  }

  async revoke(request: SessionRequest): Promise<void> {
    await this.authenticate(request, true);
    const session = this.readCookie(request);
    if (session)
      await this.database.query(
        'UPDATE sessions SET revoked_at = now() WHERE token_hash = $1 AND revoked_at IS NULL',
        [digest(session)],
      );
  }

  private readCookie(request: SessionRequest): string | undefined {
    const values = (request.headers.cookie ?? '')
      .split(';')
      .map((part) => part.trim())
      .filter((part) => part.startsWith(`${sessionCookie}=`));
    if (values.length !== 1) return undefined;
    const value = values[0].slice(sessionCookie.length + 1);
    return /^[A-Za-z0-9_-]{43}$/.test(value) ? value : undefined;
  }
}
