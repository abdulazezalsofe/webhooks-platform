# Requirements and Architecture Drivers

| Field | Value |
|---|---|
| Status | Derived analysis and proposed acceptance criteria |
| Source baseline | Project Requirements Document v1.0, Draft for Development, Dec 2026 |
| Related audit | docs/product/requirements-gaps.md |
| Approval | Product Owner approval pending; T-002 remains open |

## 1. Interpretation rules

This document derives architecture drivers from the source PRD and its repository audit. It does not amend requirements. Every added acceptance criterion is explicitly a proposed verification condition, not source-approved wording.

- **Source requirement:** directly present in the PRD or preserved product document.
- **Proposed acceptance criterion:** measurable behavior recommended to make a requirement testable.
- **Architecture recommendation:** a design response, not product approval.
- **Pending:** a stakeholder decision is required before implementation is finalized.

The PRD lists six user stories but does not assign IDs. US-01–US-06 are audit aliases used for traceability, not newly asserted source identifiers.

## 2. Functional requirements inventory and proposed verification

The descriptions below preserve the complete source identifier set. Proposed acceptance conditions make missing behavior visible; exact numerical limits and policies remain pending where noted.

### 2.1 Ingestion

| ID | Source intent | Proposed acceptance / verification | Architectural implication |
|---|---|---|---|
| FR-ING-01 | Create a Source per Project with unique POST /v1/ingest/{source_public_id} endpoint | An active Source resolves to exactly one tenant-owned Project; duplicate public IDs are rejected; disabled/unknown Source is rejected safely | Source registry, public identifier, tenant-scoped lookup |
| FR-ING-02 | Accept HTTP POST JSON and preserve important headers and original payload | Test valid JSON, malformed JSON, duplicate/oversized headers and exact raw-byte preservation; sensitive headers excluded from ordinary logs | Raw-body capture before parsing; bounded storage and header allowlist |
| FR-ING-03 | Record received_at and Source ID | Every committed Event has immutable Source reference and server-generated UTC timestamp | Event metadata, server time, index by tenant/time |
| FR-ING-04 | Optionally verify HMAC for configured Sources; reject invalid signature with 401 | Valid signature accepted; invalid/missing required signature rejected; verification uses exact raw bytes and configured algorithm/version; timing-safe comparison | Signature adapter and retrievable protected secret; GAP-001/GAP-019 |
| FR-ING-05 | Reject invalid requests and oversized bodies before further processing | Malformed JSON and over-limit body receive documented 4xx; exact body/header limits are approved separately | Bounded request parsing, validation and abuse controls |
| FR-ING-06 | No event loss after 2xx | 2xx is sent only after transaction committing Event and durable dispatch intent; simulate DB abort and Relay outage | Transactional Outbox, durable acceptance boundary, INV-01 |

### 2.2 Routing

| ID | Source intent | Proposed acceptance / verification | Architectural implication |
|---|---|---|---|
| FR-ROU-01 | Route Event Type to one or more Destinations | Matching produces one independent Delivery per unique matched Destination; rule precedence, no-match and duplicate-match policies require approval | Routing module, fan-out transaction, per-destination state |
| FR-ROU-02 | Enable/disable each rule independently | Disabling affects new evaluations; treatment of already-created deliveries is explicit and tested | Rule lifecycle and evaluation snapshot |
| FR-ROU-03 | Validate Destination URL on create/update | Reject invalid schemes and unsafe resolved addresses; revalidate DNS at connection time; redirect policy explicitly defined | SSRF-aware URL and egress boundary |

### 2.3 Delivery

| ID | Source intent | Proposed acceptance / verification | Architectural implication |
|---|---|---|---|
| FR-DEL-01 | HTTP POST with custom headers and platform signature | Verify outbound method, payload contract, allowed custom headers, signature version and secret version; no secret logged | HTTP delivery adapter and destination signing |
| FR-DEL-02 | Timeout per attempt; record timeout as failure | Timeout cancels/abandons the client operation within configured policy and produces a durable result or uncertain outcome; numeric timeout pending | Worker execution, attempt lifecycle, timeout policy |
| FR-DEL-03 | Store response status and latency | Persist status and elapsed time for received responses; classify no-response network failure separately; response capture must be bounded/redacted | Attempt history and failure taxonomy |
| FR-DEL-04 | Attempt number and result in separate browsable history | Attempts have stable identity and ordering; prior attempt evidence is append-only | Append-only attempt ledger |

