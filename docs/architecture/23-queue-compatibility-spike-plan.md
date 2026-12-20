# Queue compatibility spike plan

Status — Proposed. No executable spike has been authorized or run. WP-010 specifies this investigation; WP-015 requires evidence or explicit authorization of a separate bounded experiment. Do not initialize the application during this documentation task.

## Question and candidates

Can the proposed BullMQ PostgreSQL backend work with the selected Nest adapter and meet the platform's recovery requirements without unacceptable contention? Compare it with BullMQ/Redis using the same workload. Custom SQL queue ownership is a separate alternative if both fail.

The [technology proposal](14-technology-and-tooling-selection.md) names Node 26, TypeScript 6, NestJS 12, PostgreSQL 18.x, BullMQ 6.7.x and TypeORM 0.3.x or 1.x. Exact patches, `@nestjs/bullmq`, `pg` and transitive dependencies are unpinned. Record actual versions, supported runtime ranges and lockfile before any experiment. Documentation alone does not establish a compatible combination.

## Evidence and boundaries

Use an isolated, disposable environment with synthetic data after explicit authorization. No production deployment or production queue code. Record environment, versions, commands, results, limits and failure traces.

| Experiment | Pass condition |
|---|---|
| Factory propagation | Producer, worker and QueueEvents use the intended backend through the actual Nest adapter. |
| Schema lifecycle | Explicit migration succeeds on fresh DB and upgrade; incompatible clients fail safely. |
| Transaction boundary | Business rollback does not leave an accepted Event; Queue.add is independent of the business transaction. Application Outbox remains atomic with business state. |
| Delayed work | Future jobs do not trigger business execution before the durable due time; restart recovers due work. |
| Worker crash and duplicate jobs | Kill after claim and after publish; recover stalled work, guard logical transitions and record unknown HTTP outcomes. |
| Transport loss | Remove a queued signal; DB reconciliation reissues a signal with a new dispatch generation if an old queue job ID is retained. |
| Retry ownership | Disable or bound transport retries; business attempt count, backoff and DLQ remain controlled by DB state. |
| Concurrency and load | Measure ingestion p95, queue lag, pool wait, connection count including LISTEN, and DB IO under mixed load. Compare against owner-approved budgets; absent budgets means no capacity pass. |
| Outage and restart | Restart PostgreSQL and the backend; observe bounded reconnect, no false acceptance, and recovery from durable state. |

## Decision

Technical Lead records pass, fail or inconclusive for each row and selects the backend. If PostgreSQL fails compatibility or approved resource budgets, evaluate Redis with persistence and recovery configured. If evidence is missing, keep D-04 and ADR-0003 Proposed. Remove the disposable experiment only under its separate authorization and retain the evidence report.
