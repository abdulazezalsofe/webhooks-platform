# Webhooks Platform --- MVP Scope & Out of Scope

  -----------------------------------------------------------------------
  Field                               Value
  ----------------------------------- -----------------------------------
  Document                            MVP Scope

  Version                             1.0 --- Proposed Baseline

  Requirements Baseline               Project Requirements Document v1.0
                                      --- December 2026

  Related Documents                   `project-charter.md`,
                                      `requirements-gaps.md`

  Task Reference                      T-003

  Status                              Proposed --- Approval Pending

  Prepared                            2026-12-14
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 1. Purpose

This document establishes the boundaries of the first usable release of
the Webhooks Platform.

Its purpose is to:

-   Define exactly what will be delivered in the MVP.
-   Identify features explicitly deferred to future releases.
-   Establish hard product boundaries.
-   Prevent uncontrolled scope expansion.
-   Provide traceability between development tasks and approved
    requirements.
-   Ensure that operational capabilities required for a safe MVP release
    are not mistaken for optional product enhancements.

The MVP focuses on delivering a reliable, secure, and usable HTTP
webhook infrastructure platform for pilot customers.

The objective is to validate the product's core value, not to reproduce
the feature breadth of mature infrastructure platforms.

## 2. Scope Classification

Every proposed capability must belong to one of these categories:

  -----------------------------------------------------------------------
  Classification                      Meaning
  -----------------------------------------------------------------------
  In Scope                            Included in the MVP delivery
                                      commitment, subject to approved
                                      requirements and acceptance
                                      criteria.

  Deferred                            Not included in the MVP. May be
                                      reconsidered in a future release
                                      through an explicit decision.

  Out of Scope                        Outside the current product
                                      boundary. Requires an explicit
                                      product scope change to reconsider.
  -----------------------------------------------------------------------

A feature appearing in a User Story does not automatically make it an
approved MVP commitment.

## 3. MVP --- In Scope

### 3.1 Identity, Organization & Access Control

-   User registration.
-   Organization creation.
-   Basic Organization membership.
-   Basic RBAC with Owner, Admin, Developer, and Viewer roles.
-   Organization-level tenant isolation.
-   Explicit authorization rules for supported resources and operations.

**Constraints:**
- Enterprise SSO is excluded from MVP.
- Organization invitation lifecycle is proposed for deferral pending Product Owner approval.
- The permission matrix must be explicitly defined before API and database design is finalized.

### 3.2 Projects, Sources & Ingestion

-   Basic Project management.
-   Source creation and management.
-   Unique HTTP ingestion endpoints.
-   HTTP POST event ingestion.
-   JSON payload validation.
-   Relevant request metadata capture.
-   Source authentication and HMAC signature verification.
-   Request validation and rejection of invalid or oversized requests.

**Constraints:**
- HTTP is the supported ingestion protocol.
- Packaged integrations for dozens of providers are deferred.
- Project ownership and resource boundaries must be explicitly defined.

### 3.3 Durable Event Persistence

-   Durable event storage.
-   Transactional Outbox-based dispatch intent.
-   Atomic persistence of Event and Outbox Record.
-   A successful HTTP 2xx response only after durable persistence is confirmed.
-   Reliable asynchronous dispatch and recovery.

**Core invariant:**

An event must never be acknowledged as accepted before its durable
persistence is confirmed.

PostgreSQL is the proposed durable source of truth. A queue is a
processing and distribution mechanism, not the sole evidence of event
acceptance.

### 3.4 Destinations & Routing

-   Destination creation and management.
-   HTTP destinations.
-   Basic Event Type routing rules.
-   Enable/disable routing rules.
-   Routing to one or multiple destinations.
-   Destination URL validation and security controls.

**Constraints:**
- Each Delivery belongs to one Destination.
- Delivery outcomes are independent across destinations.
- Basic routing is included; a general-purpose Workflow Engine is not.
- Destination security must include appropriate SSRF protection.

### 3.5 Delivery & Retry

-   HTTP event delivery.
-   Delivery lifecycle tracking.
-   Delivery attempt history.
-   Exponential Backoff with Jitter.
-   Maximum retry attempts.
-   Configurable delivery timeout policy through documented MVP defaults.
-   Retryable and non-retryable failure classification.
-   Appropriate handling of HTTP 429 and Retry-After.
-   Independent delivery outcomes per Destination.

**Constraints:**
- MVP uses a documented global retry policy.
- Advanced per-Project retry customization is deferred.
- Delivery guarantee is At-least-once, not Exactly-once.
- Duplicate deliveries are possible.
- No event ordering guarantee is promised in MVP unless an approved product decision changes this boundary.

### 3.6 Dead Letter Queue & Replay

-   Automatic transition of exhausted deliveries to DLQ.
-   Visibility into failed deliveries.
-   Manual replay of eligible deliveries.
-   Replay authorization.
-   Replay audit information.
-   New Delivery creation for each replay.
-   Preservation of historical Delivery and Attempt records.

**Core invariant:**

Replay must not overwrite the original Delivery history.

DLQ deliveries must not be automatically retried after entering their
terminal state.

### 3.7 API Keys & HMAC Security

-   API Key creation and revocation.
-   API Key authentication.
-   One-way hashing of API Keys.
-   HMAC signing and verification for sources and destinations.
-   Protected storage of HMAC secrets.
-   Credential identification and lifecycle management.
-   Secret rotation and revocation controls.

**Security constraint:**

API Keys and HMAC secrets require different storage strategies.

API Keys should be stored as one-way hashes. HMAC secrets require
authenticated encryption or an appropriate protected cryptographic
service.

This requires explicit approval of the proposed amendment to INV-07.

### 3.8 Basic Event Dashboard

