import { Module } from '@nestjs/common';
import { RegistrationRepository } from './infrastructure/registration.repository.js';
import { RegistrationController } from './registration.controller.js';
import { RegistrationService } from './registration.service.js';
import { AuthThrottle } from './infrastructure/auth-throttle.js';
import { SessionService } from './session.service.js';
import { SessionController } from './session.controller.js';
import { ApiKeyAuthService } from './api-key-auth.service.js';

@Module({
  controllers: [RegistrationController, SessionController],
  providers: [
    RegistrationService,
    RegistrationRepository,
    AuthThrottle,
    SessionService,
    ApiKeyAuthService,
  ],
  exports: [SessionService, ApiKeyAuthService],
})
export class IdentityModule {}
