# Requirements Traceability

Status: Derived traceability matrix. FR and INV IDs are preserved from PRD. US-01–US-06 are audit aliases only. T references point to original Task Plan IDs.

## 1. Traceability rules

This matrix maps each requirement family to architecture, module, data, API/event, test and documentation. It does not imply implementation or approval. A dash means the detail is not yet specified or is not a distinct API/event. Detailed acceptance criteria remain in [Requirements and Architecture Drivers](01-requirements-and-architecture-drivers.md).

## 2. Functional requirement matrix

| Requirement IDs | Architecture decision / design | Module | Data | API / event | Verification | Docs |
|---|---|---|---|---|---|---|
| FR-ING-01 | Source endpoint per Project; tenant ownership pending | Sources, Projects | Source, Project | POST /v1/ingest/{source_public_id} | Unique ID, ownership, disabled Source | 03,05,10 |
| FR-ING-02 | Raw bytes preserved; bounded headers/payload | Ingestion, Events | Event payload/header metadata | Ingestion POST | Raw-byte and redaction tests | 06,09,11 |
| FR-ING-03 | Server receipt timestamp and Source identity | Events | Event.received_at/source_id | EventAccepted | Persisted UTC metadata | 09 |
| FR-ING-04 | Provider-specific HMAC adapter; secret storage pending GAP-001 | Sources, Key Protection | SourceSecretVersion | Ingestion verification | Valid/invalid signature, raw body, timing-safe compare | 06,11,12 |
| FR-ING-05 | Validate before durable acceptance | Ingestion | Rejection telemetry only | Ingestion POST | Malformed/oversized request tests | 06,10,11 |
| FR-ING-06 | Event + Outbox atomic transaction before 2xx | Ingestion, Events, Outbox | Event, OutboxMessage | EventAccepted | DB abort and Relay outage | 07,18 |
| FR-ROU-01 | Independent Delivery per unique matched Destination proposed | Routing, Delivery | RoutingRule, Delivery | RouteEvent job | Fan-out and duplicate rule tests | 05,06,08 |
| FR-ROU-02 | Rule enable/disable affects new evaluation; in-flight policy pending | Routing | RoutingRule.version | RuleChanged (internal) | Toggle/race tests | 05,06 |
| FR-ROU-03 | SSRF-safe URL resolution at connect time | Destinations, Security | DestinationConfigVersion | Management API | IPv4/IPv6, DNS rebinding, redirect tests | 11,12 |
| FR-DEL-01 | HTTP POST + versioned HMAC signing | Destinations, Delivery | DestinationSecretVersion | DeliverDelivery job | Signature contract tests | 06,08,11 |
| FR-DEL-02 | Bounded timeout per attempt | Delivery | Attempt evidence | HTTP request | Timeout/unknown outcome tests | 08,13 |
| FR-DEL-03 | Persist response status and latency | Delivery | DeliveryAttemptEvidence | Attempt result | Status/latency/network failure tests | 08,09 |
| FR-DEL-04 | Append-only attempt history | Delivery | DeliveryAttemptEvidence | Event details API | Immutable history and sequence tests | 08,09 |
| FR-RET-01 | Exponential backoff + jitter, durable schedule | Delivery, Outbox | next_attempt_at, OutboxMessage | RetryDue | Deterministic policy tests, restart | 07,08 |
| FR-RET-02 | Global MVP default; per-Project config later | Delivery | Policy/config | Management policy TBD | Approved default test | 01,08 |
| FR-RET-03 | Terminal DLQ after finite budget | Delivery | Delivery.status | Delivery state transition | Exhaustion and no-auto-retry test | 08 |
| FR-RET-04 | Tenant-scoped DLQ view | Delivery | Delivery + latest Attempt | GET /v1/dlq proposed | Authorization/pagination | 08,10 |
| FR-RPL-01 | Replay creates new Delivery | Delivery, Audit | Delivery.replay_of, AuditRecord | POST replay proposed | Old history unchanged | 08,10,18 |
| FR-RPL-02 | Batch replay in time window; bounds pending | Delivery, Audit | ReplayRequest/Item | Batch route TBD | Partial failure/idempotency/limits | 08,10,18 |
| FR-RPL-03 | Preserve old Deliveries/Attempts | Delivery | Delivery lineage | Replay request | Append-only/history test | 08,09 |
| FR-IAM-01 | Atomic User + Organization + Owner bootstrap | Identity, Organizations | User, Organization, Membership | Registration API proposed | Rollback and uniqueness | 06,09,10 |
| FR-IAM-02 | RBAC matrix pending GAP-003 | Organizations | Membership.role | Management API guards | Allow/deny matrix | 05,10,11 |
| FR-IAM-03 | Hash API Keys; encrypt HMAC secrets proposal | Organizations, Key Protection | APIKey, secret versions | API Key management proposed | Raw key absent; rotation/revoke | 09,11,12 |
| FR-DSH-01 | Explicit metric denominator/time window pending | Dashboard/Read API | Event, Delivery projections | GET /v1/statistics proposed | Seeded metric assertions | 09,10,17 |
| FR-DSH-02 | Tenant-scoped cursor pagination | Events, Delivery | Event, Delivery indexes | GET /v1/events proposed | Pagination and tenant isolation | 09,10,18 |
| FR-DSH-03 | Chronological per-Destination attempt history | Events, Delivery | Delivery, Attempt | GET /v1/events/{id} proposed | Ordering/tie-break/history | 08,09,10 |

