# Architecture Review and Committee Defense

Status: Prepared review package for a proposed target design. It is not evidence of implementation or stakeholder approval.

## A. Executive summary

Webhooks Platform is a multi-tenant HTTP webhook ingestion and delivery service. The proposed MVP is a Modular Monolith with pragmatic DDD boundaries. One backend codebase runs as Management/Ingestion API, Outbox Relay and Delivery Workers. PostgreSQL is the proposed durable source of truth. An application Transactional Outbox records dispatch intent atomically with Event, Delivery, retry and replay state changes. A queue wakes workers; it is not the product's canonical record.

Each Event may fan out to independent Deliveries, one per Destination. Each Delivery has append-only Attempt evidence, finite retry policy, terminal DLQ and explicit replay that creates a new Delivery. Delivery is at-least-once; exactly-once external side effects and ordering are not promised. Security design separates one-way API-key verification hashes from retrievable-but-encrypted HMAC secrets and treats customer Destination URLs as an SSRF boundary.

Everything above is proposed. The inspected GitHub repository currently contains planning documents only, not implementation.

## B. Key decisions to defend

| Proposal | Why | Trade-off / evidence required |
|---|---|---|
| Modular Monolith | Clear module boundaries without distributed deployment overhead | Requires module dependency tests; approve via architecture decision process |
| PostgreSQL system of record | Atomic Event/Outbox/Delivery state and constraints | Shared bottleneck; measure pools/IO and approve hosting |
| Transactional Outbox | Closes DB/queue dual-write gap | Relay can duplicate; idempotency and reconciliation required |
| Polling Relay initially | Simpler than CDC for MVP | Polling load; benchmark before scale |
| Queue is notification/worker mechanism | Product truth remains in DB | Queue loss requires reconciliation |
| At-least-once | Honest and recoverable semantics | Customer may see duplicate HTTP effects |
| No ordering promise | No source FR demands it | Consumers handle out-of-order events |
| Terminal DLQ + new replay Delivery | Preserves audit history and INV-08 | Replay needs permission, idempotency and bounds |
| Encrypted HMAC secret | HMAC requires original secret or protected MAC operation | INV-07 amendment and KMS design pending |
| SSRF-aware outbound HTTP | Customer-controlled URLs are untrusted | DNS/redirect/network tests are mandatory |

## C. Alternative architecture defense

**Why not microservices?** There is one MVP product and no evidence of independent teams, release cadence or data ownership. Microservices add distributed transactions, network failure, service discovery, tracing and deployment burden without solving a demonstrated problem.

**Why not a single layered monolith without modules?** Layers alone do not establish ownership of Source, Routing, Delivery or tenant invariants. Modular boundaries are needed to avoid cross-module table writes and circular dependencies.

**Why not Kafka?** The PRD explicitly defers Kafka/full microservices. A transactional DB Outbox plus a job queue is sufficient until measured streaming/fan-out needs justify Kafka.

**Why not direct post-commit queue publish?** It has a crash window after DB commit and before publish. The Outbox closes that gap.

## D. Technology defense

- **TypeScript/Node/NestJS:** candidate aligned with planned learning/tooling; no repo package manifest. Need T-049 compatibility proof.
- **PostgreSQL:** relational tenant/resource model, ACID transaction and row locks. PostgreSQL 18.x is a conservative candidate, not accepted.
- **BullMQ PostgreSQL backend:** conditional to avoid Redis service. Must pass Nest adapter, delayed jobs, crash recovery and pool spike. If it fails, BullMQ + Redis is a practical fallback.
- **Redis:** not needed for cache without evidence; may be queue backend if benchmark justifies.
- **OpenTelemetry:** standard instrumentation for cross-process trace/metrics. No vendor selection.
- **Docker/GitHub Actions:** candidates for repeatable build/deploy; no config exists yet.

## E. Distributed systems questions

### 1. Why is exactly-once delivery not promised?
HTTP receiver may process the request and send a response that is lost. Sender cannot distinguish that from a request that never arrived. Retrying can duplicate the effect. The platform promises at-least-once attempts and stable identifiers, not exactly-once external effects. See [Delivery Lifecycle](08-delivery-lifecycle-and-recovery.md).

