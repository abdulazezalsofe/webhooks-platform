# Webhooks Platform — Requirements Gaps & Consistency Audit

| Field | Value |
|---|---|
| Document status | Audit baseline with proposed decisions — approval pending |
| Requirements baseline | Project Requirements Document v1.0 — December 2026 (`Draft for Development`) |
| Planning reference | `Webhooks_Project_Task_Plan.md`, T-002 |
| Audit date | 2026-12-11 |
| Depends on | [`project-charter.md`](project-charter.md) — source-aligned draft; Product Owner approval pending |
| Decision convention | Recommendations are not approvals. No human approval or resolution date was supplied. |

## 1. Executive Summary

This audit reviewed the complete supplied PRD (11 numbered sections), the planning document's planning rules and exact T-001/T-002 cards, and the source-defined FR, NFR, User Stories, Invariants, and MVP/Out of Scope tables.

**Inventory:** 26 Functional Requirements across seven groups, 9 Non-Functional Requirement domains, 6 User Stories, 8 Invariants, 8 Included MVP rows, 8 Deferred rows, and 4 explicit Out of Scope boundaries.

**Outcome:** the PRD is a useful product baseline but is not yet a complete, testable requirements specification for architecture and implementation. Several high-impact contracts remain unspecified. The most material issues are: HMAC secret storage conflicts with `INV-07`; Organization invitations exist only as a User Story; Project boundaries and authorization scope are undefined; event ordering is raised as a problem but not specified as a guarantee; retention and deletion are absent; numeric limits are missing; and retry/failure classification is incomplete.

**Audit disposition:** 20 gaps are recorded below: 9 Critical, 9 High, and 2 Medium. These counts describe the auditor's prioritization, not source-defined severity. All decisions remain `Proposed` or `Pending`; none is marked `Approved`. Scope Classification is a proposed disposition using only `Included in MVP`, `Deferred`, or `Not supported` and must not be mistaken for approval.

**T-002 is not closed.** Critical decisions still require Product Owner / Technical Lead / Security Owner approval before the affected design work can safely proceed. See §15.

## 2. Audit Scope & Methodology

### 2.1 Sources actually inspected

1. `Webhooks_Project_Task_Plan.md` — full document was materialized for inspection; the opening planning rules, preliminary technology assumptions, known ambiguities, and exact T-001/T-002 cards were reviewed. The plan states that estimates are focused hours for one person, P0 blocks subsequent work or system correctness, and technology selections are preliminary pending T-049.
2. `Project Requirements Document` — full supplied Markdown document, 196 lines / 20,109 bytes, version 1.0, December 2026, status `Draft for Development`; all sections §§1–11 were inspected.
3. Repository inspection — the connected GitHub account exposed only `loobies-backend`, which is unrelated to this Webhooks Platform. No Webhooks Platform repository was identified or inspected. Therefore, this audit does not claim that repository documentation, existing implementation, or uncommitted local files were checked.

### 2.2 Method

- Inventory every source FR identifier, NFR domain, User Story, Invariant, MVP row, and Out of Scope item.
- Classify each requirement's specification quality separately from its scope disposition.
- Check internal consistency, cross-references, dependencies, testability, failure behavior, security/privacy implications, and missing operational boundaries.
- Create a traceable Gap Register with source references, impacts, alternatives, a recommendation, a proposed scope classification, an owner role, and honest decision status/date.
- Do not infer approval from wording in the PRD or from an engineering recommendation.

### 2.3 Classification vocabulary

| Classification | Meaning |
|---|---|
| `Complete` | Sufficiently defined for the stated purpose and verifiable from the supplied text. This does not imply implementation acceptance criteria exist. |
| `Ambiguous` | More than one materially different interpretation is possible. |
| `Missing` | A needed requirement or policy is absent from the source. |
| `Conflicting` | Two or more source statements cannot all be satisfied as written. |
| `Underspecified` | Intent exists, but operational rules, boundaries, or behavior are insufficient. |
| `Not Testable` | No observable pass/fail condition or measurable target is provided. |
| `Scope Conflict` | User-facing intent and MVP/Deferred/Out-of-Scope classification do not align clearly. |

A requirement can have more than one issue; the tables use the most consequential primary classification and explain additional concerns.

### 2.4 Decision fields

`Scope Classification` is a proposed scope disposition, not a decision status. `Decision Status` remains `Proposed` unless an actual approval is provided. `Resolution Date` is `Pending` until a real resolution occurs. Owners are roles, not invented individuals.

## 3. Requirements Inventory

### 3.1 Functional Requirements — complete source identifier inventory

| Group | IDs | Count | Source meaning |
|---|---|---:|---|
| Ingestion | `FR-ING-01`–`FR-ING-06` | 6 | Create project Sources with unique ingest URL; accept JSON POST and retain important headers/original payload; record receipt time/source; optional HMAC verification; reject invalid/oversized requests; durable acceptance before `2xx`. |
| Routing | `FR-ROU-01`–`FR-ROU-03` | 3 | Route Event Types to one or more Destinations; enable/disable rules; validate destination URL on create/update. |
| Delivery | `FR-DEL-01`–`FR-DEL-04` | 4 | HTTP POST with custom headers and platform signature; per-attempt timeout; persist HTTP status/latency; separate browsable attempt history. |
| Retry / DLQ | `FR-RET-01`–`FR-RET-04` | 4 | Exponential Backoff with Jitter; per-project retry customization later and reasonable MVP default; move exhausted deliveries to DLQ; show DLQ entries and last failure reason. |
| Replay | `FR-RPL-01`–`FR-RPL-03` | 3 | Replay one successful/failed/DLQ delivery; batch replay failed events in a time window; create a new Delivery and preserve history. |
| IAM | `FR-IAM-01`–`FR-IAM-03` | 3 | Register user and create Organization with Owner; four roles; organization API key creation/revocation with Hash storage. |
| Dashboard | `FR-DSH-01`–`FR-DSH-03` | 3 | Aggregate event/delivery counts and success ratio; searchable/filterable event log; event details and chronological delivery attempts. |
| **Total** | **26 unique FR IDs** | **26** | No source FR identifier was intentionally omitted. |

### 3.2 Non-Functional Requirements — complete source domain inventory

| NFR domain | Source requirement | Primary classification | Audit note |
|---|---|---|---|
| Reliability | No event loss after receipt confirmation, including temporary component failures. | Underspecified | Needs a precise acknowledgement boundary, failure model, durability scope, and recovery verification. |
| Delivery Guarantee | At-least-once; explicitly no Exactly-once guarantee over HTTP (`INV-02`). | Complete (semantics) / Underspecified (scope) | Delivery guarantee is clear at a high level; retry exhaustion, replay, fan-out and consumer deduplication semantics still need detail. |
| Idempotency | Stable identifiers for each event and attempt enable safe duplicate handling. | Underspecified | Does not define identifier origin, deduplication key/scope/window, conflict behavior, or persistence duration. |
| Scalability | Workers can scale horizontally without changing application logic. | Not Testable | No throughput, concurrency, workload profile, or scale target. |
| Security | HMAC signatures, hashed API keys, TLS-only connections. | Conflicting / Underspecified | HMAC secret handling conflicts with `INV-07`; no rotation, verification algorithm/version, TLS policy, or key lifecycle. |
| Tenant Isolation | Complete Organization data isolation in all queries and operations. | Not Testable | No authorization matrix, tenant boundary model, enforcement rules, or adversarial acceptance criteria. |
| Observability | Trace an event from receipt through delivery or DLQ. | Underspecified | No correlation contract, telemetry fields, retention, redaction, or coverage targets. |
| Recovery | Automatically resume after Worker failure without manual intervention. | Underspecified | Recovery scope, stalled-job detection, retry safety, recovery-time target and dependency outage behavior are missing. |
| Rate Limiting | Protect API and customer destinations from request floods. | Underspecified | No algorithms, dimensions, limits, fairness, response behavior, or destination throttling policy. |

