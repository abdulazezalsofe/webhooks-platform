# Phase 1 engineering decisions

## Authority and scope

The project owner delegated engineering decisions consistent with prior approvals and identified themselves as Product Owner and Security Owner. The recommendations below apply that delegation to design only. External compatibility, legal obligations and operational evidence remain separate.

## WP-006 — Retry policy

Use five total attempt starts including the first, with maximum delivery age 24 hours. Connect timeout 3 seconds, total attempt timeout 10 seconds. A timeout after sending has unknown outcome. Persist attempt start before network use; count a start conservatively after a crash.

Retry connection resets, temporary DNS failures, timeouts, HTTP 408, 429 and 5xx. Treat invalid URL, denied address, certificate failure, NXDOMAIN, redirects and other 4xx as terminal. 2xx succeeds. Use full jitter from zero to min(15 minutes, 5 seconds × 2^(attempt number minus 1)). Respect valid Retry-After for 429 and 503 as a minimum within remaining age. If the delay exceeds the budget, enter DLQ. Persist state and next dispatch intent atomically. Terminal failures enter FailedFinal; exhausted retry budget enters DLQ. No automatic exit from DLQ.

Bounded retry limits destination load. Unknown outcomes can duplicate external effects. Test clock boundaries, crash after send and durable scheduling in later implementation.

## WP-007 — Batch replay

Require replay permission for each tenant-owned Delivery. Single replay may include succeeded records; batch selects failed or DLQ records in a time window. Freeze IDs in stable order at request acceptance. Maximum 100 items and 5 requests per minute per organization are project defaults. Reject over-limit requests before creating work.

Store actor, request key, fingerprint and per-item outcome. Repeated key and same selection returns the stored operation; changed selection returns 409. Create each new Delivery, lineage, audit and dispatch intent atomically with unique request/item identity. Reject missing payload and disabled destination per item. Preserve other outcomes and original history. Cancellation stops unstarted items and records the result.

## WP-008 — Outbound security

Require HTTPS, port 443, no userinfo or redirects. Reject loopback, private, link-local, multicast, unspecified, reserved and metadata addresses for IPv4 and IPv6, including mapped forms. Validate all DNS answers. Pin a validated address to the actual connection while preserving original hostname for TLS verification and SNI. Revalidate on every connection. Deny if resolution or validation fails. Disable proxy bypass paths and enforce independent egress rules.

Bound connect and total time using WP-006, and cap response capture at 16 KiB. Test rebinding, redirects, TLS mismatch and prohibited address families. Network egress configuration requires deployment evidence.

## WP-009 — Configuration versions

Freeze destination URL, headers, timeout, retry policy and secret version reference at Delivery creation. Automatic retries use that snapshot. Revocation and destination disable override snapshots and prevent sending. Never substitute a new secret silently.

New replay uses the current approved configuration after preview and authorization. Record the selected version on the new Delivery. Keep referenced non-secret versions; never retain usable revoked secrets just for reproducibility. Audit configuration selection.

## WP-011 — Outbox recovery

Commit Event and dispatch intent together before 2xx. Claim due rows with a bounded lease and unique token under database locking. Publish outside the transaction. Mark published only if token still matches; stale workers cannot acknowledge a newer lease. Reclaim expired leases. Lost acknowledgement may duplicate publication.

Persist due work and guarded transitions in PostgreSQL. Reconcile unpublished and due uncompleted work with bounded scans and fresh dispatch generation when transport signals are lost. Monitor oldest age, quarantine poison records and alert. After database restore isolate traffic, reapply deletion ledger and reconcile queue from durable state. Queue loss cannot erase committed intent. Test crash points and stale tokens.

## WP-012 — Logical data design

Use tenant-scoped relationships for Organization, Project, Source, Event, Destination, configuration version, Delivery, Attempt, Replay request/item, Outbox and Audit. Enforce composite ownership references. Original Delivery is unique per Event and Destination within tenant; replay uses request/item uniqueness and parent lineage. Attempt start/result facts are append-only. Reference configuration versions without plaintext secrets.

Event plus Outbox, Delivery plus dispatch, retry state plus next intent, and replay item plus new Delivery and audit each commit atomically. Retain tombstones and ownership references under WP-005. Require guarded updates and unique attempt numbering. Physical schema and migration work remain in Phase 2.

