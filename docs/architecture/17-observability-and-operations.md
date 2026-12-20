# Observability and Operations

Status: Proposed operational design. No telemetry stack or live metrics exist.

## 1. Objectives

Operators must answer:
- Are requests being accepted durably?
- Is Outbox Relay publishing committed work?
- Are queue jobs being consumed?
- Are deliveries succeeding, retrying or reaching DLQ?
- Which destination/tenant is failing or being throttled?
- Can one Event be traced without exposing its payload or secrets?

## 2. Correlation model

Propagate:
- request_id for one HTTP request;
- event_id for accepted Event;
- outbox_message_id for durable dispatch;
- delivery_id for one Event/Destination lifecycle;
- attempt_id and attempt_no for one network attempt;
- replay_request_id for manual/batch replay;
- trace_id/span_id for distributed trace context.

Organization ID may be a metric/log dimension only when privacy and cardinality policy allows; never use high-cardinality tenant identifiers as unbounded metric labels.

## 3. Structured logging

Use JSON logs with timestamp, level, service/process, environment, request_id, trace_id, event_id, delivery_id, attempt_id, outcome and sanitized error class. Allowlist fields. Never log raw body, API key, Authorization/Cookie, HMAC secret, DB URL, full custom sensitive headers or unbounded response body. Redact before logs leave process.

## 4. Metrics

| Metric | Type | Purpose |
|---|---|---|
| webhook_ingestion_requests_total | Counter | Ingress volume by outcome |
| webhook_ingestion_commit_duration | Histogram | Durable acceptance latency |
| outbox_pending_messages | Gauge | Pending dispatch backlog |
| outbox_oldest_unpublished_age | Gauge | Stuck/lagging Relay |
| outbox_publish_failures_total | Counter | Queue publish reliability |
| queue_wait_duration | Histogram | Queue scheduling delay |
| worker_jobs_total | Counter | Job outcome and process rate |
| delivery_attempts_total | Counter | Attempts by sanitized class/status |
| delivery_duration | Histogram | End-to-end attempt time |
| delivery_due_backlog | Gauge | Due Deliveries awaiting execution |
| delivery_retry_scheduled_total | Counter | Retry activity |
| delivery_dlq_total | Counter | Terminal DLQ growth |
| destination_response_duration | Histogram | Destination latency |
| destination_http_responses_total | Counter | HTTP outcome classes |
| db_pool_wait_duration | Histogram | Pool saturation |
| db_transaction_duration | Histogram | Transaction pressure |
| signature_verification_failures_total | Counter | Abuse/provider config signal |
| kms_operation_failures_total | Counter | Key service health |

Metric labels must be bounded (status class, process, failure class); do not label by Event ID or raw URL.

## 5. Tracing

Use OpenTelemetry spans for:
- HTTP ingress;
- Source lookup and signature verification;
- Event/Outbox DB transaction;
- Relay claim and queue publish;
- Worker consume;
- Routing evaluation and fan-out transaction;
- Destination DNS validation and HTTP attempt;
- Attempt result and retry scheduling.

Propagate W3C trace context where trusted and safe. Do not blindly trust externally supplied trace baggage or allow it to carry sensitive data.

## 6. Dashboards

1. Ingestion: requests, accepted commits, rejected signatures, commit latency, DB errors.
2. Outbox: pending count, oldest age, publish failures, lease expiry, quarantine.
3. Queue/Worker: wait time, active jobs, stalled jobs, concurrency, process restarts.
4. Delivery: success/failure/retry rates, attempt latency, per-class errors, destination throttles.
5. DLQ/Replay: DLQ growth/age, replay volume, partial batch results.
6. Platform health: DB pools, CPU/memory, KMS errors, outbound network errors.

## 7. Alert candidates

Thresholds and windows are pending T-024 and pilot workload; do not hard-code guessed thresholds as SLOs.

| Alert | Trigger candidate | Operator action |
|---|---|---|
| Durable ingestion failure | Sustained DB commit errors or 5xx | Check DB, pools, migrations; ensure no 2xx without commit |
| Outbox lag | Oldest unpublished age exceeds approved budget | Inspect Relay, queue connectivity, poison records |
| Delivery backlog | Due Delivery age/count exceeds approved budget | Inspect Worker health, queue, DB and destination throttles |
| DLQ growth | Unexpected increase or high failure class | Inspect destinations and failure taxonomy |
| Worker crash loop | Repeated restarts / stalled jobs | Check deploy, memory, unhandled errors |
| KMS failures | Decrypt/MAC errors | Fail closed; investigate provider/key version |
| Signature anomaly | Sudden invalid-signature spike | Check provider config, key rotation, abuse |
| DB pool saturation | Pool wait and timeout exceed budget | Reduce concurrency, inspect slow queries/connection count |
| Restore/backup failure | Backup or restore verification fails | Escalate; production readiness blocked |

## 8. Operator runbooks required

- Outbox backlog and poison record.
- Queue unavailable / lost job reconciliation.
- Worker crash and lease recovery.
- Destination outage and retry storm.
- DLQ inspection and controlled replay.
- API key/HMAC secret rotation and revocation.
- Suspected SSRF attempt.
- Tenant data exposure/security incident.
- Database failover and restore.
- Payload deletion/retention request.

## 9. Trace one Event

Given event_id, query Event and Outbox, then follow outbox_message_id to publish telemetry, queue/worker trace, Delivery rows per Destination, Attempt evidence and any ReplayRequest lineage. Use DB as canonical state; telemetry can be sampled or delayed and is not product truth.

## 10. References

- [OpenTelemetry documentation](https://opentelemetry.io/docs/)
- [OpenTelemetry semantic conventions](https://opentelemetry.io/docs/specs/semconv/)
- [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)
