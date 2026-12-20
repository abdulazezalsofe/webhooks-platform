# Testing and Architecture Validation

Status: Proposed test strategy. No test suite or CI pipeline exists in the inspected repository.

## 1. Testing pyramid and boundaries

| Level | Scope | Main tools / environment candidate | Evidence |
|---|---|---|---|
| Unit / Domain | State transitions, routing rules, retry math, auth policy | Vitest/Jest; no DB | Deterministic domain tests |
| Module integration | Public module contracts and dependency direction | Nest testing utilities | Contract and architecture tests |
| Database integration | Constraints, transactions, locks, MVCC, migrations | Real PostgreSQL in CI | Integration suite with independent connections |
| Queue integration | Delayed/retry/stalled jobs and adapter compatibility | Real selected backend | Queue spike report |
| API / E2E | Registration, source, routing, replay and dashboard API | HTTP test client | OpenAPI/API acceptance |
| Contract | External provider signature and destination request | Fixtures and mock HTTP server | Versioned contract tests |
| Security | Tenant, SSRF, HMAC, credential, logging | Adversarial tests | Security gate report |
| Concurrency/failure | Duplicate publish, worker crash, race, DB outage | Fault injection | Recovery evidence |
| Load/performance | Ingestion, fan-out, delivery and mixed load | k6/autocannon candidate | Repeatable benchmark report |
| Operations | Backup/restore, deployment, runbooks | Staging/isolated DB | Restore drill and release checklist |

## 2. Invariant verification matrix

| Invariant | Test |
|---|---|
| INV-01 | Force DB failure before commit; assert no 2xx and no partial Event/Outbox. Stop Relay after commit; assert Event accepted and Outbox remains. |
| INV-02 | Duplicate queue publish and Worker execution; verify no exactly-once claim and stable logical records. |
| INV-03 | Route one Event to two Destinations; fail one and succeed the other; assert independent Delivery states. |
| INV-04 | Attempt update/delete via application role/API must fail; append next attempt instead. |
| INV-05 | Replay Delivery; assert new ID/linkage and byte-for-byte unchanged old Delivery/Attempt history. |
| INV-06 | Enumerate every API/resource and test cross-Organization read/write denial; test forged job tenant IDs. |
| INV-07 | After approved amendment, verify API keys stored only as hashes and HMAC secret ciphertext decrypts only through protected adapter; verify no plaintext in logs. Until then conflict remains open. |
| INV-08 | Exhaust retry budget; assert terminal DLQ is never selected by automatic scheduler; replay creates new Delivery. |

## 3. Critical failure and concurrency tests

- Two Relays attempt same Outbox batch concurrently; assert no simultaneous active lease and stale token cannot acknowledge newer claim.
- Kill Relay after claim and before publish; wait lease expiry and assert another Relay publishes.
- Kill Relay after publish before DB acknowledgement; assert duplicate job is safe.
- Duplicate EventAccepted and DeliveryDispatch jobs; assert idempotent state transitions.
- Kill Worker before request, during request, after remote acceptance and before DB result; verify unknown outcome and possible duplicate semantics.
- Two Workers race to claim one Delivery; only one current lease is active.
- Retry transaction commits but queue publish is missing; reconciliation republishes due work.
- Database and queue outage/restart; no accepted work silently disappears.
- Poison message is quarantined and alerts operator.
- Concurrent Replay requests with same idempotency key create one replay operation.

## 4. Security tests

- HMAC valid/invalid signature, modified raw body, stale timestamp, unknown key version and rotation overlap.
- API key one-time display, hash-only storage, revoke and expired-key rejection.
- Cross-tenant object IDs across Events, Destinations, attempts, replay and dashboard.
- SSRF for IPv4/IPv6 loopback/private/link-local/metadata, alternate IP formats, DNS rebinding, redirects and proxy bypass.
- TLS certificate mismatch must fail.
- Header injection and forbidden hop-by-hop headers.
- Oversized body/header, malformed JSON, parser depth and rate-limit abuse.
- Secret/payload canary values must not appear in logs, traces, error reports or CI artifacts.
- Role escalation and Viewer write denial.

## 5. Database and migration tests

Use actual PostgreSQL for transaction semantics. Verify:
- unique/FK/check constraints;
- composite tenant ownership;
- rollback of Event + Outbox;
- isolation and concurrent claim behavior;
- migration from empty and previous schema;
- backward-compatible expand/contract;
- index/query plans on representative data;
- append-only permission model;
- backup restore and post-restore queue reconciliation.

Mocks do not prove MVCC, row locks, SKIP LOCKED or database crash recovery.

## 6. Performance tests

Workload profile must be agreed first. Vary payload size, tenant count, routing fan-out, destination latency, error rate, retry ratio and hot-tenant share. Measure ingress commit latency, Outbox lag, queue wait, Worker throughput, destination response rate, DB CPU/IO, pool waits, lock time and DLQ rate. Record hardware/provider, versions, dataset, duration and warmup. No benchmark result exists today.

## 7. Architecture fitness functions

Automate checks for:
- Domain packages cannot import NestJS, TypeORM, BullMQ, KMS SDK or HTTP clients.
- No cyclic module dependencies.
- Cross-module access uses public contracts.
- Every tenant-owned query path has organization scope.
- Migrations are explicit; schema synchronization disabled.
- API contract diff is reviewed.
- Mermaid files parse/render in CI where tooling supports.
- Secret scanning and dependency/container checks pass.
- Every source requirement has a traceability entry.

## 8. CI proposal

1. Install from committed lockfile.
2. Lint and format check.
3. Type check.
4. Unit/domain tests.
5. Integration tests with real PostgreSQL and selected queue backend.
6. Migration validation.
7. API/OpenAPI validation and breaking-change diff.
8. Secret/dependency/static/container scans.
9. Build immutable images.
10. Staging smoke/E2E on release candidate.

## 9. Related documents

- [Requirements traceability](16-requirements-traceability.md)
- [Threat model](12-threat-model.md)
- [Deployment](15-deployment-and-infrastructure.md)