### 3.3 User Stories — complete source inventory

For traceability only, the six source stories are assigned audit aliases `US-01`–`US-06`; these aliases do not replace or modify source identifiers (the PRD does not provide story IDs).

| Alias | Source role and intent | Required supporting FRs | Primary classification |
|---|---|---|---|
| US-01 | Developer creates a Webhook Source and obtains a unique URL to connect a provider such as Stripe. | `FR-ING-01`–`FR-ING-06`, `FR-IAM-02`–`03` | Underspecified — Source lifecycle, credentials, project scope and authorization absent. |
| US-02 | Developer creates a Destination and connects it to a Routing Rule. | `FR-ROU-01`–`03`, `FR-DEL-01`–`04` | Underspecified — Destination CRUD, ownership, test/disable/delete, and authorization are not defined. |
| US-03 | Admin views delivery success ratio to detect destination problems early. | `FR-DSH-01`–`03` | Underspecified — metric definitions, time window, filters, permissions and freshness are absent. |
| US-04 | Developer replays a failed delivery to recover data missed during server downtime. | `FR-RPL-01`–`03`, `FR-RET-03`–`04` | Underspecified — permission, replay eligibility, idempotency, throttling and audit semantics missing. |
| US-05 | Viewer reads event history and statistics but cannot modify settings. | `FR-IAM-02`, `FR-DSH-01`–`03` | Scope Conflict / Underspecified — role names exist but no permission matrix defines read/write boundaries. |
| US-06 | Organization Owner invites members with specific roles so credentials need not be shared. | No direct FR; partial relation to `FR-IAM-01`–`03` | Scope Conflict — invitation lifecycle is absent and invitations are not explicitly listed in MVP. |

### 3.4 Business Rules & Invariants — complete source inventory

| ID | Source invariant | Primary classification | Audit note |
|---|---|---|---|
| `INV-01` | Do not return `2xx` until the event is durably stored in the database. | Underspecified | Atomic durable acceptance is stated; what is persisted atomically (event, dedupe marker, outbox/routing intent) and recovery proof need definition. |
| `INV-02` | At-least-once only; never promise Exactly-once. | Complete (principle) | Must be reflected consistently in API/docs/UI and consumer guidance. |
| `INV-03` | Each Delivery belongs to one Destination; success for one destination does not imply success for another. | Complete (principle) / Underspecified (lifecycle) | Requires per-destination status and fan-out rules. |
| `INV-04` | A recorded Delivery Attempt cannot be deleted or modified (append-only). | Complete (principle) / Underspecified (enforcement) | Define corrections, retention, access, and whether metadata is immutable. |
| `INV-05` | Replay creates a new Delivery linked to the original and does not alter previous Deliveries/Attempts. | Complete (principle) / Underspecified (semantics) | Define replay identity, parent linkage, replaying successful deliveries, and repeated replay. |
| `INV-06` | No operation/query may access another Organization's data. | Underspecified | Absolute invariant, but tenant ownership and authorization boundaries are not specified/testable. |
| `INV-07` | No API Key or webhook secret stored in plaintext; store Hash only. | Conflicting | One-way Hash is incompatible with computing/verifying HMAC when the original shared secret is required. |
| `INV-08` | Exhausted deliveries move to DLQ and are not automatically retried afterward. | Underspecified | Exhaustion threshold, terminal states, manual replay and re-entry behavior are missing. |

### 3.5 MVP and Out of Scope inventory

**Included in MVP (8 source rows):** user registration + Organization + basic RBAC; Projects + Sources + ingestion; durable event storage via Transactional Outbox; Destinations + basic Routing Rules; delivery + Exponential Backoff retry; DLQ + Replay; API Keys + HMAC signing for sources and destinations; basic event Dashboard.

**Deferred beyond MVP (8 source rows):** Enterprise SSO; Multi-region delivery; custom project Workflow Engine; advanced payload transformations; ready-made integrations for dozens of providers; AI routing; complex multi-tier billing; Kafka and full Microservices architecture.

**Out of Scope (4 explicit source boundaries):** end-customer-facing portal; non-HTTP delivery protocols; execution/hosting of customer code; contractual SLAs during MVP.

The PRD's table has eight paired rows in each column. It does not enumerate separate scope IDs. The audit preserves the exact source items and does not promote deferred items into MVP.

## 4. Requirements Classification Summary

| Area | Inventory size | Complete | Ambiguous | Missing | Conflicting | Underspecified | Not Testable | Scope Conflict |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Functional Requirements | 26 | 0 | 2 | 0 | 1 | 22 | 1 | 0 |
| NFR domains | 9 | 1 | 0 | 0 | 1 | 5 | 2 | 0 |
| User Stories | 6 | 0 | 0 | 0 | 0 | 5 | 0 | 1 |
| Invariants | 8 | 4 | 0 | 0 | 1 | 3 | 0 | 0 |

Counts are primary classifications per row, not a claim that secondary concerns do not exist. `Missing` is used for absent requirements surfaced as separate Gaps, not for a source FR that does exist but is weakly specified. `Complete` means the high-level intent is sufficiently unambiguous; it does not mean acceptance criteria or implementation detail are complete.

## 5. Functional Requirements Audit

The source contains 26 FRs. None includes explicit Given/When/Then acceptance criteria, numeric operational thresholds, or a full authorization contract. The following table assesses each ID individually; related missing details are consolidated in the Gap Register.

