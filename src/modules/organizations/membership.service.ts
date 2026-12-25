import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Database } from '../../infrastructure/database/database.js';
import { appendAudit } from '../../infrastructure/database/audit.js';
import type { Role } from '../authorization/domain/permissions.js';

@Injectable()
export class MembershipService {
  constructor(private readonly database: Database) {}

  async list(organizationId: string) {
    return (
      await this.database.query<{ user_id: string; role: Role }>(
        'SELECT user_id, role FROM memberships WHERE organization_id = $1 ORDER BY user_id',
        [organizationId],
      )
    ).rows;
  }

  async change(
    organizationId: string,
    actorId: string,
    userId: string,
    role: Role | null,
    create = false,
  ): Promise<void> {
    if (actorId === userId) throw new ForbiddenException();
    await this.database.transaction(async (client) => {
      const organization = await client.query(
        'SELECT id FROM organizations WHERE id = $1 FOR UPDATE',
        [organizationId],
      );
      if (!organization.rowCount) throw new NotFoundException();
      const members = await client.query<{ user_id: string; role: Role }>(
        'SELECT user_id, role FROM memberships WHERE organization_id = $1',
        [organizationId],
      );
      const actor = members.rows.find((member) => member.user_id === actorId);
      const target = members.rows.find((member) => member.user_id === userId);
      if (
        !actor ||
        !['Owner', 'Admin'].includes(actor.role) ||
        (actor.role !== 'Owner' &&
          (target?.role === 'Owner' || role === 'Owner'))
      )
        throw new ForbiddenException();
      if (create ? !!target : !target) throw new NotFoundException();
      if (
        target?.role === 'Owner' &&
        role !== 'Owner' &&
        members.rows.filter((member) => member.role === 'Owner').length <= 1
      )
        throw new ForbiddenException();
      if (create) {
        const user = await client.query('SELECT id FROM users WHERE id = $1', [
          userId,
        ]);
        if (!user.rowCount || !role) throw new NotFoundException();
        await client.query(
          'INSERT INTO memberships (organization_id, user_id, role) VALUES ($1, $2, $3)',
          [organizationId, userId, role],
        );
      } else if (role) {
        await client.query(
          'UPDATE memberships SET role = $3 WHERE organization_id = $1 AND user_id = $2',
          [organizationId, userId, role],
        );
      } else {
        await client.query(
          'DELETE FROM memberships WHERE organization_id = $1 AND user_id = $2',
          [organizationId, userId],
        );
      }
      await appendAudit(
        client,
        organizationId,
        actorId,
        create
          ? 'membership.create'
          : role
            ? 'membership.update'
            : 'membership.remove',
        userId,
      );
    });
  }
}
