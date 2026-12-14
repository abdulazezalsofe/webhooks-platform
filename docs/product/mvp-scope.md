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
