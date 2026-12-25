import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { NestFactory } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { DeliveryWorkerModule } from '../src/workers/delivery-worker.module.js';
import { ReplayService } from '../src/modules/replay/replay.service.js';
import { EventWorkerModule } from '../src/workers/event-worker.module.js';
import { FanoutService } from '../src/modules/routing/fanout.service.js';
import { KeyProtection } from '../src/infrastructure/keys/key-protection.js';
import { DestinationService } from '../src/modules/destinations/destination.service.js';
import { OutboundSignatureService } from '../src/modules/destinations/outbound-signature.service.js';
import {
  DeliveryExecutor,
  DeliveryTransport,
} from '../src/modules/delivery/delivery-executor.js';
import { PostgresConnection, Queue, createPostgresBackend } from 'bullmq';
import { loadConfiguration } from '../src/config/environment.js';
import { Database } from '../src/infrastructure/database/database.js';
import { applyMigrations } from '../src/infrastructure/database/migrations.js';
import {
  deliveryQueueName,
  queueConnection,
  queueName,
} from '../src/infrastructure/queue/queue-connection.js';
import { OutboxRepository } from '../src/infrastructure/queue/outbox.repository.js';
import { OutboxRelay } from '../src/infrastructure/queue/outbox-relay.js';
import { ReconciliationRepository } from '../src/infrastructure/queue/reconciliation.repository.js';

function createQueue(url: string) {
  return new Queue(
    queueName,
    { connection: queueConnection(url) },
    createPostgresBackend,
  );
}