-   Event counts.
-   Successful and failed delivery visibility.
-   Delivery success ratio.
-   Event search and filtering.
-   Delivery status.
-   Delivery attempt history.
-   DLQ visibility.
-   Basic operational event monitoring.

Dashboard metrics must have explicitly defined formulas and time
windows.

------------------------------------------------------------------------

## 4. Operational Requirements Required for MVP Release

The following are not optional product enhancements. They are supporting
engineering requirements necessary to operate the included capabilities
safely.

### 4.1 Reliability & Recovery

-   Database backup and recovery procedures.
-   Transactional Outbox recovery.
-   Worker failure recovery.
-   Queue and database outage handling.
-   Safe handling of stalled or abandoned work.
-   Documented failure and recovery behavior.

### 4.2 Security

-   Tenant isolation enforcement.
-   Resource-level authorization.
-   Destination URL security and SSRF prevention.
-   HMAC secret protection.
-   Credential rotation and revocation.
-   Sensitive data redaction.
-   Secure handling of customer payloads and headers.

### 4.3 Data Governance

-   Defined retention periods.
-   Data deletion and anonymization policy.
-   Backup retention policy.
-   Payload and header access controls.
-   Audit history protection.

### 4.4 Capacity & Operations

-   Documented request size limits.
-   Rate limiting.
-   Retry and concurrency limits.
-   Basic health checks.
-   Structured logging.
-   Metrics and error monitoring.
-   Operational recovery documentation.

Numeric limits and operational targets must be established through
approved requirements and capacity testing. They must not be invented
merely to complete this document.

------------------------------------------------------------------------

## 5. Deferred --- Not Included in MVP

The following capabilities are explicitly deferred.

  -----------------------------------------------------------------------
  Capability                          Reason for Deferral
  -----------------------------------------------------------------------
  Multi-region Delivery               Adds substantial deployment,
                                      consistency, and recovery
                                      complexity.

  Enterprise SSO                      Not necessary to validate the core
                                      product with initial pilot
                                      customers.

  Custom Workflow Engine              Basic routing satisfies the current
                                      product requirement.

  Advanced Payload Transformations    Adds processing and configuration
                                      complexity.

  Dozens of Ready-made Provider       Generic HTTP ingestion is
  Integrations                        sufficient for the initial product
                                      boundary.

  AI-based Event Routing              No validated MVP requirement
                                      justifies AI-driven routing.

  Complex Multi-tier Billing          Usage-based pricing is a future
                                      business direction, not an MVP
                                      billing commitment.

  Kafka                               No current requirement establishes
                                      Kafka as necessary.

  Full Microservices Architecture     No current requirement justifies
                                      the operational and
                                      distributed-system complexity.

  Organization Invitation Lifecycle   Proposed deferral; requires
                                      explicit Product Owner approval and
                                      an agreed initial membership
                                      provisioning path.

  Event Ordering Guarantees           No ordering guarantee is promised
                                      in MVP; reconsider only if pilot
                                      requirements justify it.

  Per-Project Retry Customization     MVP uses global retry defaults.

  Customer-configurable Retention     A bounded default retention policy
                                      is required; configurable retention
                                      may be deferred.
  -----------------------------------------------------------------------

**Important:** Deferred means not part of the current release
commitment. It does not mean the capability is permanently prohibited.

------------------------------------------------------------------------

## 6. Explicit Out of Scope

The following are outside the current product boundary:

1.  End-customer-facing portals for the customers of platform users.
2.  Non-HTTP delivery protocols, including gRPC and WebSockets.
3.  Hosting or executing customer-supplied code.
4.  Contractual MVP Service Level Agreements.

These boundaries must not be expanded implicitly through implementation
tasks.

Internal reliability targets, monitoring, and recovery procedures remain
necessary even though contractual SLAs are excluded.

------------------------------------------------------------------------

## 7. Architectural Constraints

The MVP does not mandate a complex distributed architecture.

The architectural direction must follow actual product and operational
requirements.

The following constraints apply:

-   Prefer a Modular Monolith unless measurable requirements justify
    separation.
-   PostgreSQL remains the durable source of truth for accepted events.
-   Transactional Outbox protects durable asynchronous dispatch.
-   Queue infrastructure must not replace durable event persistence.
-   Delivery processing must support independent Destination lifecycles.
-   Tenant isolation must apply across APIs, database access, background
    jobs, and operational workflows.
-   Security and recovery requirements must be considered across the
    complete event lifecycle.

Technology selections remain subject to their corresponding Architecture
Decision Records.

Kafka, Redis, BullMQ, and Microservices must not be introduced merely
because they are familiar or popular technologies.

------------------------------------------------------------------------

## 8. Scope Change Control

After this document is approved, any request to introduce a new feature
or expand an existing capability must follow a Change Request process.

Every Change Request must include:

1.  Business justification.
2.  Expected customer value.
3.  Functional requirements affected.
4.  Architectural and technical impact.
5.  Security and reliability impact.
6.  Development effort and schedule impact.
7.  Dependencies and implementation risks.
8.  Recommendation: Approve, Defer, or Reject.

Changes affecting product scope require Product Owner approval.

Changes affecting architecture, reliability, or technical feasibility
require Technical Lead review.

Changes affecting security require Security Owner review.

Approved changes must update the relevant requirements, this scope
document, and affected task cards.

No feature should enter implementation solely because it was suggested
during development.

------------------------------------------------------------------------

## 9. Development Task Traceability

Every subsequent development task must reference at least one of:

-   An approved Functional Requirement.
-   An approved Non-Functional Requirement.
-   A Business Invariant.
-   An approved Architecture Decision Record.
-   An operational requirement necessary to release or safely operate an
    included MVP capability.

