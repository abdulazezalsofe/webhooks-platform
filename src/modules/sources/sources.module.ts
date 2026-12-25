import { Module } from '@nestjs/common';
import { AuthorizationModule } from '../authorization/authorization.module.js';
import { SourceController } from './source.controller.js';
import { SourceService } from './source.service.js';

@Module({
  imports: [AuthorizationModule],
  controllers: [SourceController],
  providers: [SourceService],
  exports: [SourceService],
})
export class SourcesModule {}