| Requirement | Primary classification | Audit finding / missing test evidence | Gap |
|---|---|---|---|
| `FR-ING-01` | Underspecified | Unique Source URL is stated; Project lifecycle, uniqueness scope, source state, credential lifecycle and authorization are not. | GAP-004, GAP-018 |
| `FR-ING-02` | Underspecified | “Important headers” is undefined; raw payload byte preservation, header allow/deny list, size, encoding and sensitive-header policy are absent. | GAP-008, GAP-013, GAP-017 |
| `FR-ING-03` | Underspecified | Timestamp semantics/time source, precision, timezone, source identifier integrity and duplicate receipt behavior are unspecified. | GAP-006, GAP-013 |
| `FR-ING-04` | Underspecified | HMAC algorithm, signature header format, key version, raw-byte canonicalization, timestamp tolerance, replay protection and secret retrieval are unspecified. | GAP-001, GAP-013 |
| `FR-ING-05` | Ambiguous | “Invalid request” and “oversized” have no thresholds or complete validation/error contract; processing boundary is vague. | GAP-009, GAP-013 |
| `FR-ING-06` | Underspecified | Durable acknowledgement is stated but atomic write boundary and behavior during DB/outbox/queue failure are not fully testable. | GAP-015 |
| `FR-ROU-01` | Underspecified | Rule matching precedence, multiple matching rules, fan-out deduplication, no-match behavior and project scope are absent. | GAP-004, GAP-007, GAP-016 |
| `FR-ROU-02` | Underspecified | Rule activation race behavior and effect on already accepted/in-flight events are not defined. | GAP-007 |
| `FR-ROU-03` | Ambiguous | “Validate URL” could mean syntax-only or safe network destination validation; DNS, redirects, private addresses and re-resolution are unspecified. | GAP-014 |
| `FR-DEL-01` | Conflicting | Platform-generated outgoing signature needs a retrievable shared secret; `INV-07` says Hash only. Signing format, versioning and rotation are also absent. | GAP-001, GAP-019 |
| `FR-DEL-02` | Underspecified | Timeout is required but its value, connection vs total timeout, cancellation and attempt outcome semantics are absent. | GAP-011 |
| `FR-DEL-03` | Underspecified | HTTP status and latency are recorded; network errors, no-response outcomes, response body/header capture and redaction are unspecified. | GAP-010, GAP-017 |
| `FR-DEL-04` | Underspecified | Attempt numbering and separate history are stated; uniqueness, concurrency ordering, immutable fields and retention are absent. | GAP-007, GAP-008 |
| `FR-RET-01` | Underspecified | Backoff family and jitter are named but base delay, cap, jitter distribution, retryable errors and schedule semantics are absent. | GAP-010, GAP-011 |
| `FR-RET-02` | Underspecified | Per-Project customization is explicitly “later” while an MVP default is required; no default is specified and Project settings are not defined. | GAP-004, GAP-011 |
| `FR-RET-03` | Underspecified | “All attempts” depends on an undefined maximum and error classification; DLQ transition atomicity and terminal status are absent. | GAP-010, GAP-011, GAP-012 |
| `FR-RET-04` | Underspecified | Last failure reason is required; reason taxonomy, pagination/filtering, permissions and retained payload access are not defined. | GAP-012, GAP-017, GAP-018 |
| `FR-RPL-01` | Underspecified | Replaying successful, failed, or DLQ deliveries is allowed; authorization, repeated replay, destination configuration snapshot and safety confirmations are absent. | GAP-012, GAP-018 |
| `FR-RPL-02` | Underspecified | Time-window batch selection, maximum batch, ordering, partial failure, rate control and cancellation are unspecified. | GAP-012, GAP-009 |
| `FR-RPL-03` | Underspecified | New Delivery and history preservation are clear; correlation, parent-child relation, replay reason/actor and idempotent request behavior are not. | GAP-012, GAP-007 |
| `FR-IAM-01` | Underspecified | User registration and Organization Owner creation are stated; authentication lifecycle, verification, recovery, membership and account state are not defined here. | GAP-003, GAP-018 |
| `FR-IAM-02` | Underspecified | Four role names are given but no action/resource permission matrix, role assignment rules or project-level scope exists. | GAP-003, GAP-004 |
| `FR-IAM-03` | Underspecified | API key creation/revocation and Hash storage are stated; one-time display, scopes, expiry, rotation, identification, last-used metadata and authorization are absent. | GAP-001, GAP-019 |
| `FR-DSH-01` | Not Testable | Counts and success ratio lack denominator, time window, state mapping, freshness and treatment of replay/fan-out. | GAP-016 |
| `FR-DSH-02` | Underspecified | Search/filter fields are named; pagination, sorting, query semantics, access scope and retention-dependent visibility are absent. | GAP-016, GAP-018 |
| `FR-DSH-03` | Underspecified | Chronological attempts are required; tie-breaking, replay grouping, timestamp definition, redaction and pagination are absent. | GAP-016, GAP-017 |

## 6. Non-Functional Requirements Audit

| NFR | Classification | Missing measurable/operational contract | Related gaps |
|---|---|---|---|
| Reliability | Underspecified | Durability boundary, failure scenarios, data-loss objective, transaction scope and recovery evidence. | GAP-015 |
| Delivery Guarantee | Underspecified | Per-delivery guarantee boundaries across multiple destinations, retries, replay and DLQ transitions. | GAP-007, GAP-010, GAP-012 |
| Idempotency | Underspecified | Stable ID issuer, dedupe key, scope, window, storage duration, collision/conflict behavior and duplicate response. | GAP-006 |
| Scalability | Not Testable | No target throughput, event size, concurrent delivery volume, worker count, latency objective or test profile. | GAP-009, GAP-011 |
| Security | Conflicting | Hash-only secret rule vs HMAC; no key rotation, TLS details, endpoint validation controls or secret access boundary. | GAP-001, GAP-014, GAP-019 |
| Tenant Isolation | Not Testable | No resource ownership model, cross-tenant authorization tests, project scoping or audit requirements. | GAP-003, GAP-004, GAP-018 |
| Observability | Underspecified | No event correlation contract, metric definitions, log retention/redaction, trace coverage or alert thresholds. | GAP-016, GAP-017 |
| Recovery | Underspecified | No Worker crash matrix, dependency outage recovery, stalled work policy, RPO/RTO, or manual intervention boundary. | GAP-015 |
| Rate Limiting | Underspecified | No per-source/org/project/destination dimensions, quota policy, response semantics, fairness or retry interaction. | GAP-009, GAP-010 |

NFR targets must become measurable in a later requirements/acceptance activity. No numeric SLO, RPO, RTO, throughput, or latency value is invented in this audit.

## 7. User Stories Audit

| Story | FR coverage | Missing requirement / acceptance condition | Scope implication |
|---|---|---|---|
| US-01 Create Source | `FR-ING-*`, partial IAM | Who can create/manage a Source; Source lifecycle; secret provisioning/rotation; Project ownership; unique URL scope; provider-specific signature behavior. | Source creation is Included in MVP; details remain open. |
| US-02 Create Destination + Rule | `FR-ROU-*`, `FR-DEL-*` | Destination CRUD and lifecycle; URL safety; ownership; multiple rule matching; no-match behavior; destination signing secret. | Basic Destinations/Rules are Included in MVP. |
| US-03 Admin monitors success ratio | `FR-DSH-*` | Admin permission, metric formula, time range, freshness, destination breakdown, failed vs retried vs DLQ semantics. | Basic Dashboard is Included in MVP. |
| US-04 Replay failed delivery | `FR-RPL-*`, `FR-RET-*` | Who may replay; replay of successful delivery; batch limits; audit trail; repeated replay; changed Destination config behavior. | Replay is Included in MVP. |
| US-05 Viewer read-only access | `FR-IAM-02`, `FR-DSH-*` | Explicit read-only matrix across all resources and APIs; deny mutation operations; project membership rules. | Basic RBAC is Included in MVP. |
| US-06 Owner invites members | No invitation FR | Invite creation/send/accept/expiry/revoke, invitee identity matching, token protection, role assignment, abuse prevention and sender permission. | Invitations are not explicitly included; recommendation is Deferred pending approval. |

The existence of a User Story is evidence of user intent, not proof that its lifecycle, permissions, acceptance criteria, or MVP inclusion have been specified.

## 8. Invariants Audit

