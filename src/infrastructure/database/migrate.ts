import process from 'node:process';
import { loadConfiguration } from '../../config/environment.js';
import { Database } from './database.js';
import { applyMigrations } from './migrations.js';

async function main(): Promise<void> {
  const config = loadConfiguration(process.env);
  const database = new Database(config.databaseUrl);
  try {
    await applyMigrations(database);
  } finally {
    await database.onModuleDestroy();
  }
}

main().catch(() => {
  process.stderr.write('Database migration failed.\n');
  process.exitCode = 1;
});
