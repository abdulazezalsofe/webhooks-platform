# Transactional Outbox and Relay

Status: Proposed reliability design. Main invariants: INV-01, INV-02, INV-03, INV-05, INV-08. Related tasks: T-044, T-069, T-071, T-075, T-080, T-096.

## 1. Dual-write problem

Ingestion must persist both the Event and a durable instruction to process it. If the database commits and the process dies before queue publication, an accepted Event is stranded. If queue publication happens first and the database transaction fails, a Worker receives a reference to nonexistent data. Ordinary retry cannot make writes to independent systems atomic.

Persist Event and Outbox record in the same PostgreSQL transaction. Relay publishes committed records later.

## 2. Acceptance transaction

~~~mermaid
sequenceDiagram
  participant API as Ingestion API
  participant DB as PostgreSQL
  participant Q as Queue
  API->>DB: BEGIN
  API->>DB: INSERT Event
  API->>DB: INSERT Outbox(EventAccepted)
  API->>DB: COMMIT
  DB-->>API: Commit confirmed
  API-->>API: Return 2xx
  Note over Q: Queue is outside acceptance transaction
~~~

Before commit, accepted Event does not exist as a durable product fact. After commit, Event and dispatch intent exist together. If commit outcome is ambiguous due to connection loss, do not claim success until transaction outcome is safely resolved. A stable request identity may help only if its deduplication contract is approved.

For later async transitions:
- routing creates Delivery rows and DeliveryDispatch Outbox rows in one transaction;
- retry scheduling updates next_attempt_at and creates dispatch intent in one transaction;
- replay creates new Delivery, replay audit fact and dispatch intent in one transaction.

## 3. Proposed Outbox model

| Field | Purpose |
|---|---|
| id | Immutable stable message ID |
| organization_id | Tenant ownership/query scope |
| aggregate_type / aggregate_id | Domain object that caused message |
| message_type | EventAccepted, DeliveryDispatch, RetryDue, ReplayRequested |
| schema_version | Payload contract version |
| payload | Small immutable reference payload; avoid copying raw customer payload |
| created_at / available_at | Creation and earliest publish time |
| published_at | Set after confirmed transport enqueue |
| lease_owner / lease_token / lease_expires_at | Claim ownership and recovery deadline |
| publish_attempts | Relay attempt count |
| last_error_code | Sanitized error class |
| quarantined_at | Explicit poison/quarantine state |

Prefer stable IDs and schema version in Outbox payload; Event row remains authoritative.

## 4. Polling versus CDC

| Approach | Advantages | Costs / failure modes | MVP assessment |
|---|---|---|---|
| PostgreSQL polling | Simple deployment, explicit retry/lease, operational queries | Polling load and lock contention; batch/index tuning | Preferred initial relay |
| Logical decoding / CDC (e.g. Debezium) | Efficient change stream; useful for high-volume/multiple consumers | Replication slots, WAL retention, connector operations, schema evolution and replay | Defer until evidence justifies |
| Trigger that sends to external queue | Immediate signal | Network side effects in DB trigger are unsafe and not transactionally coordinated | Reject |
| Queue-first acceptance | Low latency | Queue becomes acceptance dependency; no atomic DB/queue transaction | Reject |
| Post-commit publish only | Simple | Crash between commit and publish loses dispatch | Reject as sole mechanism |

CDC is not exactly-once by itself. Consumers still need idempotency, offset/replay management and operational recovery.

## 5. Claim and publish algorithm

1. In a short DB transaction select eligible unpublished rows whose available_at is due and lease has expired.
2. Order by created_at/id for fairness, not a delivery-order promise.
3. Claim bounded rows using row locks such as FOR UPDATE SKIP LOCKED.
4. Assign lease token/expiry and increment publish_attempts.
5. Commit before network I/O.
6. Publish stable message ID outside transaction.
7. On confirmation mark published only if lease token matches.
8. On transient error set next available time with bounded backoff.
9. On poison failure quarantine, alert and retain evidence.

Never hold DB row locks while publishing over network. Lease is recovery, not proof that prior publisher did nothing.

## 6. Concurrent relays and duplicates

SKIP LOCKED lets relays claim disjoint rows. Lease-token guarded acknowledgement prevents a stale claimant overwriting a newer claimant's state. If publish succeeds but acknowledgement is lost, another Relay republishes. This is expected at-least-once behavior. Consumer handlers must be idempotent using stable IDs and DB constraints.