| Invariant | Consistency / feasibility assessment | Required clarification | Gap |
|---|---|---|---|
| `INV-01` | Consistent with `FR-ING-06` and Reliability NFR. The planning document suggests atomic Event + Outbox persistence before `2xx`, but that implementation detail is not in the PRD itself. | Define exact durable commit boundary and behavior if the outbox relay/queue is unavailable. | GAP-015 |
| `INV-02` | Consistent with Delivery Guarantee NFR. Does not itself define ordering, duplicate suppression, or replay behavior. | State explicitly that at-least-once permits duplicate delivery and does not imply ordering. | GAP-006, GAP-007 |
| `INV-03` | Consistent with `FR-ROU-01` allowing multiple destinations; each destination needs an independent Delivery lifecycle. | Define per-destination status, fan-out creation and partial success. | GAP-007 |
| `INV-04` | Consistent with `FR-DEL-04`; append-only history requires clear immutable fields and access/retention policy. | Define what constitutes an Attempt record and whether any correction is represented by a new record. | GAP-008, GAP-007 |
| `INV-05` | Consistent with `FR-RPL-03`; replay creates a new Delivery. | Define replay linkage, eligibility, actor/reason, repeated replay and destination configuration used. | GAP-012 |
| `INV-06` | Core security invariant but currently not operationalized by IAM or resource scoping. | Define Organization/Project membership and authorization matrix; test every resource operation against tenant boundary. | GAP-003, GAP-004, GAP-018 |
| `INV-07` | Direct conflict: HMAC requires the original shared key or an equivalent protected key operation; a one-way hash cannot reproduce an HMAC. | Decide separate storage treatment for API Keys and HMAC secrets; approve an explicit amendment to `INV-07`. | GAP-001 |
| `INV-08` | Consistent with `FR-RET-03`, but “all attempts” is undefined and manual replay interaction is incomplete. | Define terminal status, exhaustion threshold, manual replay behavior and no-auto-retry guarantee. | GAP-010, GAP-011, GAP-012 |

## 9. MVP Scope Consistency Audit

| Source scope item | Classification in PRD | Consistency finding | Audit treatment |
|---|---|---|---|
| User registration + Organization + basic RBAC | Included in MVP | FRs cover registration, Organization Owner and role names; authentication details and permission matrix missing. | Preserve Included; GAP-003. |
| Projects + Sources + ingestion | Included in MVP | `FR-ING-01` says each Project has Sources; no Project FR or boundaries. | Preserve Included; GAP-004. |
| Durable event persistence via Transactional Outbox | Included in MVP | Invariant/NFR support durability; Outbox is named in MVP but not defined as a FR. | Preserve Included; GAP-015. |
| Destinations + basic Routing Rules | Included in MVP | FRs cover basic rule matching and URL validation; lifecycle/security/no-match behavior absent. | Preserve Included; GAP-007, GAP-014. |
| Delivery + Exponential Backoff retry | Included in MVP | FRs support intent; failure taxonomy and numeric policy missing. | Preserve Included; GAP-010, GAP-011. |
| DLQ + Event Replay | Included in MVP | FRs exist but lifecycle, authorization, batch guardrails and recovery semantics incomplete. | Preserve Included; GAP-012. |
| API Keys + HMAC signing for sources and destinations | Included in MVP | Conflicts with hash-only webhook secret wording in `INV-07`. | Preserve Included; GAP-001, GAP-019. |
| Basic event Dashboard | Included in MVP | FRs exist; metric formulas and data access scope missing. | Preserve Included; GAP-016. |
| Enterprise SSO | Deferred | No conflict found. | Keep Deferred. |
| Multi-region delivery | Deferred | No conflict found. | Keep Deferred. |
| Custom project Workflow Engine | Deferred | Do not confuse basic routing with a general workflow engine. | Keep Deferred. |
| Advanced payload transformations | Deferred | No conflict found. | Keep Deferred. |
| Ready-made integrations for dozens of providers | Deferred | Provider-specific HMAC behavior may still be needed for generic source setup; do not infer dozens of packaged integrations. | Keep Deferred. |
| AI-based event routing | Deferred | No conflict found. | Keep Deferred. |
| Complex multi-tier billing | Deferred | Usage-Based Pricing is a future business goal, not an MVP billing feature. | Keep Deferred. |
| Kafka and full Microservices architecture | Deferred | Planning assumptions are not architecture decisions; do not add these to MVP. | Keep Deferred. |
| End-customer-facing portal | Out of Scope | Explicit hard boundary. | Keep Out of Scope. |
| Non-HTTP delivery protocols | Out of Scope | HTTP delivery only for current product concept. | Keep Out of Scope. |
| Customer code hosting/execution | Out of Scope | Explicit hard boundary. | Keep Out of Scope. |
| Contractual MVP SLAs | Out of Scope | Explicit hard boundary. This does not remove need for internal reliability targets. | Keep Out of Scope. |

No scope item has been moved by this audit. Where a Gap proposes a disposition, it is explicitly marked as a recommendation requiring approval.

## 10. Detailed Gap Register

**Severity rule:** Critical blocks one or more design tracks or threatens an invariant; High materially affects architecture, security, or MVP behavior; Medium requires a decision but does not block all design. Every row below is currently `Proposed` and has `Resolution Date: Pending` because no approval has occurred.

