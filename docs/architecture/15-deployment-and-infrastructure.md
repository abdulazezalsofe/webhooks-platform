# Deployment and Infrastructure Architecture

Status: Proposed deployment topology. No Docker, CI or hosting configuration exists in repository.

## 1. Deployment goals

Deploy one versioned backend codebase as API, Relay and Worker processes, plus a Dashboard client if confirmed in MVP. Keep initial topology small and single-region. PostgreSQL remains durable source of truth. Queue backend, KMS, hosting provider and region remain unapproved.

## 2. Proposed topology

~~~mermaid
flowchart TB
  User["Browser / Provider"]
  Edge["DNS + TLS / Reverse Proxy"]
  API["API replicas"]
  Relay["Outbox Relay"]
  Worker["Delivery Workers"]
  DB[("Managed PostgreSQL")]
  Queue["Queue backend"]
  KMS["KMS / Secret Manager"]
  Dest["Customer Destinations"]
  User --> Edge
  Edge --> API
  API --> DB
  Relay --> DB
  Relay --> Queue
  Queue --> Worker
  Worker --> DB
  Worker --> KMS
  Worker --> Dest
~~~

All boxes are proposed; this is not a deployed environment.

## 3. Environments

| Environment | Purpose | Data and safeguards |
|---|---|---|
| Local | Development and integration tests | Synthetic payloads/secrets; Compose; isolated DB |
| CI | Repeatable lint/test/build/migration checks | Ephemeral DB/queue; least-privilege tokens |
| Staging | Production-like smoke and failure tests | Synthetic tenants and destinations; no production payload |
| Production | Pilot/customer use | TLS, secret manager/KMS, restricted DB, backups, alerting and approved retention |

## 4. Network boundaries

- Public edge accepts only intended HTTPS management and ingestion routes.
- PostgreSQL and queue ports are private, not public internet services.
- Worker outbound egress is restricted and SSRF-aware; deny metadata/private networks.
- KMS calls use private/approved provider endpoints and workload identity where supported.
- Admin access to DB and deployment plane uses least privilege, MFA and audit.
- Staging and production credentials are separate.

## 5. Process deployment

One immutable image can be run with different process commands for API, Relay and Worker. This minimizes build drift and allows independent replica counts. API and Worker may have separate CPU/memory limits and graceful shutdown periods. Dashboard static assets can be served through edge/CDN or same hosting provider after frontend scope is approved.

## 6. Single-instance and multi-instance implications

A single API/Relay/Worker instance is simpler but creates process-level availability bottlenecks. Multiple API replicas require stateless session strategy or shared session store and connection pool budgeting. Multiple Relays require lease-based claim. Multiple Workers require conditional Delivery claim, idempotency and per-Destination concurrency controls. Multiple app instances do not make PostgreSQL highly available.

Single PostgreSQL instance remains a shared failure domain. Managed HA/failover, replicas and PITR are hosting decisions. Failover can interrupt in-flight transactions; clients must handle ambiguous commit and retry safely.

## 7. Configuration and secrets

Validate environment configuration at startup and fail fast for missing required values. Keep secrets outside repository and image. Use distinct credentials per environment and workload identity if available. Never log configuration values wholesale. HMAC ciphertext and wrapped DEKs are in database; KEK belongs in KMS/secret manager.

## 8. Migrations and release

1. Build immutable image and record commit/image digest.
2. Run CI and integration suite.
3. Deploy to Staging.
4. Apply backward-compatible migrations once as release job.
5. Start API, Relay and Worker.
6. Verify health/readiness and DB/queue/KMS connectivity.
7. Run controlled synthetic Source → Event → Destination delivery.
8. Verify Outbox lag, queue depth, attempts and logs.
9. Promote the same image digest after approval.
10. Observe telemetry and keep rollback plan available.

Do not run migrations independently on every API/Worker startup. Queue schema migration is also a controlled step if required by selected backend. Rollback app image only when schema remains backward-compatible; otherwise use forward corrective migration.

## 9. Health and shutdown

- Liveness checks process event loop, not every dependency.
- Readiness reflects ability to serve the relevant operation; DB outage must prevent successful ingestion acceptance.
- Relay readiness includes DB and queue transport health.
- Worker readiness includes DB and outbound subsystem state; individual destination outage should not mark entire Worker globally unhealthy.
- On SIGTERM stop new work, finish/record current attempt within grace, release or allow lease expiry and close pools.

## 10. Backup and recovery

Define RPO/RTO with owners. Require encrypted backups, PITR if available, independent backup access control, restore to isolated environment and periodic restore drill. Queue work is reconciled from DB state after restore; do not assume queue snapshot aligns exactly with DB backup point.

## 11. Cost and evolution

Start with managed PostgreSQL and smallest PaaS/VM topology that supports private DB networking, background processes, backups, KMS/secret management and outbound controls. Add Redis only if conditional queue backend fails or metrics show contention. Multi-region and Kubernetes are not MVP defaults.

## 12. Related documents

- [Container architecture](04-container-architecture.md)
- [Reliability](13-reliability-performance-and-scalability.md)
- [Operations](17-observability-and-operations.md)
- [Deployment diagram](diagrams/06-deployment-topology.mmd)