### 2.4 Retry and DLQ

| ID | Source intent | Proposed acceptance / verification | Architectural implication |
|---|---|---|---|
| FR-RET-01 | Exponential backoff with jitter | Verify computed schedule bounds, jitter distribution, no immediate hot-loop, and durable schedule after restart | Retry policy and persisted next_attempt_at |
| FR-RET-02 | Per-Project customization later; reasonable MVP default | MVP uses one explicit approved default policy; no per-Project customization until separately approved | Policy configuration; numeric values pending |
| FR-RET-03 | Move to DLQ after exhausting all attempts | Attempt exhaustion moves Delivery atomically to terminal DLQ state; no automatic retry thereafter | Delivery state machine, terminal transition |
| FR-RET-04 | List DLQ items and last failure reason | Tenant-authorized query shows destination, last failure class/time and safe summary, with pagination | DLQ view over Delivery and Attempt records |

### 2.5 Replay

| ID | Source intent | Proposed acceptance / verification | Architectural implication |
|---|---|---|---|
| FR-RPL-01 | Replay one successful, failed or DLQ delivery | Authorized replay creates a new Delivery linked to the selected original; old states and Attempts remain unchanged | Replay use case and lineage |
| FR-RPL-02 | Batch replay failed Events in a time window | Query returns a bounded authorized selection, records batch request, processes partial outcomes safely; maximum size, eligibility and cancellation policy pending | Batch orchestration, audit, rate controls |
| FR-RPL-03 | New Delivery linked to original Event; preserve history | Verify new Delivery ID and parent reference; retrying the replay request is idempotent according to an approved request-key policy | Replay idempotency and immutable history |

### 2.6 Identity and access

| ID | Source intent | Proposed acceptance / verification | Architectural implication |
|---|---|---|---|
| FR-IAM-01 | Register user and create Organization with Owner | Registration creates one initial Owner membership transactionally; uniqueness and account recovery policy require definition | Identity, Organization and Membership ownership |
| FR-IAM-02 | Owner, Admin, Developer, Viewer with graduated permissions | For every resource/action, assert allow/deny matrix including role escalation denial; exact matrix requires approval | Central authorization policy and tenant context |
| FR-IAM-03 | Create/revoke Organization API keys; store Hash only | Raw key shown once; database stores only verifier hash plus non-secret prefix/metadata; revoked key fails according to approved propagation semantics | API credential lifecycle; separate HMAC secret protection |

### 2.7 Dashboard

| ID | Source intent | Proposed acceptance / verification | Architectural implication |
|---|---|---|---|
| FR-DSH-01 | Event and delivery counts, success/failure and success ratio | Publish denominator, time window, replay treatment and freshness; tests derive numbers from known Delivery states | Read models and metric definitions |
| FR-DSH-02 | Search/filter by Source, Event Type or status | Tenant-scoped cursor pagination with stable sort and allowed filters | Indexed query model, no cross-tenant leakage |
| FR-DSH-03 | Event details and chronological delivery attempts | Show every destination's separate Delivery and immutable Attempts in chronological order with deterministic tie-break | Event detail aggregation and history access |

## 3. Non-functional requirement domains

No approved numerical NFR targets were found in the source PRD. The measurable response must therefore be defined through scenarios and approved targets, not assumed SLA values.