| Gap ID / Title | Category | Source References | Current Requirement | Problem | Impact | Severity | Decision Required | Available Options | Recommended Decision | Scope Classification (proposed) | Decision Status | Decision Owner | Resolution Date |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| GAP-001 — HMAC Secret Storage Conflict | Security / Conflict | `FR-IAM-03`, `FR-ING-04`, `FR-DEL-01`, Security NFR, `INV-07` | API Keys and webhook secrets are Hash-only; source verification and outgoing signatures use HMAC. | One-way Hash cannot supply the shared secret needed to compute/verify HMAC. | Blocks Security Design, secret model, signing and source verification. | Critical | Separate API key storage from HMAC signing-secret storage? Amend `INV-07`? | A) Hash API Keys; encrypt HMAC secrets. B) External KMS/HSM-backed MAC operations. C) Remove HMAC feature (conflicts with MVP). | A for MVP: retain one-way Hash for API Keys; store HMAC secrets using authenticated encryption/envelope encryption with managed key protection, strict access, rotation and audit. Consider KMS/HSM integration only if supported by chosen environment. | Included in MVP | Proposed | Security Owner + Product Owner | Pending |
| GAP-002 — Organization Invitations Lifecycle | Product / IAM / Scope | US-06, `FR-IAM-01`–`03`, MVP IAM row | Owner can invite members with roles in a User Story; no invitation FR or explicit MVP scope entry. | No create/send/accept/expire/revoke lifecycle, token security, sender permission or abuse rules. | IAM/API/DB scope uncertainty; risk of accidentally treating a story as committed MVP. | High | Include invitation capability in MVP or defer? | A) Full invitation lifecycle in MVP. B) Defer; initial members provisioned by another explicitly agreed method. C) Not supported. | Defer invitations unless pilot onboarding proves they are essential; if deferred, revise US-06 status/expectation. | Deferred | Proposed | Product Owner | Pending |
| GAP-003 — RBAC Permission Matrix | Security / Authorization | `FR-IAM-02`, US-03, US-05, `INV-06`, Tenant Isolation NFR | Four roles with graduated permissions; Viewer is read-only in a story. | No action/resource matrix or role assignment boundaries. | Cross-tenant or privilege escalation risk; blocks authorization design and meaningful tests. | Critical | Approve exact permission matrix for Owner/Admin/Developer/Viewer and scope. | A) Organization-wide RBAC. B) Project-scoped RBAC. C) Hybrid roles with project membership. | Define explicit least-privilege matrix before API/DB design; do not infer permissions from role labels. Keep project-scoped permissions out unless product requires them. | Included in MVP | Proposed | Product Owner + Security Owner | Pending |
| GAP-004 — Project Domain Boundaries | Domain / Tenant Scope | `FR-ING-01`, `FR-RET-02`, MVP Projects row, `INV-06` | Projects exist in MVP and each Source belongs to a Project; retry customization per Project is later. | Organization→Project cardinality, ownership, Project CRUD, Source/Destination/Rule relationships, user access and quotas are absent. | Blocks resource model, authorization, API shape and tenant-isolation design. | Critical | Define Project as a tenant-owned resource and specify related resource scope and membership. | A) Organization-wide resources only with Project grouping. B) Sources and all destinations/rules are Project-scoped. C) Hybrid explicit scope. | Specify the minimal Project boundary required by existing MVP rows before schema/API work; avoid adding per-Project features not in MVP. | Included in MVP | Proposed | Product Owner + Technical Lead | Pending |
| GAP-005 — Event Ordering Contract | Delivery Semantics | Problem Statement, Delivery Guarantee NFR, Idempotency NFR, `FR-ING-*`, `FR-DEL-*`, `INV-02` | Problem asks how to stop a late event overriding a newer event; no FR or invariant promises ordering. | Problem framing may be misread as an ordering guarantee; at-least-once does not imply ordering. | Changes worker concurrency, throughput, retries, partitioning and customer expectations. | High | What ordering guarantee, if any, is part of MVP? | A) No ordering guarantee. B) Per Source. C) Per business aggregate/key. | No ordering guarantee in MVP unless pilot use cases prove it essential; document explicitly and provide event identity/time metadata. Do not promise order based on receive timestamp. | Deferred | Proposed | Product Owner + Technical Lead | Pending |
| GAP-006 — Duplicate Detection & Idempotency Contract | Data Semantics | Idempotency NFR, `INV-02`, `FR-ING-02`–`06`, `FR-RPL-03` | Stable event and attempt IDs allow safe duplicate handling. | No provider event ID requirements, dedupe key, uniqueness scope, retention window, payload conflict behavior or duplicate response contract. | Duplicate processing can cause duplicate customer side effects; storage/retention design affected. | Critical | Define ingestion deduplication and downstream delivery identity semantics. | A) Provider event ID scoped by Source. B) Customer-supplied idempotency key. C) No platform dedupe; expose stable IDs and require consumer idempotency. | At minimum, preserve immutable platform event/delivery/attempt IDs and explicitly define any source-level dedupe contract before implementation; do not claim exactly-once. | Included in MVP | Proposed | Product Owner + Technical Lead | Pending |
| GAP-007 — Multi-Destination Fan-out & Delivery Lifecycle | Domain / State | `FR-ROU-01`–`03`, `FR-DEL-*`, `INV-03`, `INV-04`, Delivery Guarantee NFR | One Event Type may route to one or more Destinations; each Delivery belongs to one Destination. | No rule precedence, duplicate destination suppression, fan-out timing, partial success or per-destination state contract. | Inconsistent status reporting, retry coupling and incorrect dashboard results. | High | Define one independent Delivery lifecycle per matched Destination and rule-match semantics. | A) One Delivery per unique destination after rule union. B) One per matching rule. C) First-match only. | One independent Delivery per unique matched Destination; explicitly define rule evaluation/duplicate suppression before implementing. | Included in MVP | Proposed | Technical Lead + Product Owner | Pending |
| GAP-008 — Retention, Deletion & Privacy Policy | Data Governance / Privacy | `FR-ING-02`, `FR-DEL-03`–`04`, `FR-DSH-*`, `INV-04`–`05`, Observability NFR | Store original payload and important headers; attempts append-only; replay/history visible. | No retention periods, payload/header retention, log retention, deletion request, backup expiry or redaction rules. | Privacy exposure, storage cost, compliance risk, conflict with immutable history and replay. | Critical | Define per-data-class retention, redaction, deletion and backup behavior. | A) Fixed retention per class. B) Customer-configurable retention. C) Indefinite retention. | Establish explicit bounded defaults for payloads, headers, attempts, logs and dedupe records; define deletion/anonymization and backup expiry. Do not promise indefinite retention. | Included in MVP | Proposed | Product Owner + Security/Privacy Owner | Pending |
| GAP-009 — Limits, Quotas & Capacity Boundaries | Operations / NFR | `FR-ING-05`, `FR-RET-02`, Rate Limiting and Scalability NFR | Oversized requests rejected; API and destinations protected from floods; reasonable retry default. | No numeric body/header limits, rates, org/project/source/destination quotas, batch replay limit or concurrency limits. | Resource exhaustion, noisy-neighbor risk and inability to test capacity. | High | Approve MVP limits and overload behavior. | A) Conservative fixed MVP caps. B) Per-plan quotas. C) No caps (not recommended). | Define conservative internal MVP caps and observable `429`/validation behavior before load testing; values must be chosen from capacity testing, not invented here. | Included in MVP | Proposed | Technical Lead + Product Owner | Pending |
| GAP-010 — Retryable vs Non-Retryable Failure Taxonomy | Delivery / Reliability | `FR-DEL-02`–`03`, `FR-RET-01`–`03`, `INV-02`, `INV-08`, Recovery NFR | Retry on failure with exponential backoff and jitter; move exhausted deliveries to DLQ. | No classification for 3xx, 4xx, 429/Retry-After, 5xx, DNS, TLS, timeout, connection reset, invalid response or platform errors. | Infinite/pointless retries, early DLQ, overload and incorrect delivery outcomes. | Critical | Approve failure taxonomy and retry decision for each class. | A) Retry all failures. B) Retry selected transient failures; terminal failures go to DLQ. C) Configurable policy. | Retry transient/network and selected server/rate-limit failures; treat permanent configuration/client failures as non-retryable or explicitly bounded. Define 429/Retry-After handling. Exact matrix requires approval. | Included in MVP | Proposed | Technical Lead | Pending |
| GAP-011 — Retry Parameters & Attempt Semantics | Delivery / NFR | `FR-DEL-02`, `FR-RET-01`–`03`, `INV-08` | Exponential Backoff with Jitter; maximum attempts and base delay customizable per Project later; MVP has a reasonable default. | No default attempt count, base delay, max delay, jitter strategy, timeout value, schedule start, or per-project-vs-global MVP setting. | Blocks delivery state machine, capacity estimate and deterministic tests. | High | Approve MVP defaults and clarify that Project customization is Deferred. | A) Fixed global MVP policy. B) Per-Project policy now. C) Customer-configurable per destination. | Use one documented global MVP policy; defer customization; select numeric values through load/failure testing and record them in the acceptance contract. | Included in MVP | Proposed | Technical Lead + Product Owner | Pending |
| GAP-012 — DLQ & Replay Operational Contract | Recovery / Authorization | `FR-RET-03`–`04`, `FR-RPL-01`–`03`, `INV-04`–`05`, `INV-08` | Exhausted deliveries enter DLQ; single and batch replay create new Deliveries. | No replay permissions, eligibility, audit reason, repeated replay policy, batch limit, partial failure, cancellation or destination-config version behavior. | Unsafe mass replay, accidental duplicate side effects, inconsistent history and privilege risk. | High | Define manual replay lifecycle, controls and permissions. | A) Replay with current destination configuration. B) Snapshot destination config at original event. C) Require explicit operator choice. | Require authorization, audit actor/reason, bounded batch size and immutable replay lineage; decide configuration snapshot semantics before implementation. | Included in MVP | Proposed | Product Owner + Technical Lead | Pending |
| GAP-013 — Ingestion Validation & Request Contract | API / Data | `FR-ING-02`–`05` | JSON POST, important headers and original payload; invalid/oversized requests rejected. | No accepted content types/encoding, malformed JSON response, body size, header allowlist, duplicate headers, timestamp semantics or provider-specific validation contract. | Inconsistent acceptance, signature failures and data loss/corruption. | High | Define exact accepted request contract and validation boundary. | A) Strict JSON and bounded allowlisted headers. B) Provider-specific profiles. C) Generic opaque payload. | Define minimum generic HTTP/JSON contract plus source-specific signature verification metadata; exact limits require GAP-009. | Included in MVP | Proposed | Technical Lead | Pending |
| GAP-014 — Destination URL Security & Redirect Policy | Security / SSRF | `FR-ROU-03`, Security NFR, Out of Scope (HTTP-only) | Validate destination URL at create/update; deliver via HTTP POST. | Syntax validation is not sufficient to prevent SSRF; DNS rebinding, private/reserved IPs, redirects, IPv6, DNS changes and TLS errors unspecified. | Potential access to internal services/metadata and credential leakage. | Critical | Define safe URL resolution, connection-time checks and redirect policy. | A) HTTPS-only public destinations and no redirects. B) HTTP/HTTPS with strict IP controls. C) User allowlist. | Use strict destination safety controls at connection time, block loopback/private/link-local/reserved ranges, revalidate DNS and define redirects explicitly. Protocol/TLS policy requires product approval. | Included in MVP | Proposed | Security Owner + Technical Lead | Pending |
| GAP-015 — Durable Acceptance & Outbox Recovery Contract | Reliability / Recovery | `FR-ING-06`, `INV-01`, Reliability and Recovery NFR, MVP Outbox row | Do not acknowledge before durable DB persistence; Transactional Outbox is named in MVP and planning assumptions. | PRD does not state transaction contents, relay behavior, poison record handling, DB outage response, queue outage response or recovery checks. | Core no-loss promise may fail despite `2xx`; blocks ingestion architecture. | Critical | Define atomic persisted records and failure behavior before `2xx`. | A) Persist Event + Outbox in one transaction. B) Persist Event then separate enqueue. C) Queue-first acceptance. | A is consistent with planning document and `INV-01`: atomically persist event plus durable dispatch intent before `2xx`; queue is not the source of truth. This is a recommended requirement clarification, not a technology ratification. | Included in MVP | Proposed | Technical Lead | Pending |
| GAP-016 — Dashboard Metric & State Definitions | Product / Observability | `FR-DSH-01`–`03`, US-03, US-05 | Show event counts, successful/failed deliveries, success ratio and searchable event history. | No metric denominator/time range, treatment of retrying/DLQ/replay, freshness, status taxonomy or per-destination aggregation. | Dashboard can mislead operators and pilot users. | Medium | Define metric formulas, filters and state presentation. | A) Lifetime totals. B) Time-windowed metrics. C) Both with explicit labels. | Provide explicit time-windowed metrics plus clearly labeled totals; define success ratio over Delivery records and how replay is counted. | Included in MVP | Proposed | Product Owner + Technical Lead | Pending |
| GAP-017 — Sensitive Data Redaction & Telemetry Policy | Security / Observability | `FR-ING-02`, `FR-DEL-03`, Observability and Security NFR | Store important headers and original payload; trace event lifecycle. | No sensitive header/payload redaction, log field policy, response capture limits or secret masking. | Credential/PII exposure through storage, logs and dashboard. | High | Approve data minimization, redaction and access policy. | A) Store all raw data indefinitely. B) Store bounded raw payload but redact telemetry. C) configurable redaction. | Never log secrets; define sensitive-header handling, payload access controls and configurable/explicit redaction before storing or displaying data. Coordinate with retention policy. | Included in MVP | Proposed | Security/Privacy Owner | Pending |
| GAP-018 — Resource Ownership & Authorization Coverage | IAM / Tenant Isolation | `FR-IAM-01`–`03`, `FR-ING-01`, all Dashboard/Replay FRs, `INV-06`, Tenant Isolation NFR | Every operation must stay within authenticated Organization; roles exist. | No ownership graph or resource-level authorization coverage for Projects, Sources, Destinations, Rules, Events, Deliveries, Attempts and API Keys. | Tenant data disclosure or cross-tenant mutation; blocks secure API design. | Critical | Define authorization for every resource/action and every ingress path. | A) Organization-level only. B) Organization + Project-level membership. C) Role-specific action matrix. | Build a complete resource/action authorization matrix and test both read and write cross-tenant denial; use GAP-003/004 decisions. | Included in MVP | Proposed | Security Owner + Product Owner | Pending |
| GAP-019 — Key Lifecycle & Signing Contract | Security / Credential Lifecycle | `FR-IAM-03`, `FR-ING-04`, `FR-DEL-01`, Security NFR, `INV-07` | API Keys can be created/revoked; HMAC source and destination signing exist. | No one-time secret display, key identifiers, rotation overlap, revocation propagation, expiry, versioning, algorithm/encoding or audit contract. | Credential compromise and rotation can cause outages or untraceable verification. | High | Define separate API-key and HMAC-secret lifecycle. | A) Manual revoke/recreate. B) Versioned overlapping rotation. C) Expiring managed credentials. | Use identifiable, versioned credentials with rotation overlap and immediate revocation semantics; exact lifecycle and secret storage must align with GAP-001. | Included in MVP | Proposed | Security Owner | Pending |
| GAP-020 — Delivery Ordering & Configuration Snapshot Semantics | Consistency / Temporal Behavior | `FR-ROU-01`–`03`, `FR-DEL-*`, `FR-RET-*`, `FR-RPL-*`, `INV-03`–`05` | Delivery history and replay exist; routing rules and destinations can be changed. | No rule for whether in-flight/retried/replayed events use current or original destination URL, headers, signing key or routing configuration. | A change can redirect old events or invalidate retries; security and audit ambiguity. | Medium | Define effective configuration version for each Delivery and Replay. | A) Always current configuration. B) Snapshot at Delivery creation. C) Snapshot at event acceptance. | Snapshot the effective destination/routing configuration for each created Delivery; define key rotation compatibility separately. Replay semantics require explicit policy. | Included in MVP | Proposed | Technical Lead + Product Owner | Pending |

