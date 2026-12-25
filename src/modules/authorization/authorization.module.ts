import { Module } from '@nestjs/common';
import { IdentityModule } from '../identity/identity.module.js';
import { PermissionGuard } from './permission.guard.js';

@Module({
  imports: [IdentityModule],
  providers: [PermissionGuard],
  exports: [PermissionGuard, IdentityModule],
})
export class AuthorizationModule {}
