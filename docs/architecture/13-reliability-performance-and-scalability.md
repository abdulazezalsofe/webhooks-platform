# Reliability, Performance and Scalability

Status: Proposed quality strategy. No benchmark, availability or production result exists.

## 1. Reliability model

The primary reliability contract is durable acceptance: 2xx only after Event and Outbox commit (INV-01). After acceptance, internal dispatch must be recoverable from durable state. Delivery is at-least-once; duplicate external side effects remain possible. A customer endpoint's availability is outside platform control.

## 2. Throughput dimensions

| Measure | Definition | Why separate |
|---|---|---|
| Ingestion rate | HTTP requests/events accepted per second | API and DB commit capacity |
| Outbox throughput | Durable dispatch records published per second | Relay query/lock and queue producer capacity |
| Queue throughput | Jobs enqueued/dequeued/processed per second | Backend and Worker scheduling capacity |
| Delivery throughput | Outbound attempts completed per second | Worker concurrency, network and DB writes |
| Destination response rate | Responses completed per Destination/time | Customer capacity and rate limit |

A high queue dequeue rate does not mean high successful delivery throughput. A fast API response does not prove downstream processing is healthy.

## 3. Bottleneck analysis

- PostgreSQL: write IOPS, WAL, indexes, vacuum, row-lock contention, connection pool saturation, large payload storage and dashboard queries.
- Relay: polling frequency, SKIP LOCKED contention, batch size, queue publish latency and oldest row age.
- Queue: backend latency, delayed-job scheduling, persistence, connection/listener overhead and job retention.
- Worker: CPU/heap, HTTP concurrency, DNS/TLS handshake, response body size, per-destination slow endpoints.
- Destination hot spots: one tenant/host can consume concurrency and starve others without fair scheduling.
- Retry storms: correlated outages can amplify traffic; full jitter, Retry-After and caps reduce synchronization.
- Dashboard: broad time-range queries and JSON payload filtering can contend with writes.

## 4. Scaling strategy

Start with vertical sizing and measured connection budgets. Scale API replicas for ingress and Worker replicas/concurrency for delivery independently. Relay can have multiple replicas using DB claim leases. Avoid autoscaling solely on queue depth without checking DB saturation and Destination throttles.

A fair scheduler or per-tenant quotas may be required to prevent noisy neighbors; exact policy depends on GAP-009 and GAP-018. Keep connection pools bounded across all processes.

## 5. Timeouts, shutdown and isolation

- Configure connection, TLS handshake, request and total timeouts.
- Worker must stop accepting new jobs during graceful shutdown and finish/record current work within bounded grace; lease recovery handles forced termination.
- Limit response body capture and outbound concurrency.
- Use destination-scoped rate limits when approved.
- Circuit breaker is deferred; first use timeouts, retry budget, backoff and rate limiting. Add breaker only if measured repeated failures justify it.
- Bulkheads are implemented first as process/worker concurrency limits; separate pools may be needed for high-risk destinations.

## 6. Capacity and performance measurement plan

T-024/T-038/T-101 should define workload profile before targets:
- average and burst ingress rate;
- payload size distribution;
- routing fan-out distribution;
- destination latency/error distribution;
- retry ratio and outage duration;
- tenant count and hot-tenant share;
- event/attempt retention horizon.

Measure p50/p95/p99 ingestion latency, DB commit latency, outbox lag, queue wait, worker duration, destination latency, attempts per delivery, DLQ rate, pool wait and DB CPU/IO. Record test environment and workload seed. Do not present synthetic or local benchmarks as production capacity.

## 7. Recovery targets

RPO and RTO are not defined by the PRD. Product/Technical/Operations owners must approve them before production. Backup cadence, PITR window, restore procedure, queue rebuild/reconciliation and failover behavior must be tested. A single database outage blocks new durable acceptance; no 2xx should be returned until writes are restored.

## 8. SLO and alert candidates

Candidate signals only; thresholds pending T-024:
- ingestion 5xx / non-acceptance rate;
- p95/p99 commit latency;
- oldest unpublished Outbox age;
- pending Outbox count and publish failures;
- due Delivery backlog age;
- queue wait time and stalled job count;
- Delivery success/failure and retry rate;
- DLQ growth;
- destination 429/5xx and timeout rate;
- Worker/Relay heartbeat and DB pool saturation;
- KMS errors and signature rejection anomalies.

## 9. Architectural evolution triggers

Consider Redis if queue backend measurably competes with PostgreSQL. Consider CDC if polling load or multiple downstream subscribers justify operational cost. Consider partitioning/archival when retention volume causes measured index/vacuum issues. Consider service extraction only after stable module contracts and independent scaling/ownership needs exist.

## 10. Related documents

- [Outbox](07-transactional-outbox-and-relay.md)
- [Deployment](15-deployment-and-infrastructure.md)
- [Observability](17-observability-and-operations.md)
- [Technology selection](14-technology-and-tooling-selection.md)
