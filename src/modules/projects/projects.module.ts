import { Module } from '@nestjs/common';
import { AuthorizationModule } from '../authorization/authorization.module.js';
import { ProjectController } from './project.controller.js';
import { ProjectService } from './project.service.js';

@Module({
  imports: [AuthorizationModule],
  controllers: [ProjectController],
  providers: [ProjectService],
})
export class ProjectsModule {}
