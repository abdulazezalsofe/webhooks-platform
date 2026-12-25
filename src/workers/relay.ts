import { setTimeout as delay } from 'node:timers/promises';
import { loadConfiguration } from '../config/environment.js';
import { Database } from '../infrastructure/database/database.js';
import { OutboxRepository } from '../infrastructure/queue/outbox.repository.js';
import { OutboxRelay } from '../infrastructure/queue/outbox-relay.js';
import { ReconciliationRepository } from '../infrastructure/queue/reconciliation.repository.js';

async function main() {
  const config = loadConfiguration(process.env);
  const database = new Database(config.databaseUrl);
  const relay = new OutboxRelay(
    new OutboxRepository(database),
    config.databaseUrl,
  );
  const stop = new AbortController();
  const reconciliation = new ReconciliationRepository(database);
  let nextReconciliation = 0;
  const shutdown = () => stop.abort();
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
  try {
    while (!stop.signal.aborted) {
      try {
        if (Date.now() >= nextReconciliation) {
          await reconciliation.repairEvents();
          await reconciliation.repairDeliveries();
          nextReconciliation = Date.now() + 30000;
        }
        await relay.tick();
      } catch {
        console.error('Outbox relay unavailable');
      }
      try {
        await delay(1000, undefined, { signal: stop.signal });
      } catch {
        /* shutdown */
      }
    }
  } finally {
    await relay.close();
    await database.onModuleDestroy();
    process.removeListener('SIGINT', shutdown);
    process.removeListener('SIGTERM', shutdown);
  }
}
void main().catch(() => {
  console.error('Relay stopped');
  process.exitCode = 1;
});
