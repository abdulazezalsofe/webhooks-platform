import { Module } from '@nestjs/common';
import { AuthorizationModule } from '../authorization/authorization.module.js';
import { DestinationController } from './destination.controller.js';
import { DestinationService } from './destination.service.js';
import { OutboundSignatureService } from './outbound-signature.service.js';

@Module({
  imports: [AuthorizationModule],
  controllers: [DestinationController],
  providers: [DestinationService, OutboundSignatureService],
  exports: [DestinationService, OutboundSignatureService],
})
export class DestinationsModule {}