| Domain | Quality-attribute scenario | Candidate measure to approve | Verification |
|---|---|---|---|
| Reliability | Ingestion transaction commits, then Relay/queue is unavailable | No accepted Event lacks durable dispatch intent; outbox age remains observable | DB/queue failure injection and recovery |
| Delivery Guarantee | Destination or Worker fails during delivery | At-least-once attempts; duplicate external side effects remain possible | Crash-after-send and duplicate-job tests |
| Idempotency | Same provider request or queue message is repeated | Stable IDs and agreed deduplication scope prevent unintended duplicate logical records | Duplicate/concurrency tests; dedupe policy approval |
| Scalability | Delivery demand increases | Worker replicas can increase without changing domain semantics; throughput target TBD | Load test by ingress, queue and destination |
| Security | Tenant, credential or destination is malicious | Cross-tenant access denied; credential confidentiality and safe egress verified | Adversarial auth, secret and SSRF testing |
| Tenant Isolation | User/job attempts to access another Organization's resource | Every access is scoped by authenticated Organization | Negative integration suite and composite FK tests |
| Observability | One Event passes through asynchronous stages | Traceable correlation IDs and outbox/queue/delivery metrics | Synthetic event trace exercise |
| Recovery | Worker/Relay process crashes or restarts | Durable pending work becomes eligible again without manual data repair; RTO/RPO TBD | Restart, lease-expiry, restore drill |
| Rate Limiting | Burst or abusive client/destination occurs | Bounded resource consumption and documented 429 behavior; limits TBD | Load and abuse tests |

### 3.1 Example scenario form

**Stimulus:** Outbox Relay terminates after claiming an unpublished message.  
**Environment:** One or more Relay replicas, PostgreSQL remains reachable.  
**Response:** The claim lease expires; another Relay can reclaim and publish the same stable message identity.  
**Measure:** No accepted Event is silently lost; recovery lag is measured against an approved target.  
**Status:** Mechanism proposed; recovery target pending.

## 4. Architecture drivers

| Driver | Source | Why it drives architecture | Main affected areas |
|---|---|---|---|
| Durable acknowledgement | FR-ING-06, INV-01, Reliability | A 2xx is a product promise that accepted work has durable evidence | Ingestion, Event, Outbox, database |
| At-least-once semantics | NFR Delivery Guarantee, INV-02 | Every asynchronous boundary can redeliver | Queue, Worker, Delivery, Attempt |
| Destination independence | FR-ROU-01, INV-03 | Failure at one target must not poison other targets | Routing, fan-out, Delivery state |
| Immutable attempt history | FR-DEL-04, INV-04 | Auditability requires append-only history | Delivery domain and data model |
| Replay lineage | FR-RPL-01–03, INV-05 | Recovery must not rewrite historical facts | Replay use case, new Delivery |
| Tenant boundary | NFR Tenant Isolation, INV-06 | Organization scope must be enforced on every query and mutation | Identity, persistence, APIs, workers |
| HMAC vs hash conflict | Security NFR, INV-07, GAP-001 | Cryptographic usage dictates secret lifecycle and storage | Source, Destination, credential service |
| Terminal DLQ | FR-RET-03, INV-08 | Prevents accidental endless automatic retries | Retry state machine and operations |
| SSRF prevention | FR-ROU-03, GAP-014 | The platform initiates HTTP requests to user-controlled hosts | URL validation, DNS, egress, HTTP client |
| Operational visibility | NFR Observability/Recovery | A multi-stage system needs end-to-end diagnosis | Correlation, logs, metrics, alerts |

## 5. Scope and unresolved product contracts

The source PRD includes batch replay (FR-RPL-02), basic RBAC, API keys, Source HMAC, outgoing signing and dashboard. Invitation lifecycle is present in a user story but not as a detailed FR and has a proposed Deferred disposition in the Gap Audit. The architecture does not silently turn invitations into a committed MVP capability.

The following are blockers to final implementation contracts: GAP-001, GAP-003, GAP-004, GAP-006, GAP-008, GAP-010, GAP-014, GAP-015 and GAP-018 are Critical in the existing product audit. Other high/medium gaps also affect complete acceptance.

## 6. Related documents

- [Repository audit](00-repository-and-architecture-audit.md)
- [Architecture overview](02-architecture-overview.md)
- [Requirements traceability](16-requirements-traceability.md)
- [Risks and open questions](19-architecture-risks-and-open-questions.md)
