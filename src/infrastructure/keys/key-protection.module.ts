import { Global, Module, type DynamicModule } from '@nestjs/common';
import type { KeyProtectionConfiguration } from '../../config/environment.js';
import { KeyProtection } from './key-protection.js';

@Global()
@Module({})
export class KeyProtectionModule {
  static register(config: KeyProtectionConfiguration): DynamicModule {
    return {
      module: KeyProtectionModule,
      providers: [
        { provide: KeyProtection, useFactory: () => new KeyProtection(config) },
      ],
      exports: [KeyProtection],
    };
  }
}