Each task must identify:

  -----------------------------------------------------------------------
  Field                               Requirement
  -----------------------------------------------------------------------
  Task ID                             Unique task identifier.

  Scope Reference                     Related FR, NFR, INV, ADR, or
                                      operational requirement.

  Expected Outcome                    What the task must deliver.

  Acceptance Criteria                 Observable conditions for
                                      completion.

  Dependencies                        Other tasks or decisions required
                                      first.

  Scope Status                        In Scope / Deferred / Out of Scope.
  -----------------------------------------------------------------------

Tasks without a valid scope justification must not enter the Ready
state.

------------------------------------------------------------------------

## 10. Open Decisions & Approval Dependencies

The following decisions remain unresolved in the T-002 audit:

  -----------------------------------------------------------------------
  Gap                     Decision Required       Owner
  ----------------------- ----------------------- -----------------------
  GAP-001                 HMAC secret protection  Security Owner +
                          and INV-07 amendment    Product Owner

  GAP-003                 RBAC permission matrix  Product Owner +
                                                  Security Owner

  GAP-004                 Project and resource    Product Owner +
                          boundaries              Technical Lead

  GAP-006                 Idempotency and         Product Owner +
                          duplicate detection     Technical Lead
                          contract

  GAP-008                 Retention, deletion,    Product Owner +
                          and privacy policy      Security/Privacy Owner

  GAP-010                 Retryable and           Technical Lead
                          non-retryable failure
                          taxonomy

  GAP-014                 Destination URL         Security Owner +
                          security policy         Technical Lead

  GAP-015                 Durable acceptance and  Technical Lead
                          Outbox recovery
                          contract

  GAP-018                 Resource ownership and  Security Owner +
                          authorization coverage  Product Owner
  -----------------------------------------------------------------------

All recommendations remain Proposed until the appropriate owners approve
them.

This document does not claim that T-002 has been closed or that
unresolved security and domain decisions have been approved.

------------------------------------------------------------------------

## 11. Acceptance Criteria --- T-003

T-003 can be considered complete when:

-   [ ] All eight original Included MVP capabilities are represented.
-   [ ] All Deferred capabilities are explicitly documented.
-   [ ] All four original Out of Scope boundaries are preserved.
-   [ ] Multi-region, Enterprise SSO, Workflow Engine, AI Routing, and
    Kafka/Full Microservices are explicitly excluded from MVP.
-   [ ] Operational requirements necessary for MVP release are
    documented.
-   [ ] Open T-002 decisions are clearly identified and not presented as
    approved.
-   [ ] Every subsequent task has a traceable scope justification.
-   [ ] Change Request rules are established.
-   [ ] Product Owner approval is recorded.
-   [ ] Relevant Technical Lead and Security Owner decisions are
    recorded.

**Task Status:** Prepared --- Pending Review and Approval.

**Final Principle:**

The MVP should deliver the smallest reliable and secure product that
validates the core business value.

Engineering complexity is not a measure of product success. Every
capability must justify its existence through a requirement, an
operational necessity, or an explicitly approved decision.


-------------------------------------------------------------------------------------------|
# Engineering Decisions for Open Requirements Gaps — Webhooks Platform

| Field | Value |
|---|---|
| Project | Webhooks Platform |
| Reference | T-002 — Requirements Gaps & Consistency Audit |
| Related Document | MVP Scope & Out of Scope |
| Document Type | Engineering Decisions |
| Status | Proposed — Pending Approval |
| Date | 2026-12-14 |

## 1. Purpose

This document establishes the proposed engineering decisions required to resolve the nine open gaps identified during the Requirements Audit and establish the security, architectural, and operational foundations of the Webhooks Platform.

These decisions aim to:

- Protect sensitive data and cryptographic secrets.
- Define organization, project, and resource ownership boundaries.
- Establish consistent authentication and authorization mechanisms.
- Ensure reliable event ingestion, processing, and delivery.
- Prevent event loss and handle duplicate requests safely.
- Standardize retry policies and failure handling.
- Protect the platform against security vulnerabilities.
- Define data retention, deletion, and privacy policies.

All decisions in this document are proposed engineering recommendations and remain subject to approval by the appropriate stakeholders.

---

## GAP-001 — HMAC Secret Protection

**Decision:**

Adopt reversible authenticated encryption for HMAC Secrets using AES-256-GCM.

**Implementation Rules:**

1. Generate secrets using a Cryptographically Secure Random Number Generator.
2. Display the secret to the user only once upon creation.
3. Store secrets in encrypted form, never as plaintext.
4. Keep master encryption keys outside PostgreSQL using a Secret Manager or KMS where available.
5. Store encryption key versions to support key rotation.
6. Support secret rotation and revocation.
7. Prevent secrets from appearing in application logs, exceptions, and audit logs.

**Credential Storage Strategy:**

- API Keys: One-way hashing.
- HMAC Secrets: Authenticated Encryption.

**Rationale:** The platform must recover the original HMAC Secret to generate and verify signatures, whereas an API Key only needs to be verified.

---

## GAP-003 — RBAC Permission Matrix

**Decision:**

Adopt Role-Based Access Control (RBAC) with four organization-level roles:

- Owner
- Admin
- Developer
- Viewer

**Proposed Permission Matrix:**

| Operation | Owner | Admin | Developer | Viewer |
|---|---|---|---|---|
| View Resources | Yes | Yes | Yes | Yes |
| Manage Organization Members | Yes | Yes* | No | No |
| Change Member Roles | Yes | Yes* | No | No |
| Manage Projects | Yes | Yes | Yes | No |
| Manage Sources | Yes | Yes | Yes | No |
| Ingest Events | Yes | Yes | Yes | No |
| Manage Destinations | Yes | Yes | Yes | No |
| Manage Routing Rules | Yes | Yes | Yes | No |
| View Deliveries | Yes | Yes | Yes | Yes |
| Replay Deliveries | Yes | Yes | Yes | No |
| Manage API Keys | Yes | Yes | Yes* | No |
| Manage Billing | Yes | No | No | No |
| Delete Organization | Yes | No | No | No |

