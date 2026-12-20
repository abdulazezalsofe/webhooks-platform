# Data Architecture and Database Design

Status: Proposed logical model. PostgreSQL is a candidate; no physical schema or migrations exist in the repository.

## 1. Ownership principles

PostgreSQL is the proposed system of record for Events, Outbox work, Delivery lifecycle and Attempt evidence. Queue rows are transport state, not canonical product state. Persistent schema changes use reviewed migrations, not automatic schema synchronization.

Tenant-owned tables carry Organization ownership directly or through enforced parent relationships. Composite foreign keys should prevent child records referencing resources from another Organization.

## 2. Proposed logical entities

| Entity / candidate table | Purpose / attributes | Constraints and indexes to evaluate | Owner |
|---|---|---|---|
| User | id, normalized_email, password_hash, status | Unique normalized email | Identity |
| Organization | id, name, status | Unique public ID if exposed | Organizations |
| Membership | organization_id, user_id, role, status | Unique(org,user), FKs | Organizations |
| Project | id, organization_id, name, status | Composite unique(org,id) | Projects |
| Source | id, organization_id, project_id, public_id, status | Unique public_id; composite FK | Sources |
| SourceSecretVersion | id, source_id, key_version, ciphertext, nonce, wrapped_dek, timestamps | Unique(source,key_version) | Key service |
| APIKey | id, organization_id, prefix, key_hash, scopes, expiry/revocation | Unique prefix; never store raw key | Organizations |
| Destination | id, organization_id, project_id, config_version, status | Composite FK | Destinations |
| DestinationConfigVersion | destination_id, version, url, safe headers | Unique(destination,version); no secret values | Destinations |
| DestinationSecretVersion | destination_id, version, ciphertext metadata, key reference | Unique(destination,version) | Key service |
| RoutingRule | id, organization_id, project_id, match, destination_id, enabled, version | Composite FKs; rule lookup index | Routing |
| Event | id, organization_id, project_id, source_id, received_at, event_type, external_event_id?, raw_payload, parsed_payload?, payload_hash | Composite FK; tenant/time and approved dedupe indexes | Events |
| OutboxMessage | id, organization_id, aggregate ref, message_type, schema_version, payload refs, available_at, published_at, lease | Partial pending/due index | Outbox |
| Delivery | id, organization_id, event_id, destination_id, config_version, status, next_attempt_at, attempt_count, replay_of | Composite FKs; unique logical key after GAP-007 | Delivery |
| DeliveryAttemptEvidence | id, delivery_id, attempt_no, stage, started_at, completed_at, status_code, error_class, latency_ms | Unique(delivery,attempt_no,stage); append-only | Delivery |
| ReplayRequest / ReplayItem | id, organization_id, actor_id, reason, request_key, state, selected refs | Idempotency scope and batch index | Delivery / Audit |
| AuditRecord | id, organization_id, actor, action, resource, request_id, occurred_at, sanitized metadata | Tenant/time and resource indexes; append-only | Audit |
| Session (if selected) | id, user_id, token verifier, expires_at, revoked_at | Unique verifier; expiry cleanup | Identity |

These are logical candidates, not a commitment that each requires a separate table. Use relational tables for independent lifecycle/ownership; avoid tables for every enum or label.

## 3. Relationship model

