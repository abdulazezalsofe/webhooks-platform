# 08 — Infrastructure, DevOps and Observability

**الأهمية:** High. **المستوى:** Beginner → Advanced. **الجهد:** 16–22 ساعة.

## 1. Linux and process fundamentals

افهم:
- Process ID, parent process, signals.
- File descriptors and sockets.
- Environment variables.
- User/group permissions.
- stdout/stderr and log rotation.
- memory/CPU limits and OOM kill.
- TCP listening sockets and ports.
- DNS resolution and routing.
- file permissions for secrets/config.
- SIGTERM vs SIGKILL.

API/Relay/Worker processes يجب أن تدير lifecycle بصورة صحيحة. عند SIGTERM يوقف Worker استقبال jobs ثم ينهي/يسجل العمل الجاري، ويغلق pool بعد ذلك. SIGKILL لا يعطي فرصة cleanup؛ leases/recovery تحمي.

## 2. Containers and Docker

**Container** process isolation using OS primitives/namespaces/cgroups، وليس VM كاملة. Image immutable layers + metadata + command. Persistent database data يجب أن تبقى في volume/managed database، لا داخل container ephemeral filesystem.

تعلم:
- Dockerfile and multi-stage build.
- image tags/digests and reproducibility.
- non-root users.
- ports and environment.
- volumes.
- networks and service discovery.
- healthcheck vs readiness.
- secret injection and image scanning.
- Docker Compose service graph.

Compose مناسب للتطوير/CI: API + PostgreSQL + Queue dependency + test destination mock. لا تفترض أن Compose هو production orchestration.