*Additional restrictions:*

- Admins cannot delete Owners, change their roles, or promote themselves.
- Admins cannot delete an Organization or transfer its ownership.
- Developers may manage project-scoped API Keys for authorized projects but cannot manage organization-level administrative credentials.
- No user may grant themselves elevated privileges.

**Additional Rules:**

1. Every Organization must have at least one Owner.
2. The last Owner cannot be removed.
3. Authorization must be enforced by the Backend, not merely the Frontend.
4. Organization Membership and Resource Ownership must be validated during operations.
5. Sensitive operations must pass through explicit Authorization Policies.

**Rationale:** Separate responsibilities, enforce least privilege, and prevent unauthorized access.

---

## GAP-004 — Project & Resource Boundaries

**Decision:**

Establish Organization as the primary ownership and isolation boundary (Tenant Boundary), and Project as the logical resource boundary within an Organization.

**Resource Ownership:**

| Resource | Owner |
|---|---|
| Organization | Organization |
| Member | Organization |
| Project | Organization |
| Source | Project |
| Destination | Project |
| Routing Rule | Project |
| Event | Project + Source |
| Delivery | Project + Destination |
| Delivery Attempt | Delivery |

**Implementation Rules:**

1. Every Project belongs to exactly one Organization.
2. Every Source, Destination, and Routing Rule belongs to exactly one Project.
3. Cross-Project resource relationships are not permitted in the MVP.
4. Every Delivery must reference a Destination within the same Project.
5. Access to resources belonging to another Organization is prohibited.
6. Enforce ownership and relationships through Foreign Keys and Database Constraints wherever possible.

**Rationale:** Establish clear ownership boundaries, prevent cross-tenant data leakage, and simplify the Domain Model and authorization logic.

---

## GAP-006 — Idempotency & Duplicate Detection

**Decision:**

Adopt Idempotency Keys for event ingestion while maintaining At-least-once delivery semantics.

**Ingestion Rules:**

1. Support an `Idempotency-Key` HTTP header during event ingestion.
2. Scope each key to its Source.
3. A new key creates a new Event.
4. Reusing an existing key with an identical Payload returns the previous acceptance result without creating another Event.
5. Reusing the same key with a different Payload returns HTTP 409 Conflict.
6. Adopt an initial 24-hour Idempotency retention window.
7. Enforce uniqueness using PostgreSQL Unique Constraints.
8. Store a Payload Hash to verify request consistency.

**Delivery Rules:**

- Every Delivery receives a stable identifier.
- The Delivery ID remains unchanged across its retry attempts.
- Event ID and Delivery ID may be included in outbound webhook headers.
- The platform does not guarantee Exactly-once Delivery.
- Idempotent Processing is the responsibility of the receiving system.

**Rationale:** Safely handle retried ingestion requests caused by network failures or lost responses without incorrectly treating distinct events with identical payloads as duplicates.

---

## GAP-008 — Retention, Deletion & Privacy

**Decision:**

Adopt an explicit data retention and deletion policy, supported by Data Minimization and sensitive-data protection.

**Proposed MVP Retention Defaults:**

| Data Type | Retention Period |
|---|---|
| Event Payload | 30 days |
| Delivery Request/Response Bodies | 30 days |
| Delivery Attempt Metadata | 90 days |
| Event Metadata | 90 days |
| Audit Logs | 90 days |
| Idempotency Records | 24 hours |
| Database Backups | 35 days |

These are initial proposed defaults and require Product Owner approval and review against applicable privacy and legal requirements.

**Deletion & Privacy Rules:**

1. Deleting a Payload does not necessarily require deleting its Event Metadata.
2. Implement progressive deletion through Background Jobs.
3. Delete Organization data according to a defined deletion policy.
4. Retain required audit records within their approved retention periods.
5. Apply an independent lifecycle policy to database backups.
6. Redact sensitive information from application logs.
7. Do not store Authorization headers, Cookies, API Keys, or HMAC Secrets in ordinary logs.
8. Enforce access controls for Payloads and Headers.

**Rationale:** Control storage costs, reduce security exposure, and support applicable privacy requirements.

---

## GAP-010 — Retryable & Non-retryable Failure Classification

**Decision:**

Adopt centralized failure classification to determine which delivery failures should be retried and which should be terminated without retrying.

**Proposed Failure Classification:**

| Failure Type | Classification |
|---|---|
| HTTP 2xx | Success |
| HTTP 3xx | Non-retryable |
| HTTP 400 | Non-retryable |
| HTTP 401 | Non-retryable |
| HTTP 403 | Non-retryable |
| HTTP 404 | Non-retryable |
| HTTP 408 | Retryable |
| HTTP 409 | Non-retryable |
| HTTP 425 | Retryable |
| HTTP 429 | Retryable |
| HTTP 500–599 | Retryable |
| Connection Timeout | Retryable |
| Connection Reset | Retryable |
| Temporary DNS Failure | Retryable |
| Invalid TLS Certificate | Non-retryable |

**Retry Policy:**

1. Adopt Exponential Backoff with Jitter.
2. Define Maximum Retry Attempts.
3. Define Base Delay and Maximum Delay.
4. Respect Retry-After when receiving HTTP 429 or 503, within approved policy limits.
5. Move deliveries to the DLQ when retry attempts are exhausted or a non-retryable failure occurs.
6. Preserve complete delivery attempt history and failure reasons.

**Rationale:** Avoid unnecessary retries, reduce pressure on receiving systems, and improve delivery reliability.

---

## GAP-014 — Destination URL Security & SSRF Protection

**Decision:**

Adopt a Defense-in-Depth security strategy to protect the platform against Server-Side Request Forgery (SSRF) when delivering webhooks to user-configured Destinations.

**Security Rules:**