## WP-010 — Queue evidence

The BullMQ PostgreSQL backend and Nest queue integration have documentation, but the exact combination is unproven. The bootstrap lockfile pins Node 24, Nest 12.7.3 and TypeScript 6.0.3 only for the scaffold. Queue, adapter, driver and PostgreSQL versions remain to be pinned for the separate experiment.

Use the acceptance rows in [the spike plan](../../architecture/23-queue-compatibility-spike-plan.md). Verify factory propagation, migrations, delayed jobs, stalls, duplicate signals, pool limits, restart and reconciliation. Compare Redis under the same workload if PostgreSQL fails. Record exact versions, lockfile, commands and results. No compatibility pass is claimed. The experiment needs separate authorization and infrastructure.

Registry metadata checked with npm view identifies candidate bullmq 6.9.0, @nestjs/bullmq 12.0.2, pg 8.23.1 and ioredis 6.2.0. Nest adapter declares Nest 12 and BullMQ 6 peer ranges. This does not prove backend factory propagation in the selected binaries. Pin exact PostgreSQL patch and transitive dependencies in the experiment lockfile. Review optional peer requirements before installation.

The [Nest queue guide](https://docs.nestjs.com/techniques/queues) documents backendFactory propagation and [BullMQ PostgreSQL guide](https://docs.bullmq.io/guide/postgresql) documents the backend. Test results remain unverified. Commands used for metadata were npm view bullmq version and npm view for @nestjs/bullmq, pg, ioredis and bullmq@6.9.0 version peerDependencies engines.

## WP-013 to WP-015 — Gate

Review each ADR against its owner and evidence. Preserve unapproved decisions. Trace every requirement and invariant to design, task and verification. Queue compatibility and operational choices remain open. Phase 1 gate remains closed until required evidence and signoffs are recorded.

## Remaining decision requests

## Follow-up under Phase 2 authorization

The project owner authorized decisions and Phase 2 work in the conversation. Adopt the following design choices within the existing tenant and credential policies.

- API: version routes under /v1. Use server-side revocable sessions with random tokens stored as verifiers. Browser cookies use Secure, HttpOnly and SameSite, with CSRF protection on mutations. Machine keys use scoped bearer authentication. Resolve tenant from the principal. Return stable error codes and request IDs without internal details. Use bounded cursor pagination ordered by created_at and ID. Maintain a reviewed OpenAPI contract.
- Deployment design: start with one region and separate API, Relay and Worker processes from one versioned codebase. Use isolated environments, private database access, managed key protection and restricted egress. Require encrypted backups and a verified restore procedure. Provider, region, cost, recovery targets and alert thresholds require operational selection before deployment.
- Queue: retain BullMQ PostgreSQL as the first candidate with the application Outbox as the durable source. Redis remains the fallback after compatibility and resource evaluation. No compatibility pass has been established.

Docker was installed but its daemon was unavailable. An isolated attempt to install embedded PostgreSQL 18.7 and the pinned BullMQ and Nest adapter candidates stalled while fetching the Windows binary. The install was interrupted and the disposable directory removed. No executable compatibility tests ran. The experiment remains open.

ADR-0010 proposes versioned JSON APIs, stable error codes and request IDs, tenant scoped cursor pagination using created_at and ID, and bounded input. Review session mechanism, cursor limits and OpenAPI contract acceptance with Product and Security owners. Use the approved role matrix and duplicate contract.

ADR-0011 proposes a single region with isolated environments, restricted egress, managed key protection and tested backups. Operations and Product owners must select hosting and region, approve recovery objectives and alert thresholds, and define restore drill ownership. Provider costs and legal data location requirements remain unknown.

## Updated evidence and decisions

The [isolated queue experiment](queue-compatibility-results.md) passed the recorded functional checks, schema upgrade and local engineering budget. ADR-0003 selects PostgreSQL for initial development under delegated authority. Production capacity and sustained recovery remain unverified. SQL-first with pg is selected in ADR-0002. The [semantic review](phase-1-semantic-review.md) records requirement coverage and verification scenarios.

ADR-0011 remains Proposed. Its suggested internal recovery targets and alert thresholds are engineering recommendations. Operations and Product must approve operational commitments and deployment ownership. No independent Operations approval was provided.