### 2. What does the Transactional Outbox solve?
It commits the Event and a durable instruction to process it in one DB transaction. A separate Relay publishes later. This avoids the DB/queue dual-write loss window. See [Outbox](07-transactional-outbox-and-relay.md).

### 3. Can Relay publish twice?
Yes. If queue publish succeeds but acknowledgement is lost, lease expires and another Relay may publish again. Consumers use stable message IDs, DB constraints and guarded transitions.

### 4. What if Worker crashes after destination accepted request?
The remote side effect may have happened while the platform lacks a recorded response. Attempt outcome becomes unknown; retry may duplicate. Customer consumers should deduplicate by stable Event/Delivery ID.

### 5. How do you avoid duplicate Delivery creation?
Use database uniqueness based on approved logical fan-out identity and conditional transactions. Queue-level job deduplication is not sufficient. Exact unique key depends on GAP-007 rule semantics.

### 6. Why persist next_attempt_at in PostgreSQL?
Queue delayed jobs can be lost or expire. DB stores canonical due time; reconciliation republishes work when queue notification is missing.

### 7. What is the difference between Event and Delivery?
Event is one accepted input. One Event may have many independent Deliveries, one per Destination. Delivery state is not Event state.

### 8. Why is DLQ terminal?
INV-08 says exhausted Deliveries are not automatically retried. Replay creates a new Delivery so old history remains intact.

### 9. How is fan-out partial success handled?
Each Destination has its own Delivery and Attempts. One success cannot mark another successful; one failure cannot mark siblings failed.

### 10. Is ordering guaranteed?
No. The PRD does not specify a guarantee. Concurrent relays/workers and retry scheduling can reorder. A future ordered mode needs product requirement and partition/key design.

## F. Database questions

### 1. Why PostgreSQL?
The product has relational ownership, many-to-one relationships, unique constraints, transactions and concurrent claim work. PostgreSQL supports these with mature MVCC and row locks. The exact major version and hosting remain pending.

### 2. Why not put everything in JSONB?
Payload is flexible, but tenant ownership, delivery state, attempts, memberships and constraints are relational. Store raw payload bytes separately and parsed JSON only when product queries require it.

### 3. Why READ COMMITTED?
Most operations can use default isolation plus unique constraints, guarded updates and explicit row locks. Raising isolation globally is not a substitute for modeling invariants. Concurrency tests must validate each claim path.

### 4. What is SKIP LOCKED for?
Concurrent Relays can claim different pending Outbox rows without waiting on rows locked by another Relay. Claim transaction stays short; publish occurs outside the lock.

### 5. How is tenant integrity enforced in DB?
Composite tenant keys/FKs prevent cross-Organization references; every query is scoped by authenticated Organization. RLS may add defense in depth after pool context is designed.

### 6. How are migrations handled?
Versioned migrations, applied once as a release step. Use expand/deploy/backfill/contract for rolling deployments. No synchronize in persistent environments.

### 7. How is backup validated?
A backup is not evidence of recovery. Restore to isolated environment, verify data and reconcile queue work, record actual RPO/RTO.

## G. Security questions

### 1. Why can't HMAC secret be stored as Hash only?
HMAC computation needs the secret value or a protected MAC operation. A one-way hash cannot reconstruct it. Hash API keys; encrypt HMAC secrets using authenticated encryption and KMS/KEK, or use a suitable KMS MAC operation. INV-07 amendment requires approval.

### 2. What does HMAC prove?
It proves message integrity/authenticity relative to possession of the shared key. It does not by itself prove freshness; timestamp/nonce/replay policy is needed.

### 3. How do you prevent SSRF?
Validate URL syntax and scheme, resolve DNS at connection time, block private/reserved/metadata addresses for IPv4/IPv6, pin validated IP while preserving TLS hostname verification, disable redirects or revalidate every hop, and apply egress controls.

### 4. How is tenant isolation tested?
Enumerate every resource/API and try cross-tenant reads/writes, forged IDs, replay, background job payload tampering and nested resource access. Assert denial and no data leak.

### 5. How are secrets rotated?
Versioned keys with a controlled overlap period; switch active key, verify new signatures, then revoke old version. Exact overlap/revocation contract pending GAP-019.

## H. Trade-off defense table