1. Require HTTPS in the Production MVP.
2. Allow port 443 only.
3. Reject IP literals, private addresses, and reserved addresses.
4. Reject Localhost, Loopback, Private Networks, Link-local addresses, and Cloud Metadata Endpoints.
5. Validate Destination URLs using a trusted URL parser.
6. Reject URLs containing Userinfo.
7. Resolve DNS before connecting and validate every resulting address.
8. Prevent DNS Rebinding by connecting to the validated address without an uncontrolled second DNS resolution.
9. Preserve correct TLS SNI and Certificate Validation.
10. Disable HTTP Redirects entirely.
11. Enforce Connection Timeouts, Response Timeouts, and response/header size limits.
12. Apply Network Egress Restrictions to prevent access to internal networks and services.

**Rationale:** Prevent the Webhooks Platform from being abused as a mechanism for accessing internal services or sensitive infrastructure resources.

---

## GAP-015 — Durable Acceptance & Outbox Recovery

**Decision:**

Adopt the Transactional Outbox Pattern using PostgreSQL to guarantee durable event acceptance and recoverable asynchronous processing.

**Core Rules:**

1. Persist the Event and its Outbox Record within a single Database Transaction.
2. Both records must be committed together or neither must be committed.
3. Never return HTTP 2xx before the Database Commit succeeds.
4. PostgreSQL is the Source of Truth for accepted events and processing intent.
5. A Queue must never be treated as the sole evidence of event acceptance.
6. Outbox Processing must be safe to repeat without creating duplicate side effects.
7. Support Processing States, Leases, and Lease Expiration.
8. Recover abandoned tasks after Worker failures.
9. Maintain Outbox Records according to a clearly defined lifecycle policy.
10. A Queue may be used as a wake-up mechanism, while PostgreSQL remains the reliable recovery mechanism.

**Accepted Processing Flow:**

```text
Receive Event
     |
     v
Validate Request
     |
     v
BEGIN TRANSACTION
     |
     +---- Insert Event
     |
     +---- Insert Outbox Record
     |
     v
COMMIT
     |
     v
Return HTTP 202
     |
     v
Outbox Processing
     |
     v
Create Deliveries
     |
     v
Delivery Processing
```

**Rationale:** Prevent event loss and processing-intent loss caused by Queue failures, Worker crashes, or network interruptions.

---

## GAP-018 — Resource Ownership & Authorization

**Decision:**

Adopt Organization-scoped Authorization with Project-level Resource Ownership and enforce authorization across all system layers.

**Implementation Rules:**

1. Establish the Organization Context after authentication and membership verification.
2. Validate Project ownership before accessing its resources.
3. Validate Resource Ownership before reading, modifying, or deleting resources.
4. Never treat user-provided UUIDs as proof of authorization.
5. Enforce Tenant Scoping in Database Queries.
6. Apply Authorization across REST APIs, Services, and Background Workers.
7. Validate Replay permissions before executing replay operations.
8. Protect Dashboards, Logs, and Audit Records against cross-organization access.
9. Use Foreign Keys and Composite Foreign Keys where necessary to enforce ownership integrity.
10. Centralize authorization policies within a clearly defined Authorization Layer.

**Rationale:** Prevent IDOR, Broken Access Control, and cross-tenant data leakage, including in asynchronous processing workflows.

---

## 10. Architectural Principles Resulting from These Decisions

The platform shall follow these principles:

1. PostgreSQL is the Source of Truth for durable data and accepted events.
2. Transactional Outbox is the foundation of reliable asynchronous processing.
3. The delivery guarantee is At-least-once, not Exactly-once.
4. Idempotency is required to handle retried requests and duplicate processing safely.
5. Organization is the Tenant Boundary.
6. Project is the Resource Boundary.
7. RBAC must be complemented by Resource-Level Authorization.
8. Security must be enforced across all system layers.
9. Retention and Deletion are core system design requirements, not optional future enhancements.
10. Modular Monolith is the preferred architectural direction unless measurable requirements justify a different approach.
11. Kafka, Microservices, and Redis must not be introduced without explicit architectural and operational justification.

---

## 11. Decision Approval Requirements

Before considering these gaps resolved:

- Product Owner review is required for product scope and customer-facing decisions.
- Technical Lead review is required for architectural and operational decisions.
- Security Owner review is required for encryption, authorization, and SSRF decisions.
- Data retention and privacy requirements must be reviewed.
- Requirements Gaps and MVP Scope documents must be updated.
- A separate Architecture Decision Record (ADR) must be created for each architectural decision.
- Decisions must be traceable to requirements, tests, and acceptance criteria.

## Final Status

**Decision Status: Proposed — Pending Approval**

This document establishes the proposed engineering decisions for GAP-001, GAP-003, GAP-004, GAP-006, GAP-008, GAP-010, GAP-014, GAP-015, and GAP-018.

T-002 must not be considered closed merely because these decisions have been documented. Required approvals must be recorded and the relevant baseline documents must be updated first.

**Final Principle:**

Every architectural decision must have a clear justification, every security rule must be enforceable and verifiable, and every reliability guarantee must be testable and recoverable under failure conditions.
______________________________________________________________________________________________________________________________________________
# اتخاذ القرارات الهندسية للفجوات المفتوحة — Webhooks Platform

| الحقل | القيمة |
|---|---|
| المشروع | Webhooks Platform |
| المرجع | T-002 — Requirements Gaps & Consistency Audit |
| الوثيقة المرتبطة | MVP Scope & Out of Scope |
| نوع الوثيقة | Engineering Decisions |
| الحالة | Proposed — Pending Approval |
| التاريخ | 2026-12-14 |

## الهدف

اتخاذ القرارات الهندسية اللازمة لإغلاق الفجوات التسع المفتوحة التي تم تحديدها خلال مراجعة المتطلبات (Requirements Audit)، وتثبيت الأسس الأمنية والمعمارية والتشغيلية لمنصة Webhooks.