## 11. Cross-Requirement Traceability Matrix

| Source requirement(s) | Related gap(s) | Design / delivery stage affected |
|---|---|---|
| `FR-ING-01`; MVP Projects + Sources | GAP-004, GAP-018 | Domain model, DB, API, authorization |
| `FR-ING-02`–`03` | GAP-006, GAP-008, GAP-013, GAP-017 | Ingestion contract, data model, privacy |
| `FR-ING-04`; `FR-DEL-01`; `FR-IAM-03`; `INV-07`; Security NFR | GAP-001, GAP-019 | Security design, key lifecycle, ingestion/delivery |
| `FR-ING-05`; Rate Limiting NFR | GAP-009, GAP-013 | API contract, validation, capacity |
| `FR-ING-06`; `INV-01`; Reliability/Recovery NFR; Outbox MVP row | GAP-015 | Ingestion architecture, persistence and recovery |
| `FR-ROU-01`–`03`; `INV-03` | GAP-004, GAP-007, GAP-014, GAP-020 | Routing model, destination security, delivery lifecycle |
| `FR-DEL-02`–`04`; `INV-04` | GAP-007, GAP-008, GAP-010, GAP-011, GAP-017, GAP-020 | Delivery state, attempts, timeout, telemetry |
| `FR-RET-01`–`04`; `INV-08` | GAP-010, GAP-011, GAP-012 | Retry policy, DLQ, recovery |
| `FR-RPL-01`–`03`; `INV-05` | GAP-006, GAP-012, GAP-020 | Replay API, audit, duplicate handling |
| `FR-IAM-01`–`03`; US-06 | GAP-001, GAP-002, GAP-003, GAP-018, GAP-019 | IAM, credentials, invitation scope |
| `FR-DSH-01`–`03`; US-03, US-05 | GAP-003, GAP-008, GAP-016, GAP-017, GAP-018 | Dashboard metrics, data access, privacy |
| `INV-02`; Delivery Guarantee / Idempotency NFR | GAP-005, GAP-006, GAP-007 | Event semantics and consumer contract |
| `INV-06`; Tenant Isolation NFR | GAP-003, GAP-004, GAP-018 | Authorization, DB access patterns, security tests |
| `INV-04`–`05`; Observability NFR | GAP-008, GAP-012, GAP-016, GAP-017, GAP-020 | History, retention, replay, audit visibility |
| Scalability / Rate Limiting NFR | GAP-009, GAP-011 | Capacity, worker limits, load tests |
| US-01–US-06 | GAP-002, GAP-003, GAP-004, GAP-007, GAP-012, GAP-016, GAP-018 | Product flows, acceptance criteria, RBAC |

