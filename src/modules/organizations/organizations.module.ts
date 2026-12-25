import { Module } from '@nestjs/common';
import { AuthorizationModule } from '../authorization/authorization.module.js';
import { MembershipController } from './membership.controller.js';
import { MembershipService } from './membership.service.js';
import { ApiKeyService } from './api-key.service.js';
import { ApiKeyController } from './api-key.controller.js';

@Module({
  imports: [AuthorizationModule],
  controllers: [MembershipController, ApiKeyController],
  providers: [MembershipService, ApiKeyService],
})
export class OrganizationsModule {}