| Choice | Gain | Sacrifice | Why acceptable for MVP | Reversal |
|---|---|---|---|---|
| Modular monolith | Simpler delivery with module ownership | Shared deployment | One product/team and shared transaction model | Extract stable module |
| PostgreSQL truth | Atomic state | Shared DB load | Correctness more important than premature service split | Redis/CDC/partition after measurement |
| Polling Relay | Operational simplicity | Periodic query overhead | Expected MVP scale unknown | CDC if measured |
| At-least-once | Recovery without false promise | Duplicates | HTTP cannot ensure receiver side effect exactly once | Recipient idempotency |
| No ordering | Concurrency and simplicity | Out-of-order events | Not a source requirement | Scoped ordering with approval |
| Snapshot config | Stable retry target | More versioned data | Audit and predictable retry behavior | Explicit policy change |
| No cache initially | Simpler consistency | Some repeated reads | No profile showing bottleneck | Add measured cache |

## I. Difficult committee questions

**Q: Your queue uses PostgreSQL; why keep an Outbox?**  
Because the queue library's own connection pool/autocommit cannot join the business transaction. The application Outbox is the atomic durable intent; BullMQ is the transport/worker mechanism. A PostgreSQL backend does not remove the dual-write problem.

**Q: If Outbox marks a message published, how do you know queue never loses it?**  
You do not infer permanent queue durability from enqueue acknowledgement. Persist due work and run reconciliation against PostgreSQL Delivery/Outbox state. Queue is a wake-up mechanism; DB state can regenerate signals.

**Q: Why append-only attempts if you need to mark started and completed?**  
Represent lifecycle as append-only start/result facts or append-only evidence rows. A mutable projection may show current status, but historical facts are not rewritten. If a process dies after request, outcome is unknown.

**Q: What if rule changes while an event is pending?**  
GAP-020 is unresolved. Proposed model versions configuration and snapshots effective routing/destination config at Delivery creation. This must be approved; replay semantics are separately defined.

**Q: Does one Event status become failed if one of three Destinations fails?**  
No. Delivery belongs to one Destination (INV-03); aggregate Event view exposes partial outcomes without coupling.

**Q: Can you scale infinitely by adding Workers?**  
No. PostgreSQL, queue, outbound network and customer destinations are bottlenecks. Worker scale is bounded by DB pools, rate limits, queue capacity and downstream response rate. Measure before setting capacity claims.

**Q: Why not use Redis for queue immediately?**  
Redis is a mature BullMQ backend, but it adds another service and operational burden. PostgreSQL backend is a candidate to reduce MVP dependencies. The choice is conditional on compatibility and load testing; Redis is the fallback if DB contention or queue requirements justify it.

**Q: Why not use RLS to guarantee tenant isolation?**  
RLS can be defense in depth, but pooled connections and transaction-local tenant context must be designed correctly. It does not replace application authorization, composite FKs or adversarial tests.

**Q: What prevents an attacker from changing DNS after URL validation?**  
Validation only at create time is insufficient. Resolve and validate at connection time, pin the address for the connection, preserve TLS hostname verification and enforce egress rules. DNS rebinding tests are required.

**Q: Is the design ready to implement?**  
The high-level design is reviewable, but not all product contracts are ready. Critical GAPs—HMAC, RBAC, Project scope, idempotency, retention, failure taxonomy, SSRF, durable acceptance and resource authorization—need explicit decisions. Numeric NFR targets and hosting are also pending.

## J. Review conclusion

The design is coherent as a target architecture if its stated assumptions are approved and the critical tests are implemented. It is not yet implementation-complete or production-ready. A committee should specifically challenge GAP-001, GAP-003/004/006/008/010/014/015/018, queue reconciliation, retry state durability, destination configuration snapshot and restore evidence.

## K. Recommended reading order

1. [Architecture index](README.md)
2. [Requirements and drivers](01-requirements-and-architecture-drivers.md)
3. [Architecture overview](02-architecture-overview.md)
4. [Outbox](07-transactional-outbox-and-relay.md)
5. [Delivery lifecycle](08-delivery-lifecycle-and-recovery.md)
6. [Data architecture](09-data-architecture.md)
7. [Security and threat model](11-security-and-privacy-architecture.md) / [12-threat-model](12-threat-model.md)
8. [Technology selection](14-technology-and-tooling-selection.md)
9. [Risks and questions](19-architecture-risks-and-open-questions.md)