المصدر: [Docker Compose docs](https://docs.docker.com/compose/).

## 3. Environments and Deployment

| Environment | الغرض | البيانات/الأمن |
|---|---|---|
| Local | development/integration | synthetic payloads/secrets |
| CI | repeatable tests/build | ephemeral DB/queue, least privilege |
| Staging | production-like smoke/failure | synthetic tenants/destinations |
| Production | pilot/customers | TLS, KMS, network boundaries, backups, retention |

Deployment design الحالي يقترح one backend image with different process commands:
- API replicas behind TLS edge.
- Relay process/replicas.
- Worker replicas with independent concurrency.
- PostgreSQL private.
- Queue adapter/backend.
- KMS/secret manager.
- controlled outbound egress.

هذه Proposed topology وليست deployed topology.

## 4. CI/CD and migrations

CI pipeline:
1. frozen package install.
2. format/lint.
3. type check.
4. unit/domain tests.
5. DB and queue integration.
6. migration validation.
7. OpenAPI contract diff.
8. secret/dependency/container scans.
9. build immutable image.
10. staging smoke/e2e.
11. manual production approval.
12. deploy same image digest.

Migrations run once as a controlled release step, not on every API/Worker startup. Use expand → deploy compatible code → backfill → contract. Rollback app version may not rollback destructive schema/data changes.

GitHub Actions permissions must be minimal; production environments should require protection/approval. [Workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax).

## 5. SLI, SLO, SLA, Error Budget

- **SLI:** observed indicator, e.g. fraction of durable accepted ingestion requests successful.
- **SLO:** target for SLI over window.
- **SLA:** external contractual commitment with consequences.
- **Error Budget:** allowed unreliability over SLO period.

Do not define SLA from a personal guess. PRD currently has no approved SLO numbers.

Potential SLIs:
- ingestion commit success ratio;
- ingestion p95/p99;
- oldest unpublished Outbox age;
- due Delivery backlog age;
- destination response success ratio;
- retry/DLQ ratio;
- restore readiness.

## 6. RPO, RTO, Backup and DR

- RPO: maximum data loss window.
- RTO: maximum time to restore service.
- Backup frequency and PITR window must meet approved RPO.
- Restore process must meet approved RTO.
- Run a restore drill into isolated environment.
- Reconcile queue work from DB after restore.
- Separate backup identity/access from application runtime.
- Encrypt backups and test integrity.

No RPO/RTO or actual restore proof currently exists. Do not call a platform production-ready because cloud provider says it has backups.

## 7. Observability

Observability asks whether internal state can be inferred from outputs.

### Logs

Discrete event records; use structured JSON. Include timestamp, level, process, request_id, trace_id, event_id, delivery_id, attempt_id, outcome, sanitized error class. Redact raw payload/credentials.

### Metrics

Aggregated numeric time series; examples:
- webhook_ingestion_requests_total
- ingestion_commit_duration
- outbox_pending_messages
- outbox_oldest_unpublished_age
- queue_wait_duration
- delivery_attempts_total
- delivery_due_backlog
- delivery_dlq_total
- destination_response_duration
- db_pool_wait_duration
- kms_operation_failures_total

Avoid high-cardinality labels like event_id/raw URL.

### Distributed Tracing

Trace = causal path through execution units, spans represent operations. Propagate trace context across API → Outbox → Queue → Worker → Destination attempt. External trace baggage should not carry secrets.

OpenTelemetry provides traces, metrics, logs, context propagation and other signal models. It is instrumentation/export API, not necessarily backend storage/UI. Choose collector/backend separately. See [Signals](https://opentelemetry.io/docs/concepts/signals/), [Traces](https://opentelemetry.io/docs/concepts/signals/traces/), [Metrics](https://opentelemetry.io/docs/concepts/signals/metrics/), [Logs](https://opentelemetry.io/docs/concepts/signals/logs/).

## 8. Dashboards and Alerts

Dashboards:
1. Ingestion: requests/accepted commits/rejections/latency.
2. Outbox: pending count/oldest age/publish failures/quarantine.
3. Queue/Worker: wait time/active/stalled/restarts/concurrency.
4. Delivery: success/failure/retry/latency/destination throttling.
5. DLQ/Replay: growth/age/replay results.
6. Platform: DB pools/CPU/memory/KMS/errors/outbound.

Alert candidates should reference budgets, not arbitrary thresholds. Trigger examples: sustained DB commit failures, Outbox age above approved budget, queue due backlog, DLQ spike, worker crash loop, KMS failures, DB pool saturation, backup/restore verification failure.

## 9. Incident and Operational Practices

- Runbooks for Outbox backlog, queue outage, worker crash, destination outage, DLQ replay, key rotation, SSRF attempt, tenant data incident, restore.
- Incident timeline with request/event/delivery IDs.
- Postmortem: impact, timeline, contributing causes, detection gaps, corrective actions.
- Avoid blame; improve system detection/recovery.
- Retain telemetry by approved privacy policy.

## 10. Labs

1. Run API/Relay/Worker via separate Compose commands.
2. Send SIGTERM during Worker job; prove graceful stop.
3. Inspect docker network/volume.
4. Build CI with DB migration test.
5. Create structured logs with IDs and redaction canary.
6. Add OTel spans from ingestion to fake Destination.
7. Define SLI for durable acceptance and calculate error budget in sample data.
8. Restore a backup and reconcile an intentionally missing queue job.

### معيار الإتقان

تشرح process/container difference، readiness vs liveness، why migrations are separate release steps، الفرق بين SLI/SLO/SLA وRPO/RTO، وكيف تتبع Event من ingestion حتى Delivery.

## 11. مراجع

- [Docker Compose](https://docs.docker.com/compose/)
- [GitHub Actions workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax)
- [OpenTelemetry signals](https://opentelemetry.io/docs/concepts/signals/)
- [Google SRE Book — Table of Contents](https://sre.google/sre-book/table-of-contents/) — free online; sections include SLOs, Monitoring Distributed Systems, Release Engineering, Incident Response, Postmortem culture and capacity planning.
- [Grafana k6 thresholds](https://grafana.com/docs/k6/latest/using-k6/thresholds/)
