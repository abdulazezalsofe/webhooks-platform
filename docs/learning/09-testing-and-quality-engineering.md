# 09 — Testing and Quality Engineering

**الأهمية:** Critical. **المستوى:** Beginner → Advanced. **الجهد:** 14–20 ساعة.

## 1. Testing Pyramid and Evidence

| Test level | ما يتحقق منه؟ | مثال المنصة |
|---|---|---|
| Unit | pure domain logic | retry schedule, state transitions |
| Component | مكون مع fake collaborators | Delivery use case |
| Module integration | public module contracts | Routing + Delivery boundary |
| DB integration | transactions/constraints/locks | Event + Outbox atomicity |
| Queue integration | real backend semantics | delayed job, duplicate, stalled |
| API / E2E | user/provider flows | ingestion to Delivery status |
| Contract | agreed request/signature schema | source provider HMAC/outgoing signature |
| Security | adversarial behavior | tenant/SSRF/key/role |
| Performance | latency/throughput under workload | ingestion and fan-out |
| Recovery | restart/restore/failure | queue reconciliation and DB restore |

Mocking PostgreSQL لا يثبت MVCC أو locks أو SKIP LOCKED. Mocking HTTP destination لا يثبت lost response ambiguity. استخدم mocks حيث تعزل behavior، واستخدم real dependencies حيث تعتمد correctness على internals.

## 2. Test the Invariants

| Invariant | اختبار الإثبات |
|---|---|
| INV-01 | Force DB failure pre-commit؛ لا 2xx ولا partial Event/Outbox. أوقف Relay post-commit؛ Outbox يبقى |
| INV-02 | duplicate Queue publish/Worker execution؛ لا exactly-once claim وتظل logical state صحيحة |
| INV-03 | Event إلى Destinations اثنين؛ واحد يفشل والآخر ينجح؛ statuses مستقلة |
| INV-04 | Attempt update/delete عبر API/DB role ممنوع؛ أضف Attempt جديد |
| INV-05 | Replay ينشئ ID/lineage جديداً؛ old Deliveries/Attempts دون تغيير |
| INV-06 | cross-tenant read/write denied لكل resource؛ forged job tenant IDs مرفوضة |
| INV-07 | بعد اعتماد amendment: API keys hash-only وHMAC ciphertext قابل لاستخدام protected adapter؛ لا plaintext logs |
| INV-08 | retry exhausted؛ DLQ terminal ولا scheduler يختاره؛ Replay ينشئ Delivery جديدة |

## 3. Concurrency and Failure Tests

- Two Relays claim same Outbox batch; prove no simultaneous current lease.
- Kill Relay after claim before publish; verify lease expiry/reclaim.
- Kill Relay after publish before ack; duplicate job safe.
- Duplicate EventAccepted and DeliveryDispatch jobs; idempotent transitions.
- Kill Worker before request, during request, after remote acceptance and before DB result; outcome unknown and duplicate semantics.
- Two Workers race to claim one Delivery; only one valid claim.
- Retry DB transaction commit but queue notification missing; reconciliation republishes due work.
- DB/Queue outage/restart; accepted work not silently lost.
- Poison message quarantined and alerts.
- Concurrent Replay with same idempotency key creates one Replay request.

Fault injection should be at specific boundaries, not random process kill only. Place hooks before/after commit, claim, publish, request, attempt result and retry scheduling.

## 4. Security Testing

- HMAC valid/invalid, modified raw body, stale timestamp, unknown key version, rotation overlap.
- API key one-time display, hash-only storage, revoke, expiry.
- Cross-tenant object IDs across Event/Delivery/Attempt/Replay/Dashboard.
- SSRF IPv4/IPv6 loopback/private/link-local/metadata, alternate IP formats, DNS rebinding, redirects, proxy bypass.
- TLS certificate mismatch fails.
- Header injection and forbidden hop-by-hop headers.
- Oversized body/header, malformed JSON, parser depth, rate abuse.
- Secret/payload canary absent from logs/traces/errors/CI artifacts.
- Role escalation and Viewer write denial.

Security testing requires authorized, local/test environments. Do not probe random external hosts.

## 5. Database and Migration Testing

Use actual PostgreSQL for:
- unique/FK/check constraints;
- composite tenant ownership;
- rollback of Event + Outbox;
- isolation/concurrent claims;
- migration from empty and previous schema;
- backward-compatible expand/contract;
- index/query plans;
- append-only permission model;
- backup restore + queue reconciliation.

Mocks do not prove database concurrency semantics.

## 6. Performance Testing

Do not begin with invented target RPS. First approve workload profile:
- average/burst ingress;
- payload size distribution;
- routing fan-out;
- destination latency/error distribution;
- retry ratio/outage duration;
- tenant count/hot-tenant share;
- retention horizon.

Measure ingress commit latency, Outbox lag, queue wait, Worker throughput, destination response rate, DB CPU/IO, pool waits, lock time, DLQ rate. Record hardware/provider, versions, dataset, duration, warmup and workload seed.

Distinguish:
- Load test: expected workload.
- Stress test: beyond expected capacity to find saturation/failure.
- Soak test: long duration for leaks/bloat/backlog drift.
- Spike test: sudden burst/recovery.
- Concurrency test: racing updates/claims.
- Fault injection: deliberately fail a dependency/process.

## 7. Property-Based Testing

Useful for retry schedule invariants, state transitions and routing combinations:
- delay >= 0 and <= cap.
- terminal DLQ never returns to automatic eligible state.
- every Delivery references exactly one Destination.
- replay never mutates original history.
- routing set contains unique Destinations after dedup rule.
Property-based testing explores many generated cases; it complements examples, not a replacement for DB integration.

## 8. Architecture Fitness Functions

Automate:
- Domain cannot import NestJS, TypeORM, BullMQ, KMS SDK or HTTP clients.
- No cyclic module imports.
- Cross-module access through public contracts.
- Tenant queries scoped.
- Schema synchronization disabled.
- API contract breaking change reviewed.
- Mermaid sources parse in CI.
- Markdown relative links resolve.
- secret/dependency/container scans pass.
- every FR/INV has traceability mapping.

## 9. CI Quality Gates

Proposed pipeline:
1. Install committed lockfile.
2. Lint/format.
3. Type-check.
4. Unit/domain tests.
5. PostgreSQL/queue integration.
6. Migration validation.
7. OpenAPI validation and contract diff.
8. Secret/dependency/static/container scans.
9. Build immutable images.
10. Staging smoke/e2e.

## 10. Labs

1. Build invariant-driven unit tests for Delivery state machine.
2. Test Event + Outbox rollback in real PostgreSQL.
3. Run two Relay processes against same dataset.
4. Simulate publish-then-ack-loss.
5. Build fake destination that returns 429, 500, timeout and accepts-then-drops-response.
6. Run cross-tenant test matrix.
7. Create a k6 load test with threshold tied to an explicitly labelled proposed target.
8. Restore DB backup and reconcile queue.
9. Add CI architecture fitness function.

### معيار الإتقان

تشرح ما الذي يثبته كل نوع اختبار، ولماذا mock ليس دليلاً على concurrency، وتربط كل INV باختبار مستقل قابل للتكرار.

## 11. مصادر

- [Grafana k6 — Thresholds](https://grafana.com/docs/k6/latest/using-k6/thresholds/)
- [PostgreSQL explicit locking](https://www.postgresql.org/docs/current/explicit-locking.html)
- [OWASP Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)
- [NestJS testing](https://docs.nestjs.com/fundamentals/testing)
- [OpenAPI Specification](https://spec.openapis.org/oas/latest.html)