## 7. Important BullMQ transaction limitation

BullMQ 6 offers PostgreSQL and Redis backends. Its PostgreSQL backend uses PostgreSQL tables and LISTEN/NOTIFY wakeups; Redis remains the default and most battle-tested backend. Throughput is workload-dependent and pool sizing must include Workers and dedicated LISTEN connections.

NestJS's current Transactional Outbox documentation (verified 2026-12-20) states that BullMQ Queue.add uses its own connection pool in autocommit mode and cannot join the business transaction. Thus a BullMQ PostgreSQL backend is **not** the application's transactional Outbox. Persist the platform Outbox in the Event/Delivery transaction, then let Relay call Queue.add.

Use Outbox ID as stable job ID where supported, but do not rely on queue deduplication/retention alone; consumers also enforce DB idempotency.

## 8. Queue alternatives

| Option | Benefits | Risks / costs | Decision posture |
|---|---|---|---|
| BullMQ + PostgreSQL backend | No separate Redis initially; shared queue API | Shares DB CPU/IO and connections with product data; compatibility test required | Conditional candidate |
| BullMQ + Redis | More mature/default BullMQ backend; isolates queue workload | Adds service, persistence, network, backup and operations | Switch if measured need |
| Custom PostgreSQL queue | Control and fewer dependencies | Team owns locking, scheduler, retries, stalled recovery and metrics | Avoid unless library fails |
| Kafka | Streaming/partitioning ecosystem | Excessive complexity for MVP; deferred by PRD | Not selected |

## 9. Failure scenarios

| Scenario | Safeguard |
|---|---|
| DB commits; Relay has not run | Outbox row remains durable |
| Relay crashes after claim | Expired lease reclaimed |
| Publish succeeds; acknowledgement lost | Duplicate publish; idempotent consumer |
| Queue unavailable | Relay retries; Event remains accepted |
| Queue loses a job after enqueue | Reconciliation scans pending/due Delivery state and republishes missing wake-up |
| Duplicate Worker message | Conditional state transition and unique constraints |
| Poison message | Quarantine and alert |
| High backlog | Bounded batches, concurrency caps, age alerts |
| Queue backend saturates DB | Separate pools, query/IO analysis, benchmark, consider Redis |

Outbox published acknowledgement does not prove queue will preserve a task forever. Persist next action/status in PostgreSQL and reconcile due Deliveries without active dispatch lease. Reconciliation interval and bounds require measurement.

## 10. Ordering, backpressure and retention

Outbox is a durable intent ledger, not ordering guarantee. SKIP LOCKED, multiple relays, multiple Workers and retries can reorder messages. PRD promises no ordering. Monitor oldest unpublished age, pending count, publish failures, reconciliation repairs and backlog growth.

Bound claim batch size, Relay concurrency, producer/Worker concurrency and connection pools. Clean published rows only after an approved safety window covering queue redelivery, audit and reconciliation. Never delete unpublished or quarantined records to make dashboards green.

## 11. Queue spike acceptance

T-049/T-057/T-095/T-096/T-097 should prove actual BullMQ PostgreSQL backend compatibility with selected Node/Nest/BullMQ versions; Nest adapter backendFactory; delayed jobs/retries/duplicate publication/Worker crash/lease recovery/QueueEvents; pool sizing; independent schema migration; Postgres restart/failover; and reconciliation when queue work is missing.

If the spike fails, choose the simplest viable backend. Do not claim compatibility without evidence.

## 12. References

- [NestJS Transactional Outbox](https://docs.nestjs.com/reliability/outbox)
- [BullMQ PostgreSQL backend](https://docs.bullmq.io/guide/postgresql)
- [PostgreSQL SELECT locking clause](https://www.postgresql.org/docs/current/sql-select.html)
- [PostgreSQL explicit locking](https://www.postgresql.org/docs/current/explicit-locking.html)
- [Transactional Outbox pattern](https://microservices.io/patterns/data/transactional-outbox.html)

## 13. Related diagrams

- [Atomic persistence](diagrams/10-transactional-outbox-sequence.mmd)
- [Relay processing](diagrams/11-outbox-relay-sequence.mmd)
- [Worker sequence](diagrams/12-queue-worker-sequence.mmd)
- [Failure recovery](diagrams/21-failure-recovery.mmd)
