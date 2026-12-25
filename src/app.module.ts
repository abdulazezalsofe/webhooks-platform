import { Module, type DynamicModule } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { DatabaseModule } from './infrastructure/database/database.module.js';
import type { AppConfiguration } from './config/environment.js';
import { IdentityModule } from './modules/identity/identity.module.js';
import { AuthorizationModule } from './modules/authorization/authorization.module.js';
import { OrganizationsModule } from './modules/organizations/organizations.module.js';
import { ProjectsModule } from './modules/projects/projects.module.js';
import { KeyProtectionModule } from './infrastructure/keys/key-protection.module.js';
import { SourcesModule } from './modules/sources/sources.module.js';
import { IngestionModule } from './modules/ingestion/ingestion.module.js';
import { DestinationsModule } from './modules/destinations/destinations.module.js';
import { RoutingModule } from './modules/routing/routing.module.js';
import { ReplayModule } from './modules/replay/replay.module.js';

@Module({ controllers: [AppController] })
export class AppModule {
  static register(config: AppConfiguration): DynamicModule {
    return {
      module: AppModule,
      imports: [
        DatabaseModule.register(config.databaseUrl),
        KeyProtectionModule.register(config.keyProtection),
        IdentityModule,
        AuthorizationModule,
        OrganizationsModule,
        ProjectsModule,
        SourcesModule,
        IngestionModule,
        DestinationsModule,
        RoutingModule,
        ReplayModule,
      ],
    };
  }
}