~~~mermaid
erDiagram
  ORGANIZATION ||--o{ MEMBERSHIP : has
  USER ||--o{ MEMBERSHIP : joins
  ORGANIZATION ||--o{ PROJECT : owns
  PROJECT ||--o{ SOURCE : contains
  PROJECT ||--o{ DESTINATION : contains
  PROJECT ||--o{ ROUTING_RULE : configures
  SOURCE ||--o{ EVENT : receives
  EVENT ||--o{ OUTBOX_MESSAGE : dispatches
  EVENT ||--o{ DELIVERY : fans_out
  DESTINATION ||--o{ DELIVERY : receives
  DELIVERY ||--o{ DELIVERY_ATTEMPT : records
  DELIVERY ||--o{ DELIVERY : replay_parent
  ORGANIZATION ||--o{ API_KEY : owns
  ORGANIZATION ||--o{ AUDIT_RECORD : records
~~~

Logical ERD only; physical keys, indexes, version tables and replay audit require detailed design.

## 4. Tenant integrity

Use tenant-aware unique keys and FKs such as (organization_id, project_id) and (organization_id, destination_id). Derive Organization from authenticated membership/session or validated API key; scope every repository query; never trust client-supplied organization_id; revalidate job references in DB. Consider Row Level Security as defense in depth only after pool/session context is safely designed and tested. UUID unpredictability is not authorization.

## 5. Transaction boundaries

| Use case | Same transaction |
|---|---|
| Registration | User + Organization + Owner Membership |
| Ingestion | Event + Outbox EventAccepted |
| Routing fan-out | one Delivery per unique matched Destination + dispatch Outbox rows |
| Attempt outcome | Attempt evidence + guarded Delivery state/result |
| Retry | Attempt result + next_attempt_at + retry Outbox |
| DLQ exhaustion | final Attempt evidence + terminal DLQ transition |
| Replay | new Delivery(s) + replay audit + dispatch Outbox |
| Secret rotation | new secret version metadata + active version pointer; KMS call needs safe orchestration |

Never hold DB transaction open during outbound HTTP, KMS network calls or queue publishing.

## 6. Normalization and payload storage

Keep identity/configuration/delivery facts relational and separate from arbitrary payload. Preserve raw bytes where required for signature verification. Store parsed JSON only if query/UI needs it. Do not copy full payload into queue messages, Outbox or logs. Response-body capture must be bounded and redacted. Compression, encryption and partitioning should follow approved retention and measured volume.

## 7. MVCC, isolation and locking

PostgreSQL uses MVCC. Begin with READ COMMITTED plus explicit constraints and guarded updates for most work. Use:
- unique constraints for duplicate logical records;
- CHECK constraints for state/count invariants;
- FKs for ownership integrity;
- SELECT FOR UPDATE SKIP LOCKED for short Outbox claims;
- optimistic version or conditional update for Delivery claims;
- bounded transactions and retry for known deadlock/serialization errors.

Do not globally raise isolation to solve an invariant better handled by uniqueness or explicit locking. Test concurrent claims with independent DB connections.

## 8. Index strategy

Candidate indexes follow actual query shapes:
- memberships by (user_id, organization_id, status);
- projects by (organization_id, created_at, id);
- sources by unique public_id and (organization_id, project_id);
- events by (organization_id, received_at DESC, id DESC), Source and event type if needed;
- deliveries by (organization_id, status, next_attempt_at), event and destination;
- attempts by (delivery_id, attempt_no);
- outbox partial index on (available_at, created_at, id) for pending/non-quarantined rows;
- API key prefix lookup;
- audit by (organization_id, occurred_at DESC).

Run EXPLAIN (ANALYZE, BUFFERS) on representative queries. Account for write amplification and vacuum.

## 9. Migrations

Use explicit ordered migrations. Keep schema synchronization disabled in persistent environments. Apply migrations once as a controlled release step, not on every API/Worker startup. Prefer expand → deploy compatible code → backfill → contract. Old and new code must coexist during rolling deploy. Destructive rollback needs a data plan. No migrations currently exist.

## 10. Retention, deletion and backup

GAP-008 remains Critical. Product/Security/Privacy owners must define retention for raw payload, headers, Events, Outbox, Attempts, audit, logs and backups; deletion/anonymization; legal hold; backup expiry; and what Attempt metadata survives payload deletion. Append-only Attempts do not imply indefinite raw payload retention.

Backups need encryption, restricted access, approved RPO/RTO, restore drills and a method to rebuild/reconcile queue work from restored DB state. Provider PITR alone is not proof of restore readiness.

## 11. Related documents

- [Security and privacy](11-security-and-privacy-architecture.md)
- [Technology selection](14-technology-and-tooling-selection.md)
- [Testing](18-testing-and-architecture-validation.md)
- [ERD source](diagrams/17-proposed-erd.mmd)
- [Tenant isolation](diagrams/19-tenant-isolation.mmd)
