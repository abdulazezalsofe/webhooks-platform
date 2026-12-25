import { Module } from '@nestjs/common';
import { AuthorizationModule } from '../authorization/authorization.module.js';
import { RoutingController } from './routing.controller.js';
import { RoutingService } from './routing.service.js';

@Module({
  imports: [AuthorizationModule],
  controllers: [RoutingController],
  providers: [RoutingService],
})
export class RoutingModule {}
