import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { parseRegistration } from './domain/registration.js';
import { hashPassword } from './infrastructure/password.js';
import {
  DuplicateEmailError,
  RegistrationRepository,
} from './infrastructure/registration.repository.js';

@Injectable()
export class RegistrationService {
  constructor(private readonly repository: RegistrationRepository) {}

  async register(
    input: unknown,
  ): Promise<{ userId: string; organizationId: string }> {
    const registration = parseRegistration(input);
    if (!registration) throw new BadRequestException('Invalid registration');
    const userId = randomUUID();
    const organizationId = randomUUID();
    const passwordHash = await hashPassword(registration.password);
    try {
      await this.repository.create({
        userId,
        organizationId,
        email: registration.email,
        organizationName: registration.organizationName,
        passwordHash,
      });
    } catch (error) {
      if (error instanceof DuplicateEmailError)
        throw new ConflictException('Registration unavailable');
      throw error;
    }
    return { userId, organizationId };
  }
}
