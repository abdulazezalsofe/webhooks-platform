import { Injectable } from '@nestjs/common';
import { Database } from '../../../infrastructure/database/database.js';

export interface RegistrationRecords {
  userId: string;
  organizationId: string;
  email: string;
  passwordHash: string;
  organizationName: string;
}

export class DuplicateEmailError extends Error {}

@Injectable()
export class RegistrationRepository {
  constructor(private readonly database: Database) {}

  async create(records: RegistrationRecords): Promise<void> {
    try {
      await this.database.transaction(async (client) => {
        await client.query(
          'INSERT INTO users (id, normalized_email, password_hash) VALUES ($1, $2, $3)',
          [records.userId, records.email, records.passwordHash],
        );
        await client.query(
          'INSERT INTO organizations (id, name) VALUES ($1, $2)',
          [records.organizationId, records.organizationName],
        );
        await client.query(
          "INSERT INTO memberships (organization_id, user_id, role) VALUES ($1, $2, 'Owner')",
          [records.organizationId, records.userId],
        );
      });
    } catch (error: unknown) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === '23505' &&
        'constraint' in error &&
        error.constraint === 'users_email_unique'
      )
        throw new DuplicateEmailError();
      throw error;
    }
  }
}