test('outbox leases reject stale acknowledgements and recover lost publication acknowledgements', async () => {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) throw new Error('TEST_DATABASE_URL is required');
  const parsed = new URL(url);
  if (
    !['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname) ||
    !parsed.pathname.endsWith('_test')
  )
    throw new Error('A loopback test database is required');
  const database = new Database(
    loadConfiguration({ NODE_ENV: 'test', DATABASE_URL: url }).databaseUrl,
  );
  const org = randomUUID(),
    user = randomUUID(),
    project = randomUUID(),
    source = randomUUID(),
    event = randomUUID(),
    message = randomUUID();
  const migration = new PostgresConnection({
    ...queueConnection(url),
    migrate: true,
  });
  let relay: OutboxRelay | undefined;
  let worker:
    | Awaited<ReturnType<typeof NestFactory.createApplicationContext>>
    | undefined;
  let queue: ReturnType<typeof createQueue> | undefined;
  try {
    await applyMigrations(database);
    await migration.waitUntilReady();
    queue = createQueue(url);
    await database.transaction(async (c) => {
      await c.query('INSERT INTO organizations(id,name) VALUES ($1,$2)', [
        org,
        'Synthetic',
      ]);
      await c.query(
        'INSERT INTO projects(id,organization_id,name) VALUES ($1,$2,$3)',
        [project, org, 'Synthetic'],
      );
      await c.query(
        'INSERT INTO sources(id,organization_id,project_id,public_id,name) VALUES ($1,$2,$3,$4,$5)',
        [source, org, project, randomUUID(), 'Synthetic'],
      );
      await c.query(
        "INSERT INTO events(id,organization_id,project_id,source_id,received_at,payload_hash) VALUES ($1,$2,$3,$4,now(),'synthetic')",
        [event, org, project, source],
      );
      await c.query(
        "INSERT INTO outbox_messages(id,organization_id,message_type,event_id) VALUES ($1,$2,'event.accepted',$3)",
        [message, org, event],
      );
    });
    const repo = new OutboxRepository(database);
    const claims = await Promise.all([repo.claim(1), repo.claim(1)]);
    const first = claims.flat().find((c) => c.id === message);
    assert(first);
    assert.equal(claims.flat().filter((c) => c.id === message).length, 1);
    // Publish succeeded, but the database acknowledgement was lost.
    await queue.add(
      'event.accepted',
      { outboxId: message },
      { jobId: message },
    );
    await database.query(
      "UPDATE outbox_messages SET lease_until=now()-interval '1 second' WHERE id=$1",
      [message],
    );
    assert.equal(await repo.acknowledge(message, first.lease_token), false);
    relay = new OutboxRelay(repo, url);
    await relay.tick();
    assert.equal(await repo.acknowledge(message, first.lease_token), false);
    const published = await database.query<{ published_at: Date | null }>(
      'SELECT published_at FROM outbox_messages WHERE id=$1',
      [message],
    );
    assert(published.rows[0].published_at);
    assert(await queue.getJob(message));
    await (await queue.getJob(message))?.remove();
    await database.query(
      "UPDATE events SET created_at=now()-interval '2 minutes' WHERE id=$1",
      [event],
    );
    await database.query(
      "UPDATE outbox_messages SET created_at=now()-interval '2 minutes' WHERE id=$1",
      [message],
    );
    const reconciliation = new ReconciliationRepository(database);
    assert.equal(await reconciliation.repairEvents(), 1);
    assert.equal(await reconciliation.repairEvents(), 0);
    await database.query('UPDATE events SET routed_at=now() WHERE id=$1', [
      event,
    ]);
    assert.equal(await reconciliation.repairEvents(), 0);
    const event2 = randomUUID(),
      destination = randomUUID(),
      key = randomUUID(),
      version = randomUUID(),
      outbox = randomUUID();
    const protection = new KeyProtection({
      kind: 'local',
      key: randomBytes(32).toString('base64'),
    });
    const protectedKey = await protection.protect(
      Buffer.from('synthetic-signing-key'),
      {
        organizationId: org,
        resourceId: destination,
        versionId: key,
        purpose: 'destination-hmac',
      },
    );
    await database.transaction(async (c) => {
      await c.query(
        "INSERT INTO destinations(id,organization_id,project_id,name) VALUES ($1,$2,$3,'Synthetic')",
        [destination, org, project],
      );
      await c.query(
        "INSERT INTO destination_secret_versions(id,organization_id,destination_id,status,ciphertext,nonce,tag,wrapped_key,key_ref,algorithm) VALUES ($1,$2,$3,'active',$4,$5,$6,$7,$8,$9)",
        [
          key,
          org,
          destination,
          protectedKey.ciphertext,
          protectedKey.nonce,
          protectedKey.tag,
          protectedKey.wrappedKey,
          protectedKey.keyRef,
          protectedKey.algorithm,
        ],
      );
      await c.query(
        "INSERT INTO destination_versions(id,organization_id,destination_id,version,url,headers,connect_timeout_ms,total_timeout_ms,retry_policy,secret_version_id) VALUES ($1,$2,$3,1,'https://8.8.8.8','{}',3000,10000,'{}',$4)",
        [version, org, destination, key],
      );
      await c.query(
        'UPDATE destinations SET current_version_id=$1 WHERE id=$2',
        [version, destination],
      );
      await c.query(
        "INSERT INTO routing_rules(id,organization_id,project_id,destination_id,event_type) VALUES ($1,$2,$3,$4,'order.created')",
        [randomUUID(), org, project, destination],
      );
      await c.query(
        "INSERT INTO events(id,organization_id,project_id,source_id,received_at,payload_hash,event_type) VALUES ($1,$2,$3,$4,now(),'synthetic','order.created')",
        [event2, org, project, source],
      );
      await c.query(
        "INSERT INTO outbox_messages(id,organization_id,message_type,event_id) VALUES ($1,$2,'event.accepted',$3)",
        [outbox, org, event2],
      );
    });
    worker = await NestFactory.createApplicationContext(
      EventWorkerModule.register(url),
      { logger: false, abortOnError: false },
    );
    await relay.tick();
    const deadline = Date.now() + 15000;
    while (Date.now() < deadline) {
      const row = await database.query<{ routed_at: Date | null }>(
        'SELECT routed_at FROM events WHERE id=$1',
        [event2],
      );
      if (row.rows[0].routed_at) break;
      await delay(100);
    }
    const routed = await database.query<{ routed_at: Date | null }>(
      'SELECT routed_at FROM events WHERE id=$1',
      [event2],
    );
    assert(
      routed.rows[0].routed_at,
      'Nest event worker must process the queue signal',
    );
    const signal = {
      outboxId: outbox,
      organizationId: org,
      eventId: event2,
      version: 1,
    };
    await worker.get(FanoutService).process(signal);
    await worker.get(FanoutService).process(signal);
    const deliveries = await database.query<{ n: number }>(
      'SELECT count(*)::int n FROM deliveries WHERE event_id=$1',
      [event2],
    );
    assert.equal(deliveries.rows[0].n, 1);
    const ready = await database.query<{ n: number }>(
      "SELECT count(*)::int n FROM outbox_messages WHERE organization_id=$1 AND message_type='delivery.ready'",
      [org],
    );
    assert.equal(ready.rows[0].n, 1);
    await database.query(
      "UPDATE deliveries SET created_at=now()-interval '2 minutes' WHERE event_id=$1",
      [event2],
    );
    await database.query(
      "UPDATE outbox_messages SET published_at=now(),created_at=now()-interval '2 minutes' WHERE organization_id=$1 AND message_type='delivery.ready'",
      [org],
    );
    assert.equal(await reconciliation.repairDeliveries(), 1);
    assert.equal(await reconciliation.repairDeliveries(), 0);
    const delivery = await database.query<{ id: string }>(
      'SELECT id FROM deliveries WHERE event_id=$1',
      [event2],
    );
    const deliveryId = delivery.rows[0].id;
    const dispatch = await database.query<{ id: string }>(
      'SELECT id FROM outbox_messages WHERE delivery_id=$1 LIMIT 1',
      [deliveryId],
    );
    const deliverySignal = {
      outboxId: dispatch.rows[0].id,
      organizationId: org,
      deliveryId,
      version: 1,
    };
    class SyntheticTransport extends DeliveryTransport {
      calls = 0;
      override async send() {
        this.calls++;
        return this.calls === 1
          ? { status: 429, retryAfter: '60' }
          : { status: 200 };
      }
    }
    const transport = new SyntheticTransport();
    const signer = new OutboundSignatureService(
      new DestinationService(database, protection),
    );
    const executor = new DeliveryExecutor(database, signer, transport);
    await database.query("UPDATE deliveries SET status='pending' WHERE id=$1", [
      deliveryId,
    ]);
    await database.query('UPDATE events SET payload=$1 WHERE id=$2', [
      Buffer.from('{}'),
      event2,
    ]);
    const deliveryClaims = await Promise.all([
      executor.claim(deliverySignal),
      executor.claim(deliverySignal),
    ]);
    const claim = deliveryClaims.find(Boolean);
    assert(claim);
    assert.equal(deliveryClaims.filter(Boolean).length, 1);
    await database.query(
      "UPDATE deliveries SET lease_until=now()-interval '1 second' WHERE id=$1",
      [deliveryId],
    );
    assert.equal(
      await executor.complete(claim, { status: 200, latencyMs: 1 }),
      false,
    );
    assert.equal(await executor.claim(deliverySignal), undefined);
    await database.query(
      'UPDATE deliveries SET next_attempt_at=now() WHERE id=$1',
      [deliveryId],
    );
    await Promise.all([
      executor.execute(deliverySignal),
      executor.execute(deliverySignal),
    ]);
    assert.equal(transport.calls, 1);
    const waiting = await database.query<{ status: string; delay: number }>(
      'SELECT status,extract(epoch FROM (next_attempt_at-now()))::int AS delay FROM deliveries WHERE id=$1',
      [deliveryId],
    );
    assert.equal(waiting.rows[0].status, 'retry_wait');
    assert(waiting.rows[0].delay > 55);
    await database.query(
      'UPDATE deliveries SET next_attempt_at=now() WHERE id=$1',
      [deliveryId],
    );
    await executor.execute(deliverySignal);
    await executor.execute(deliverySignal);
    assert.equal(transport.calls, 2);
    const evidence = await database.query<{ n: number }>(
      'SELECT count(*)::int n FROM delivery_attempt_evidence WHERE delivery_id=$1',
      [deliveryId],
    );
    assert.equal(evidence.rows[0].n, 6);
    const finalState = await database.query<{ status: string }>(
      'SELECT status FROM deliveries WHERE id=$1',
      [deliveryId],
    );
    assert.equal(finalState.rows[0].status, 'succeeded');
    await assert.rejects(
      database.query(
        "UPDATE delivery_attempt_evidence SET outcome='changed' WHERE delivery_id=$1",
        [deliveryId],
      ),
    );
    const thirdEvent = randomUUID(),
      thirdDelivery = randomUUID(),
      thirdMessage = randomUUID();
    await database.transaction(async (c) => {
      await c.query(
        "INSERT INTO events(id,organization_id,project_id,source_id,received_at,payload_hash,payload,routed_at) VALUES ($1,$2,$3,$4,now(),'synthetic',$5,now())",
        [thirdEvent, org, project, source, Buffer.from('{}')],
      );
      await c.query(
        'INSERT INTO deliveries(id,organization_id,project_id,event_id,destination_id,config_version_id,attempt_count) VALUES ($1,$2,$3,$4,$5,$6,4)',
        [thirdDelivery, org, project, thirdEvent, destination, version],
      );
      await c.query(
        "INSERT INTO outbox_messages(id,organization_id,message_type,delivery_id) VALUES ($1,$2,'delivery.ready',$3)",
        [thirdMessage, org, thirdDelivery],
      );
    });
    const thirdSignal = {
      outboxId: thirdMessage,
      organizationId: org,
      deliveryId: thirdDelivery,
      version: 1,
    };
    const last = await executor.claim(thirdSignal);
    assert(last);
    assert.equal(last.attempt, 5);
    assert(await executor.complete(last, { error: 'unknown', latencyMs: 1 }));
    await executor.execute(thirdSignal);
    assert.equal(transport.calls, 2);
    const exhausted = await database.query<{ status: string }>(
      'SELECT status FROM deliveries WHERE id=$1',
      [thirdDelivery],
    );
    assert.equal(exhausted.rows[0].status, 'dlq');
    const deliveryModule = await Test.createTestingModule({
      imports: [
        DeliveryWorkerModule.register(
          loadConfiguration({
            NODE_ENV: 'test',
            DATABASE_URL: url,
            KEY_PROVIDER: 'local',
            LOCAL_KEY_ENCRYPTION_KEY: randomBytes(32).toString('base64'),
          }),
        ),
      ],
    })
      .overrideProvider(DeliveryTransport)
      .useValue(transport)
      .compile();
    const deliveryQueue = new Queue(
      deliveryQueueName,
      { connection: queueConnection(url) },
      createPostgresBackend,
    );
    try {
      await deliveryModule.init();
      await relay.tick();
      const until = Date.now() + 15000;
      let state: string | undefined;
      while (Date.now() < until) {
        state = await (await deliveryQueue.getJob(thirdMessage))?.getState();
        if (state === 'completed') break;
        await delay(100);
      }
      assert.equal(state, 'completed');
      assert.equal(transport.calls, 2);
    } finally {
      await deliveryModule.close();
      await deliveryQueue.close();
    }
    await database.query(
      "INSERT INTO users(id,normalized_email,password_hash) VALUES ($1,$2,'synthetic')",
      [user, `${user}@example.test`],
    );
    await database.query(
      "INSERT INTO memberships(organization_id,user_id,role) VALUES ($1,$2,'Owner')",
      [org, user],
    );
    const replay = new ReplayService(database);
    const actor = { id: user, type: 'user' as const };
    const selection = { kind: 'single' as const, deliveryId };
    await assert.rejects(
      replay.preview(
        org,
        project,
        { id: randomUUID(), type: 'user' },
        selection,
      ),
    );
    const preview = await replay.preview(org, project, actor, selection);
    const replayed = await replay.request(
      org,
      project,
      actor,
      selection,
      'single-key',
      preview.fingerprint,
      'Synthetic recovery',
    );
    const repeated = await replay.request(
      org,
      project,
      actor,
      selection,
      'single-key',
      preview.fingerprint,
      'Synthetic recovery',
    );
    assert.equal(replayed.requestId, repeated.requestId);
    assert.equal(
      replayed.items[0].new_delivery_id,
      repeated.items[0].new_delivery_id,
    );
    await assert.rejects(
      replay.request(
        org,
        project,
        actor,
        selection,
        'single-key',
        preview.fingerprint,
        'Changed reason',
      ),
    );
    const lineage = await database.query<{ replay_of: string; status: string }>(
      'SELECT replay_of,status FROM deliveries WHERE id=$1',
      [replayed.items[0].new_delivery_id],
    );
    assert.equal(lineage.rows[0].replay_of, deliveryId);
    const original = await database.query<{ status: string }>(
      'SELECT status FROM deliveries WHERE id=$1',
      [deliveryId],
    );
    assert.equal(original.rows[0].status, 'succeeded');
    const batch = {
      kind: 'batch' as const,
      from: new Date(Date.now() - 86400000).toISOString(),
      until: new Date(Date.now() + 86400000).toISOString(),
    };
    await database.query(
      "UPDATE deliveries SET status='failed_final' WHERE id=$1",
      [deliveryId],
    );
    const batchPreview = await replay.preview(org, project, actor, batch);
    const trigger = 'test_replay_' + org.replaceAll('-', '');
    await database.query(`CREATE FUNCTION ${trigger}() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN IF NEW.organization_id='${org}'::uuid AND NEW.replay_request_id IS NOT NULL
        AND EXISTS(SELECT 1 FROM deliveries WHERE replay_request_id=NEW.replay_request_id)
        THEN RAISE EXCEPTION 'synthetic interruption'; END IF; RETURN NEW; END $$`);
    try {
      await database.query(
        `CREATE TRIGGER ${trigger} BEFORE INSERT ON deliveries FOR EACH ROW EXECUTE FUNCTION ${trigger}()`,
      );
      await assert.rejects(
        replay.request(
          org,
          project,
          actor,
          batch,
          'batch-key',
          batchPreview.fingerprint,
          'Synthetic batch',
        ),
      );
    } finally {
      await database.query(`DROP TRIGGER IF EXISTS ${trigger} ON deliveries`);
      await database.query(`DROP FUNCTION ${trigger}()`);
    }
    const batchResult = await replay.request(
      org,
      project,
      actor,
      batch,
      'batch-key',
      batchPreview.fingerprint,
      'Synthetic batch',
    );
    assert.equal(batchResult.items.length, 2);
    assert(
      batchResult.items.every(
        (item: { status: string }) => item.status === 'created',
      ),
    );
    await assert.rejects(
      replay.request(
        org,
        project,
        actor,
        batch,
        'batch-key',
        batchPreview.fingerprint,
        'Changed batch',
      ),
    );
    assert.equal(await reconciliation.repairDeliveries(), 0);
  } finally {
    await worker?.close();
    await relay?.close();
    await queue?.close();
    await migration.close();
    await database.transaction(async (c) => {
      for (const table of [
        'replay_items',
        'replay_request_keys',
        'outbox_messages',
        'delivery_attempt_evidence',
        'deliveries',
        'routing_rules',
        'ingress_requests',
        'events',
        'source_secret_versions',
        'sources',
      ])
        await c.query(`DELETE FROM ${table} WHERE organization_id=$1`, [org]);
      for (const table of ['replay_requests', 'audit_records', 'memberships'])
        await c.query(`DELETE FROM ${table} WHERE organization_id=$1`, [org]);
      await c.query('DELETE FROM users WHERE id=$1', [user]);
      await c.query(
        'UPDATE destinations SET current_version_id=NULL WHERE organization_id=$1',
        [org],
      );
      for (const table of [
        'destination_versions',
        'destination_secret_versions',
        'destinations',
        'projects',
      ])
        await c.query(`DELETE FROM ${table} WHERE organization_id=$1`, [org]);
      await c.query('DELETE FROM organizations WHERE id=$1', [org]);
    });
    await database.onModuleDestroy();
  }
});