تهدف هذه القرارات إلى:

- ضمان أمن البيانات والأسرار.
- تحديد ملكية الموارد وحدود المؤسسات والمشاريع.
- توحيد آلية المصادقة والتفويض.
- ضمان موثوقية استقبال الأحداث ومعالجتها وتسليمها.
- منع فقدان الأحداث ومعالجة التكرار.
- تحديد سياسات إعادة المحاولة والتعامل مع الإخفاقات.
- حماية المنصة من الهجمات الأمنية.
- تحديد سياسات الاحتفاظ بالبيانات وحذفها.

جميع القرارات أدناه مقترحات هندسية للاعتماد، ولا تعتبر معتمدة رسمياً قبل موافقة أصحاب الصلاحية.

---

## GAP-001 — حماية HMAC Secrets

**القرار:**

اعتماد التشفير القابل للعكس (Authenticated Encryption) لحماية HMAC Secrets، باستخدام AES-256-GCM.

**القواعد التنفيذية:**

1. توليد الأسرار باستخدام Cryptographically Secure Random Number Generator.
2. إظهار السر للمستخدم مرة واحدة عند إنشائه.
3. تخزين الأسرار مشفرة، وعدم تخزينها كنص صريح.
4. حفظ مفاتيح التشفير الرئيسية خارج PostgreSQL باستخدام Secret Manager أو KMS عند توفره.
5. تخزين إصدار مفتاح التشفير (Key Version) لدعم تدوير المفاتيح.
6. دعم Secret Rotation وRevocation.
7. منع ظهور الأسرار في Logs وExceptions وAudit Logs.

**التمييز بين أنواع المفاتيح:**

- API Keys: تخزين باستخدام One-way Hashing.
- HMAC Secrets: تخزين باستخدام Authenticated Encryption.

**المبرر:** تحتاج المنصة إلى القيمة الأصلية لـ HMAC Secret لإنشاء التوقيعات والتحقق منها، بينما لا تحتاج إلى استعادة API Key للتحقق من صحته.

---

## GAP-003 — مصفوفة صلاحيات RBAC

**القرار:**

اعتماد Role-Based Access Control (RBAC) بأربعة أدوار على مستوى Organization:

- Owner
- Admin
- Developer
- Viewer

**مصفوفة الصلاحيات:**

| العملية | Owner | Admin | Developer | Viewer |
|---|---|---|---|---|
| عرض الموارد | نعم | نعم | نعم | نعم |
| إدارة أعضاء المؤسسة | نعم | نعم* | لا | لا |
| تغيير الأدوار | نعم | نعم* | لا | لا |
| إدارة Projects | نعم | نعم | نعم | لا |
| إدارة Sources | نعم | نعم | نعم | لا |
| استقبال Events | نعم | نعم | نعم | لا |
| إدارة Destinations | نعم | نعم | نعم | لا |
| إدارة Routing Rules | نعم | نعم | نعم | لا |
| عرض Deliveries | نعم | نعم | نعم | نعم |
| Replay | نعم | نعم | نعم | لا |
| إدارة API Keys | نعم | نعم | نعم* | لا |
| إدارة Billing | نعم | لا | لا | لا |
| حذف Organization | نعم | لا | لا | لا |

*القيود:

- لا يستطيع Admin حذف Owner أو تغيير دوره أو ترقية نفسه.
- لا يستطيع Admin حذف Organization أو نقل ملكيتها.
- Developer يستطيع إدارة مفاتيح API الخاصة بالمشاريع المصرح له بها، ولا يستطيع إدارة المفاتيح الإدارية للمؤسسة.
- لا يمكن لأي مستخدم منح نفسه صلاحيات أعلى.

**قواعد إضافية:**

1. يجب أن يكون لكل Organization مالك واحد على الأقل.
2. لا يجوز حذف آخر Owner.
3. يجب فرض الصلاحيات في Backend وليس في Frontend فقط.
4. يجب التحقق من Organization Membership وResource Ownership عند تنفيذ العمليات.
5. العمليات الحساسة يجب أن تمر عبر Authorization Policies.

**المبرر:** فصل المسؤوليات وتقليل الصلاحيات غير الضرورية ومنع الوصول غير المصرح به.

---

## GAP-004 — حدود Projects والموارد

**القرار:**

اعتماد Organization باعتبارها حدود العزل والملكية الأساسية (Tenant Boundary)، واعتماد Project باعتباره حدود التنظيم والملكية المنطقية للموارد داخل المؤسسة (Resource Boundary).

**ملكية الموارد:**

| المورد | المالك |
|---|---|
| Organization | Organization |
| Member | Organization |
| Project | Organization |
| Source | Project |
| Destination | Project |
| Routing Rule | Project |
| Event | Project + Source |
| Delivery | Project + Destination |
| Delivery Attempt | Delivery |

**القواعد التنفيذية:**

1. كل Project ينتمي إلى Organization واحدة.
2. كل Source وDestination وRouting Rule ينتمي إلى Project واحد.
3. لا يسمح بربط الموارد بين Projects مختلفة في MVP.
4. كل Delivery يجب أن ترتبط بـ Destination ضمن Project نفسه.
5. يمنع الوصول إلى موارد Organization أخرى.
6. يجب فرض العلاقات والملكية باستخدام Foreign Keys وDatabase Constraints حيثما أمكن.

**المبرر:** توفير حدود ملكية واضحة تمنع تسرب البيانات بين المؤسسات والمشاريع، وتبسط Domain Model والتفويض.

---

## GAP-006 — Idempotency وDuplicate Detection

**القرار:**

اعتماد Idempotency Key عند استقبال الأحداث، مع ضمان At-least-once في عمليات التسليم.

**قواعد Ingestion:**