### Invariant-specific consistency conclusions

- `INV-01`: supported in principle by `FR-ING-06`; exact atomic commit and failure behavior remain underspecified.
- `INV-02`: does not imply event ordering or duplicate prevention; the PRD must avoid suggesting otherwise.
- `INV-03`: requires independent per-Destination Delivery status even when a single Event fans out.
- `INV-04` and `INV-05`: their append-only/history intent is consistent, but retention, access, replay linkage and immutable fields remain open.
- `INV-06`: stated as an absolute rule but not yet implementable as a verifiable authorization contract.
- `INV-07`: conflicts with HMAC secret usage; this is a genuine source contradiction, not an implementation preference.
- `INV-08`: requires explicit attempt limits and failure classification before “exhausted” is testable.

## 12. Decision Recommendations — Trade-offs and Required Approvals

### 12.1 GAP-001 — Separate API Key Hashing from HMAC Secret Protection

- **Problem:** API key authentication can compare a presented key against a stored one-way digest. HMAC signing/verification needs access to the shared key material (or a protected cryptographic operation that uses it). A one-way digest cannot be reversed to compute a new HMAC.
- **Option A — Hash API Keys; encrypt HMAC secrets:** supports local signing/verification. Use authenticated encryption and envelope-key management; restrict decryption to the signing/verification component; log access and rotate keys. Risk: application/key-management compromise can expose secrets.
- **Option B — KMS/HSM-backed MAC operations:** secret may remain non-exportable and the application asks a key service to compute/verify MACs. Stronger key isolation, but introduces service dependency, latency, cost and operational complexity; verify that the chosen service supports the required HMAC operation and workload.
- **Option C — Remove HMAC:** avoids retrievable shared secrets but contradicts the explicit MVP scope and FRs; not recommended without a product scope change.
- **Recommendation:** A is a pragmatic MVP baseline; B may be selected if the deployment environment supports it without disproportionate complexity. Keep API Keys hashed. Amend `INV-07` only with explicit approval so it says secrets are never stored in plaintext, API Keys are one-way hashed, and HMAC secrets are encrypted/protected or held by a managed cryptographic service.
- **MVP impact:** HMAC for sources and destinations remains Included in MVP; secure secret storage is a prerequisite.
- **Approver:** Security Owner for control design; Product Owner for approving the invariant wording/scope.
- **Update after approval:** PRD §6, `INV-07`, `FR-ING-04`, `FR-DEL-01`, secret lifecycle/security requirements and later Security Design.

### 12.2 GAP-002 / GAP-003 / GAP-004 — Membership, RBAC and Project Boundaries

- **Problem:** the product has Organizations, Projects and four roles, but no resource ownership graph or permission matrix; invitations appear only in US-06.
- **Options:** organization-wide roles; project-scoped membership; or a hybrid model. Invitations can be MVP, deferred, or unsupported.
- **Recommendation:** define the smallest Organization → Project boundary needed for the explicitly included Project/Sources/ingestion workflow; specify where Destinations and Routing Rules belong; define an explicit role/action matrix. Defer invitations unless pilot onboarding makes them essential, and do not silently claim US-06 is implemented in MVP.
- **Trade-offs:** organization-only RBAC is simpler but less granular; project-level membership improves delegation but expands IAM complexity. Deferring invitations reduces scope but requires an agreed onboarding path.
- **MVP impact:** Projects and basic RBAC remain Included; invitation lifecycle is proposed Deferred.
- **Approver:** Product Owner for membership/scope; Security Owner for least privilege; Technical Lead for feasibility.
- **Update after approval:** PRD §§5.6, 8, 10; `FR-IAM-*`; Project/Sources/Destination ownership requirements; later authorization and data model work.

### 12.3 GAP-005 / GAP-006 / GAP-007 — Ordering, Deduplication and Fan-out

- **Problem:** at-least-once allows duplicates and does not guarantee order. The problem statement mentions late events, but no ordering contract exists. Multi-destination routing needs independent delivery state.
- **Ordering options:** no guarantee (simplest/highest concurrency); per Source (simpler ordering key but can cause head-of-line blocking); per aggregate/business key (better concurrency but requires a trustworthy key and partition strategy).
- **Deduplication options:** provider event ID scoped to Source; explicit customer idempotency key; or no platform-level suppression with stable IDs and consumer-side idempotency. Deduplication has storage/retention and false-collision trade-offs.
- **Fan-out options:** one Delivery per unique matched Destination; one per matching rule; or first-match semantics. Only the first naturally aligns with `INV-03`'s per-Destination Delivery statement, but must be approved.
- **Recommendation:** no ordering guarantee for MVP unless a validated pilot use case makes it essential; explicitly document at-least-once and possible duplicates. Define stable platform IDs and a deduplication contract before implementation. Create one independent Delivery per unique matched Destination, with explicit routing-rule precedence and no-match behavior.
- **MVP impact:** routing and delivery remain Included; ordering guarantee is proposed Deferred; deduplication semantics are part of MVP reliability clarification.
- **Approver:** Product Owner for customer promise; Technical Lead for semantics.
- **Update after approval:** PRD §§2, 5.1–5.5, 6, 9; event/delivery lifecycle requirements; customer-facing docs.

### 12.4 GAP-008 / GAP-017 / GAP-020 — Retention, Privacy and Configuration History

- **Problem:** raw payload and headers are stored and attempts are append-only, but indefinite retention is not specified and can conflict with privacy, storage cost and replay needs.
- **Options:** fixed bounded retention per data class; customer-configurable retention; or indefinite retention. Redaction can occur at ingestion, telemetry export, display, or multiple layers.
- **Recommendation:** establish bounded retention defaults for payloads, headers, attempts, logs and dedupe records; define deletion/anonymization, backup expiry and access restrictions. Never place secrets in logs. Snapshot effective routing/destination configuration at Delivery creation so later edits do not silently rewrite the meaning of historical work; separately define signing-key rotation behavior.
- **Trade-offs:** longer retention improves replay/audit but increases storage, exposure and deletion complexity; shorter retention limits recovery windows.
- **MVP impact:** operational retention and redaction rules are required before launch; customer-configurable retention can be deferred if the product owner approves a fixed default.
- **Approver:** Product Owner and Security/Privacy Owner.
- **Update after approval:** PRD §§5.1, 5.3, 5.5, 6, 9; data handling and operational requirements.

### 12.5 GAP-009 / GAP-010 / GAP-011 / GAP-012 / GAP-015 — Limits, Failure, Retry and Recovery

