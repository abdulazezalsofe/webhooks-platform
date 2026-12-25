import { PostgresConnection } from 'bullmq';
import { loadConfiguration } from '../../config/environment.js';
import { queueConnection } from './queue-connection.js';

async function main() {
  const config = loadConfiguration(process.env);
  const connection = new PostgresConnection({
    ...queueConnection(config.databaseUrl),
    migrate: true,
  });
  try {
    await connection.waitUntilReady();
  } finally {
    await connection.close();
  }
}
void main().catch(() => {
  console.error('Queue migration failed');
  process.exitCode = 1;
});