1. دعم Header باسم `Idempotency-Key` عند استقبال الأحداث.
2. يكون المفتاح فريداً ضمن Source.
3. عند استقبال مفتاح جديد، يتم إنشاء Event جديد.
4. عند إعادة استخدام المفتاح مع Payload مطابق، تعاد نتيجة الطلب السابق دون إنشاء Event جديد.
5. عند إعادة استخدام المفتاح نفسه مع Payload مختلف، يتم إرجاع HTTP 409 Conflict.
6. اعتماد نافذة احتفاظ أولية للمفاتيح مدتها 24 ساعة.
7. استخدام Unique Constraint في PostgreSQL لمنع إنشاء أحداث مكررة ضمن نطاق المفتاح.
8. تخزين Payload Hash للتحقق من تطابق محتوى الطلب.

**قواعد Delivery:**

- لكل Delivery معرف ثابت.
- يبقى Delivery ID ثابتاً عبر محاولات Retry.
- يمكن إرسال Event ID وDelivery ID إلى الوجهة المستقبلة.
- لا تضمن المنصة Exactly-once Delivery.
- تقع مسؤولية Idempotent Processing على النظام المستقبل.

**المبرر:** التعامل الآمن مع إعادة إرسال الطلبات الناتجة عن انقطاع الاتصال أو فقدان الاستجابة، دون الخلط بين أحداث متطابقة المحتوى لكنها تمثل عمليات مختلفة.

---

## GAP-008 — Retention وDeletion وPrivacy

**القرار:**

اعتماد سياسة احتفاظ وحذف واضحة للبيانات، مع تطبيق Data Minimization وحماية البيانات الحساسة.

**مدد الاحتفاظ المقترحة للـ MVP:**

| نوع البيانات | مدة الاحتفاظ |
|---|---|
| Event Payload | 30 يوماً |
| Delivery Request/Response Bodies | 30 يوماً |
| Delivery Attempts Metadata | 90 يوماً |
| Event Metadata | 90 يوماً |
| Audit Logs | 90 يوماً |
| Idempotency Records | 24 ساعة |
| Database Backups | 35 يوماً |

هذه مدد ابتدائية مقترحة، وتحتاج إلى موافقة Product Owner ومراجعة متطلبات الخصوصية والالتزامات القانونية.

**قواعد الحذف والخصوصية:**

1. حذف Payload لا يعني بالضرورة حذف Event Metadata.
2. تطبيق الحذف التدريجي باستخدام Background Jobs.
3. حذف بيانات المؤسسة وفق سياسة Deletion محددة.
4. الاحتفاظ بالسجلات اللازمة للتدقيق ضمن المدة المحددة.
5. حماية النسخ الاحتياطية بسياسة احتفاظ مستقلة.
6. حجب البيانات الحساسة من Logs.
7. عدم تخزين Authorization وCookie وAPI Keys وHMAC Secrets ضمن السجلات العادية.
8. تطبيق صلاحيات الوصول إلى Payloads وHeaders.

**المبرر:** تقليل تكاليف التخزين وتقليل المخاطر الأمنية والامتثال لمتطلبات الخصوصية.

---

## GAP-010 — تصنيف أخطاء Retryable وNon-retryable

**القرار:**

اعتماد تصنيف مركزي للأخطاء لتحديد الحالات التي تستوجب إعادة المحاولة والحالات التي يجب إنهاؤها دون Retry.

**التصنيف المقترح:**

| نوع الفشل | التصنيف |
|---|---|
| HTTP 2xx | Success |
| HTTP 3xx | Non-retryable |
| HTTP 400 | Non-retryable |
| HTTP 401 | Non-retryable |
| HTTP 403 | Non-retryable |
| HTTP 404 | Non-retryable |
| HTTP 408 | Retryable |
| HTTP 409 | Non-retryable |
| HTTP 425 | Retryable |
| HTTP 429 | Retryable |
| HTTP 500–599 | Retryable |
| Connection Timeout | Retryable |
| Connection Reset | Retryable |
| Temporary DNS Failure | Retryable |
| Invalid TLS Certificate | Non-retryable |

**سياسة إعادة المحاولة:**

1. اعتماد Exponential Backoff with Jitter.
2. تحديد Maximum Retry Attempts.
3. تحديد Base Delay وMaximum Delay.
4. احترام Retry-After عند استلام HTTP 429 أو 503 وفق حدود السياسة المعتمدة.
5. الانتقال إلى DLQ عند استنفاد المحاولات أو حدوث فشل غير قابل لإعادة المحاولة.
6. الاحتفاظ بسجل كامل لمحاولات التسليم وأسباب الفشل.

**المبرر:** منع إعادة المحاولة غير الضرورية، وتقليل الضغط على الأنظمة المستقبلة، وتحسين موثوقية عمليات التسليم.

---

## GAP-014 — Destination URL Security وSSRF Protection

**القرار:**

اعتماد Defense in Depth لحماية المنصة من Server-Side Request Forgery (SSRF) عند إرسال Webhooks إلى Destinations.

**قواعد الأمان:**

1. اعتماد HTTPS فقط في Production MVP.
2. السماح بالمنفذ 443 فقط.
3. رفض IP Literals والعناوين الداخلية والمحجوزة.
4. رفض Localhost وLoopback وPrivate Networks وLink-local وCloud Metadata Endpoints.
5. التحقق من Destination URL باستخدام URL Parser موثوق.
6. منع Userinfo داخل URL.
7. إجراء DNS Resolution قبل الاتصال والتحقق من جميع العناوين الناتجة.
8. منع DNS Rebinding باستخدام الاتصال بالعنوان الذي تم التحقق منه دون إعادة حل غير مراقبة.
9. الحفاظ على صحة TLS SNI وCertificate Validation.
10. تعطيل HTTP Redirects بالكامل.
11. تطبيق Connection Timeout وResponse Timeout وحدود حجم الاستجابة والرؤوس.
12. تطبيق Network Egress Restrictions لمنع الوصول إلى الشبكات والخدمات الداخلية.

