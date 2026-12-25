import { Module } from '@nestjs/common';
import { AuthorizationModule } from '../authorization/authorization.module.js';
import { ReplayController } from './replay.controller.js';
import { ReplayService } from './replay.service.js';
@Module({
  imports: [AuthorizationModule],
  controllers: [ReplayController],
  providers: [ReplayService],
})
export class ReplayModule {}
