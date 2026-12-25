import { Module } from '@nestjs/common';
import { SourcesModule } from '../sources/sources.module.js';
import { SignatureService } from './signature.service.js';
import { AcceptanceService } from './acceptance.service.js';
import { IngestionController } from './ingestion.controller.js';

@Module({
  imports: [SourcesModule],
  controllers: [IngestionController],
  providers: [SignatureService, AcceptanceService],
  exports: [SignatureService],
})
export class IngestionModule {}