**المبرر:** منع استخدام منصة Webhooks كوسيلة للوصول إلى الخدمات الداخلية أو موارد البنية التحتية الحساسة.

---

## GAP-015 — Durable Acceptance وOutbox Recovery

**القرار:**

اعتماد Transactional Outbox Pattern باستخدام PostgreSQL لضمان الحفظ الدائم للأحداث واسترداد عمليات المعالجة بعد الأعطال.

**القواعد الأساسية:**

1. حفظ Event وOutbox Record ضمن Database Transaction واحدة.
2. إما أن يتم حفظ السجلين معاً أو لا يتم حفظ أي منهما.
3. لا يتم إرجاع HTTP 2xx قبل نجاح Database Commit.
4. PostgreSQL هو Source of Truth للأحداث المقبولة وعمليات المعالجة.
5. لا تعتبر Queue الدليل الوحيد على قبول الحدث.
6. يجب أن تكون Outbox Processing قابلة لإعادة التنفيذ دون آثار جانبية مكررة.
7. دعم Processing State وLease وLease Expiration.
8. استعادة المهام المتروكة بعد فشل Worker.
9. الاحتفاظ بسجلات Outbox وفق سياسة Lifecycle واضحة.
10. يمكن استخدام Queue كآلية Wake-up، مع بقاء PostgreSQL آلية الاسترداد الموثوقة.

**التدفق المعتمد:**

```text
Receive Event
     |
     v
Validate Request
     |
     v
BEGIN TRANSACTION
     |
     +---- Insert Event
     |
     +---- Insert Outbox Record
     |
     v
COMMIT
     |
     v
Return HTTP 202
     |
     v
Outbox Processing
     |
     v
Create Deliveries
     |
     v
Delivery Processing
```

**المبرر:** منع فقدان الأحداث أو نية معالجتها نتيجة فشل Queue أو Worker أو انقطاع الاتصال.

---

## GAP-018 — Resource Ownership وAuthorization

**القرار:**

اعتماد Organization-scoped Authorization مع Project-level Resource Ownership، وتطبيق التفويض على جميع طبقات النظام.

**القواعد التنفيذية:**

1. تحديد Organization Context بعد Authentication والتحقق من العضوية.
2. التحقق من ملكية Project قبل الوصول إلى موارده.
3. التحقق من Resource Ownership قبل القراءة أو التعديل أو الحذف.
4. عدم الوثوق بالمعرفات UUID القادمة من المستخدم باعتبارها إثباتاً للصلاحية.
5. تطبيق Tenant Scoping في Database Queries.
6. تطبيق Authorization في REST APIs وServices وBackground Workers.
7. التحقق من صلاحيات Replay قبل تنفيذ العملية.
8. حماية Dashboard وLogs وAudit Records من الوصول عبر المؤسسات الأخرى.
9. استخدام Foreign Keys وComposite Foreign Keys عند الحاجة لضمان سلامة علاقات الملكية.
10. توحيد قواعد التفويض ضمن Authorization Layer واضحة.

**المبرر:** منع IDOR وBroken Access Control وتسرب بيانات المؤسسات، وضمان استمرار العزل حتى في العمليات غير المتزامنة.

---

## 10. المبادئ المعمارية الناتجة عن القرارات

تلتزم المنصة بالمبادئ التالية:

1. PostgreSQL هو مصدر الحقيقة للبيانات والأحداث المقبولة.
2. Transactional Outbox هو أساس Reliable Asynchronous Processing.
3. Delivery Guarantee هي At-least-once وليست Exactly-once.
4. Idempotency مطلوبة للتعامل مع إعادة إرسال الطلبات والتكرار.
5. Organization هي Tenant Boundary.
6. Project هي Resource Boundary.
7. RBAC يجب أن يدعمه Resource-Level Authorization.
8. Security يجب أن تطبق عبر جميع طبقات النظام.
9. Retention وDeletion جزء من تصميم النظام وليستا مهاماً مستقبلية اختيارية.
10. Modular Monolith هو الاتجاه المعماري المفضل ما لم تظهر متطلبات قابلة للقياس تبرر غير ذلك.
11. لا تتم إضافة Kafka أو Microservices أو Redis دون مبرر معماري وتشغيلي واضح.

## 11. متطلبات اعتماد القرارات

قبل اعتبار هذه الفجوات مغلقة:

- مراجعة Product Owner للقرارات المؤثرة على نطاق المنتج وتجربة العميل.
- مراجعة Technical Lead للقرارات المعمارية والتشغيلية.
- مراجعة Security Owner لقرارات التشفير والصلاحيات وSSRF.
- مراجعة متطلبات الاحتفاظ والخصوصية.
- تحديث Requirements Gaps وMVP Scope.
- إنشاء ADR مستقل لكل قرار معماري.
- ربط القرارات بالمتطلبات والاختبارات ومعايير القبول.

## الحالة النهائية

**Decision Status: Proposed — Pending Approval**

هذه الوثيقة تمثل المقترحات الهندسية لإغلاق GAP-001 وGAP-003 وGAP-004 وGAP-006 وGAP-008 وGAP-010 وGAP-014 وGAP-015 وGAP-018.

لا تعتبر T-002 مغلقة بمجرد كتابة هذه القرارات؛ يجب تسجيل الموافقات المطلوبة وتحديث الوثائق المرجعية أولاً.

**المبدأ النهائي:**

كل قرار معماري يجب أن يكون له مبرر واضح، وكل قاعدة أمنية يجب أن تكون قابلة للفرض والتحقق، وكل ضمان موثوقية يجب أن يكون قابلاً للاختبار والاسترداد بعد الفشل.