## 3. NFR traceability

| NFR domain | Architecture response | Module/data | Verification | Docs |
|---|---|---|---|---|
| Reliability | Transactional Outbox + reconciliation | Event, Outbox, Delivery | DB/queue failure injection | 07,13,18 |
| Delivery Guarantee | At-least-once, no exactly-once claim | Delivery, Attempt | Duplicate/uncertain outcome tests | 08,18,20 |
| Idempotency | Stable IDs, unique constraints, conditional transitions | Event, Delivery, Outbox | Concurrent duplicate tests | 07,08,09,18 |
| Scalability | Separate API/Relay/Worker process scaling | Pools, queue | Load/capacity tests | 04,13,15 |
| Security | HMAC, encrypted secrets, SSRF and auth controls | Key versions, tenant data | Threat/security suite | 11,12,18 |
| Tenant Isolation | Tenant scope and composite FKs | organization_id ownership | Cross-tenant denial | 09,11,18 |
| Observability | Correlation IDs and OpenTelemetry | Event/Delivery/Attempt IDs | End-to-end trace | 17,18 |
| Recovery | Lease expiry, reconciliation, backup restore | Outbox/Delivery | Crash and restore drill | 07,13,15,18 |
| Rate Limiting | Ingress and destination limits; values pending | Source/Organization/Destination | Abuse/load test | 11,13,19 |

## 4. Invariant traceability

| Invariant | Design enforcement | Verification |
|---|---|---|
| INV-01 | Event + Outbox same DB transaction before 2xx | Fail DB before commit; verify no 2xx |
| INV-02 | Documentation/API contract says at-least-once only | Review docs and duplicate tests |
| INV-03 | One Delivery references one Destination; independent status | Fan-out partial success test |
| INV-04 | Append-only Attempt records and DB/API permissions | Attempt update/delete denied |
| INV-05 | Replay creates new Delivery; old records immutable | Replay lineage test |
| INV-06 | Tenant context, scoped queries, composite FKs | Cross-tenant negative tests |
| INV-07 | Conflict remains open; proposed split storage model | Security approval + cryptographic test |
| INV-08 | Terminal DLQ state not eligible for scheduler | Exhaustion and scheduler tests |

## 5. User story aliases

| Alias | Story intent | Design / module | Test |
|---|---|---|---|
| US-01 | Developer creates Source | Sources, Projects, Ingestion | Source ownership and URL uniqueness |
| US-02 | Developer creates Destination and Rule | Destinations, Routing | Safe URL and matching tests |
| US-03 | Admin views delivery success ratio | Dashboard / Delivery | Metric formula and permission test |
| US-04 | Developer replays failed delivery | Delivery / Audit | New Delivery and preserved history |
| US-05 | Viewer reads history without mutation | Organizations / Dashboard | Read allowed, write denied |
| US-06 | Owner invites members | Scope unresolved; invitation lifecycle proposed Deferred | No invitation behavior assumed until decision |

## 6. Task-plan traceability

The following original tasks support the design: T-019 glossary; T-020–T-024 acceptance/NFR; T-029–T-050 architecture/security; T-049 technology ADR; T-054 migrations; T-055 CI; T-057 testing; T-060 RBAC; T-069 atomic Event/Outbox; T-071 Relay; T-073 SSRF; T-075 fan-out; T-076 Worker; T-078 failure taxonomy; T-079 Attempts; T-080 retry; T-082 DLQ; T-084/085 Replay; T-094–103 tests; T-104–107 security hardening; T-108–120 observability/deploy/recovery.

## 7. Traceability gaps

No code, tests, schema or OpenAPI exist yet; those columns describe target verification, not implemented artifacts. The most significant unresolved mappings are GAP-001, GAP-003, GAP-004, GAP-006, GAP-007, GAP-008, GAP-009, GAP-010, GAP-011, GAP-012, GAP-014, GAP-015, GAP-016, GAP-017, GAP-018, GAP-019 and GAP-020. Keep this matrix current as requirements and approvals evolve.