- **Problem:** the product promises reliable acceptance and managed retries without defining resource limits, retry classification, numeric policy or recovery behavior.
- **Options:** conservative global MVP defaults vs per-Project/per-Destination configuration; retry all errors vs transient-only policy; fixed vs configurable limits.
- **Recommendation:** choose conservative global MVP limits and retry defaults after capacity and failure testing; distinguish transient network/server/rate-limit failures from permanent configuration/client failures; explicitly handle `429` and `Retry-After`; cap exponential backoff and attempts; move exhausted deliveries to DLQ; make replay manual and permissioned. For ingestion, persist Event + Outbox intent atomically before `2xx`; return an appropriate failure when durable persistence cannot be confirmed.
- **Trade-offs:** aggressive retries improve eventual delivery under transient outages but can overload a destination; conservative limits protect the platform but may reject legitimate bursts. Project-level policy increases flexibility and configuration complexity.
- **MVP impact:** global defaults, retry classification, DLQ transition and recovery are MVP requirements; per-Project customization is Deferred per `FR-RET-02` wording.
- **Approver:** Technical Lead for failure/recovery behavior; Product Owner for customer-facing limits and trade-offs.
- **Update after approval:** PRD §§5.1, 5.3–5.5, 6, 9, 10; acceptance criteria and later failure/recovery policy.

### 12.6 GAP-014 / GAP-016 / GAP-018 / GAP-019 — Destination Safety, Dashboard and Credentials

- **Problem:** URL syntax validation does not prevent SSRF; dashboard metrics are not defined; tenant authorization is not testable; key lifecycle is incomplete.
- **Recommendation:** specify connection-time destination safety (including DNS resolution/revalidation, private/reserved IP blocking and redirect policy); define dashboard metric formulas and replay counting; map every resource/action to roles and Organization/Project scope; define credential identifiers, rotation overlap, revocation and one-time secret display.
- **MVP impact:** these are necessary to deliver safe HTTP destinations, trustworthy monitoring and secure access; retain within the relevant MVP features.
- **Approver:** Security Owner for URL and key controls; Product Owner for dashboard/role behavior; Technical Lead for operational feasibility.
- **Update after approval:** PRD §§5.2–5.7, 6, 8–10; later security and API contracts.

## 13. Prioritized Open Decisions

The following is the minimum decision gate before the affected design activities. `Pending` is intentional; dates are not fabricated.

| Priority | Gap(s) | Required decision before | Owner role(s) | Resolution date |
|---|---|---|---|---|
| P0 — Critical | GAP-001 | Security Design, secret model, signature implementation | Security Owner + Product Owner | Pending |
| P0 — Critical | GAP-003, GAP-004, GAP-018 | API Design, DB Design, Tenant Isolation Design | Product Owner + Security Owner + Technical Lead | Pending |
| P0 — Critical | GAP-006, GAP-007 | Ingestion/Delivery semantics and data model | Product Owner + Technical Lead | Pending |
| P0 — Critical | GAP-008, GAP-017 | Data model, privacy/security design, retention and logging | Product Owner + Security/Privacy Owner | Pending |
| P0 — Critical | GAP-010, GAP-015 | Delivery Architecture, Ingestion Architecture, Recovery | Technical Lead | Pending |
| P1 — High | GAP-002 | MVP scope / IAM acceptance criteria | Product Owner | Pending |
| P1 — High | GAP-005 | Delivery architecture and customer-facing guarantee | Product Owner + Technical Lead | Pending |
| P1 — High | GAP-009, GAP-011 | API limits, capacity and retry configuration | Product Owner + Technical Lead | Pending |
| P1 — High | GAP-012, GAP-013, GAP-014, GAP-019 | API, replay, ingestion and security acceptance criteria | Technical Lead + Security Owner | Pending |
| P2 — Medium | GAP-016, GAP-020 | Dashboard and configuration versioning contracts | Product Owner + Technical Lead | Pending |

**Design gate:** API Design must not finalize resource endpoints/authorization until GAP-003/004/018 are resolved. Database Design must not finalize tenant/resource relationships, idempotency storage, retention or delivery history until GAP-004/006/007/008/020 are resolved. Security Design must not proceed past assumptions on HMAC and destination URL safety until GAP-001/014/019 are resolved. Delivery Architecture must not fix concurrency/retry state transitions until GAP-005/007/010/011/012/015 are resolved.

## 14. Decision Ownership & Change Control

| Decision area | Accountable role | Required consultation |
|---|---|---|
| Product scope, target customer promise, invitations, ordering guarantee, retention defaults, customer-visible limits | Product Owner | Technical Lead; Security/Privacy Owner where relevant |
| Technical semantics, retry classification, Outbox/recovery contract, delivery lifecycle, capacity-derived defaults | Technical Lead | Product Owner; Security Owner where relevant |
| HMAC secret handling, destination URL safety, tenant isolation controls, credential lifecycle, redaction | Security Owner | Technical Lead; Product Owner |
| Privacy and deletion policy | Product Owner / Privacy Owner (role assignment to be confirmed) | Security Owner; Technical Lead |

No named individual was supplied for these roles. Role ownership is a routing recommendation, not an assertion that a particular person has accepted accountability. Record actual approver and date only when a decision is made.

## 15. T-002 Closure Assessment

| Acceptance criterion | Result | Evidence / remaining work |
|---|---|---|
| Review all FR groups | Pass for inventory and audit coverage | All 26 IDs across `FR-ING`, `FR-ROU`, `FR-DEL`, `FR-RET`, `FR-RPL`, `FR-IAM`, `FR-DSH` are listed and assessed in §5. |
| Review all NFR domains | Pass for inventory and audit coverage | All 9 source domains listed and assessed in §§3.2 and 6. |
| Review all User Stories | Pass for inventory and audit coverage | All 6 source stories listed and assessed in §§3.3 and 7. |
| Review `INV-01`–`INV-08` | Pass for inventory and audit coverage | All 8 invariants assessed in §§3.4 and 8. |
| Review complete MVP / Deferred / Out of Scope | Pass for source inventory | All 8 paired MVP rows and all 4 Out of Scope boundaries preserved in §§3.5 and 9. |
| Every identified gap has a scope classification | Pass as proposed classification | Each of the 20 gaps has one of the three allowed classifications. These are recommendations, not approvals. |
| Every decision has an owner role and resolution date/status | Pass for register completeness | Owner role present; `Resolution Date` is `Pending`; status is `Proposed`. |
| No critical unknown remains before design | **Fail — open** | Critical gaps GAP-001, GAP-003, GAP-004, GAP-006, GAP-008, GAP-010, GAP-014, GAP-015, and GAP-018 require decisions (9 Critical entries). |
| Repository and existing docs inspected | **Not verified** | No Webhooks Platform repository was accessible through the connected GitHub account; only unrelated `loobies-backend` was visible. |
| Human decisions approved | **Not complete** | No Product Owner / Technical Lead / Security Owner approvals were supplied. |

### Final status

**T-002: Audit work product prepared; task closure criteria not met.** The source inventory and gap analysis are complete against the supplied PRD, but the acceptance criterion “no critical unknown before design” is not satisfied. The Product Owner and relevant role owners must resolve the P0 decisions and the approved decisions must be reflected in the requirements baseline before T-002 can be marked `Done`.

## 16. Source References

- Project Requirements Document v1.0 — §1 Overview; §2 Problem Statement; §3 Target Users; §4 Business Goals; §5.1–5.7 Functional Requirements; §6 NFR; §7 Core Features; §8 User Stories; §9 Invariants; §10 MVP Scope; §11 Out of Scope.
- `Webhooks_Project_Task_Plan.md` — §0 planning rules, preliminary technical assumptions and initial ambiguity list; T-001 and T-002 cards; later traceability matrix and Definition of Done.
- Related Charter: [`project-charter.md`](project-charter.md).
