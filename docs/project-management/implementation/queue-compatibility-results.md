# Queue compatibility results

## Environment and scope

Isolated Docker PostgreSQL 18.7, Docker server 29.6.2, Node 24.13.1, npm 11.8.0. Exact dependencies and transitive lockfile are in [the experiment](../../../tools/queue-spike/package-lock.json). Nest 12.7.3, adapter 12.0.2, BullMQ 6.9.0, pg 8.23.1. BullMQ 6.7.0 is a test-only upgrade alias with the transitive semver dependency overridden to 7.8.6. All data was synthetic. No production system was tested.

## Results against the spike plan

| Criterion | Result and limits |
|---|---|
| Factory propagation | PASS. `node spike.mjs` exercised Nest producer, processor and QueueEvents listener. The first attempt missed the event before listener readiness; waiting for `queueEvents.waitUntilReady()` fixed the test. |
| Schema lifecycle | PASS fresh, repeat migration and incompatible minimum-client rejection. `node upgrade.mjs` migrated 6.7.0 schema version 11 to 6.9.0 version 13 with pending migrations, including a rerun after the dependency override. Rolling mixed-version deployment remains untested. |
| Transaction boundary | PASS synthetic transaction rollback left no intent; enqueue was separate. Application atomicity remains to be implemented and tested. |
| Delayed work | PASS delayed job ran after the configured delay. |
| Worker crash | PASS `node recovery.mjs` killed a claimed worker and another completed its stalled job. Real HTTP unknown outcomes remain untested. |
| Transport loss | PASS `node transport-loss.mjs` removed a queued signal, generated a new one from durable intent and guarded duplicate completion. |
| Retry ownership | PASS `node retry-ownership.mjs` observed one transport attempt on failure with attempts set to one. Business retry policy remains in application state. |
| Concurrency and load | Local engineering budget PASS. `node schema-and-load.mjs` processed 100 synthetic jobs with concurrency 4 and a separate pool of 4. Final full-suite insert p95 17 ms, pool wait p95 15 ms, queue lag p95 52 ms, peak sampled DB connections 16, shared block read/hit deltas 0/465. Local limits were 500/250/1000 ms and 25 connections respectively, set as engineering checks under the owner's delegation. Insert latency is a DB surrogate for ingestion. No production workload, CPU measurement or sustained capacity budget is approved. |
| Restart | PASS `node verify-restart.mjs` found committed intent and a completed job after restarting the isolated container. `node outage.mjs` rejected an unavailable query and resumed processing after a brief pause. The published port changed after restart and was refreshed. Prolonged outage and full application reconnect remain unverified. |

## Decision boundary

Functional evidence supports selecting PostgreSQL as the initial development backend with the application Outbox authoritative. Capacity and production readiness are unproven. Before release, run sustained outage/reconnect, mixed-load and restore exercises against the chosen deployment. Evaluate Redis if the PostgreSQL backend fails those checks. Do not enable automatic schema migration at application startup.

Official references are [BullMQ PostgreSQL](https://docs.bullmq.io/guide/postgresql) and [Nest queues](https://docs.nestjs.com/techniques/queues). The executable results establish only the scenarios above.
