# Webhooks Platform — Architecture Documentation

| Field | Value |
|---|---|
| Architecture status | Proposed target design |
| Repository branch reviewed | dev |
| Baseline commit | 6588c4809ace1419ac4b84b5d10d41bafac670e3 |
| Review date | 2026-12-20 |
| Implementation status | No application implementation found in reviewed repository |
| Approval status | Product baseline approval pending; T-002 not closed |

## Purpose

This package describes a target architecture for a multi-tenant webhook ingestion, routing, delivery, retry, DLQ and replay platform. It is intended to support requirements review, architecture approval, implementation, testing, deployment and operations.

**Do not read these documents as evidence that a runtime feature already exists.** The inspected repository currently contains planning and governance documents only. Every technology, container, API route and data model described here is proposed unless explicitly marked as source-defined.

## Project overview

The product accepts provider webhook events, validates configured source signatures, durably records accepted Events, routes them to customer HTTP Destinations and maintains independent Delivery/Attempt history. Delivery is at-least-once; exactly-once side effects and ordering are not promised.

## Critical architecture proposals

1. Modular Monolith with pragmatic DDD module boundaries.
2. API, Outbox Relay and Worker processes from one codebase.
3. PostgreSQL as proposed durable system of record.
4. Application Transactional Outbox for Event, Delivery, retry and Replay dispatch intent.
5. Queue as a processing notification/scheduling mechanism, not product truth.
6. One independent Delivery per Destination; append-only Attempt evidence.
7. Terminal DLQ; Replay creates a new Delivery and preserves history.
8. API Keys hashed; HMAC secrets encrypted/protected, pending INV-07 amendment.
9. Strict SSRF controls at outbound connection time.
10. No Microservices, Kafka, cache or Redis unless evidence justifies them.

All proposals require approval through the governing engineering process. See [ADR decision backlog](../adr/README.md).

## Documentation index

The [decision closure review](22-decision-closure.md) records verification and pending approvals. The [execution framework](../project-management/implementation/README.md) maps proposed tasks to requirements and test plans.

### Discovery and requirements

| Document | Purpose |
|---|---|
| [00 — Repository and Architecture Audit](00-repository-and-architecture-audit.md) | Repository evidence, implementation inventory, existing artifact classification and gaps |
| [01 — Requirements and Architecture Drivers](01-requirements-and-architecture-drivers.md) | FR/NFR analysis, proposed acceptance criteria and architecture drivers |
| [16 — Requirements Traceability](16-requirements-traceability.md) | FR/NFR/US/INV → design/module/data/API/test/document mapping |

### Architecture views

| Document | Purpose |
|---|---|
| [02 — Architecture Overview](02-architecture-overview.md) | Style evaluation, system boundary and recommendation |
| [03 — System Context](03-system-context.md) | Users, external systems, trust boundaries and scope |
| [04 — Container Architecture](04-container-architecture.md) | Runtime containers and process boundaries |
| [05 — Module and Domain Architecture](05-module-and-domain-architecture.md) | Module ownership, DDD boundaries and dependency rules |
| [06 — Runtime and Event Flows](06-runtime-and-event-flows.md) | Registration, ingestion, routing, delivery, replay and failure flows |
| [09 — Data Architecture](09-data-architecture.md) | Proposed logical model, transactions, indexes, tenant integrity and migrations |
| [10 — API and Integration Architecture](10-api-and-integration-architecture.md) | API surfaces, proposed route families, error and integration contracts |

### Reliability, security and operations

| Document | Purpose |
|---|---|
| [07 — Transactional Outbox and Relay](07-transactional-outbox-and-relay.md) | Dual write, polling/CDC, leases, duplicate publication, queue comparison and recovery |
| [08 — Delivery Lifecycle and Recovery](08-delivery-lifecycle-and-recovery.md) | State machine, attempts, retry, terminal DLQ and Replay |
| [11 — Security and Privacy Architecture](11-security-and-privacy-architecture.md) | IAM, HMAC, key protection, SSRF and privacy |
| [12 — STRIDE Threat Model](12-threat-model.md) | Threat register and mitigations |
| [13 — Reliability, Performance and Scalability](13-reliability-performance-and-scalability.md) | Bottlenecks, backpressure, capacity and recovery targets |
| [14 — Technology and Tooling Selection](14-technology-and-tooling-selection.md) | Alternatives, decision criteria, compatibility and source links |
| [15 — Deployment and Infrastructure](15-deployment-and-infrastructure.md) | Environments, topology, migrations, release and restore |
| [17 — Observability and Operations](17-observability-and-operations.md) | Logs, metrics, tracing, dashboards, alerts and runbooks |
| [18 — Testing and Architecture Validation](18-testing-and-architecture-validation.md) | Unit-to-restore test plan, invariants and fitness functions |

### Governance and review

| Document | Purpose |
|---|---|
| [19 — Architecture Risks and Open Questions](19-architecture-risks-and-open-questions.md) | Assumptions, risks and unresolved stakeholder decisions |
| [20 — Architecture Review and Committee Defense](20-architecture-review-and-committee-defense.md) | Executive summary, trade-offs and difficult committee questions |
| [ADR Index](../adr/README.md) | Proposed decision backlog and ADR creation rules |

## Diagram index

All diagrams are editable Mermaid source files in [diagrams/](diagrams/).

| # | Diagram | Source |
|---:|---|---|
| 1 | System Context | [01-system-context.mmd](diagrams/01-system-context.mmd) |
| 2 | C4 Container Architecture | [02-container-architecture.mmd](diagrams/02-container-architecture.mmd) |
| 3 | Module Dependencies | [03-module-dependencies.mmd](diagrams/03-module-dependencies.mmd) |
| 4 | Bounded Contexts | [04-bounded-contexts.mmd](diagrams/04-bounded-contexts.mmd) |
| 5 | Component Architecture | [05-component-architecture.mmd](diagrams/05-component-architecture.mmd) |
| 6 | Deployment Topology | [06-deployment-topology.mmd](diagrams/06-deployment-topology.mmd) |
| 7 | Ingestion Sequence | [07-ingestion-sequence.mmd](diagrams/07-ingestion-sequence.mmd) |
| 8 | Authentication Sequence | [08-authentication-sequence.mmd](diagrams/08-authentication-sequence.mmd) |
| 9 | HMAC Verification | [09-hmac-verification-sequence.mmd](diagrams/09-hmac-verification-sequence.mmd) |
| 10 | Transactional Outbox | [10-transactional-outbox-sequence.mmd](diagrams/10-transactional-outbox-sequence.mmd) |
| 11 | Outbox Relay | [11-outbox-relay-sequence.mmd](diagrams/11-outbox-relay-sequence.mmd) |
| 12 | Queue / Worker | [12-queue-worker-sequence.mmd](diagrams/12-queue-worker-sequence.mmd) |
| 13 | Delivery State Machine | [13-delivery-lifecycle-state.mmd](diagrams/13-delivery-lifecycle-state.mmd) |
| 14 | Retry / Backoff | [14-retry-backoff-flow.mmd](diagrams/14-retry-backoff-flow.mmd) |
| 15 | DLQ / Replay | [15-dlq-replay-sequence.mmd](diagrams/15-dlq-replay-sequence.mmd) |
| 16 | Event Fan-out | [16-event-fanout.mmd](diagrams/16-event-fanout.mmd) |
| 17 | Proposed ERD | [17-proposed-erd.mmd](diagrams/17-proposed-erd.mmd) |
| 18 | Data Ownership | [18-data-ownership.mmd](diagrams/18-data-ownership.mmd) |
| 19 | Tenant Isolation | [19-tenant-isolation.mmd](diagrams/19-tenant-isolation.mmd) |
| 20 | Security Trust Boundaries | [20-security-trust-boundaries.mmd](diagrams/20-security-trust-boundaries.mmd) |
| 21 | Failure and Recovery | [21-failure-recovery.mmd](diagrams/21-failure-recovery.mmd) |
| 22 | CI/CD Pipeline | [22-cicd-pipeline.mmd](diagrams/22-cicd-pipeline.mmd) |
| 23 | Production Runtime Topology | [23-production-runtime-topology.mmd](diagrams/23-production-runtime-topology.mmd) |

## Critical unresolved decisions

The product Gap Audit remains authoritative. The critical open items include HMAC storage amendment (GAP-001), RBAC matrix (GAP-003), Project boundaries (GAP-004), idempotency (GAP-006), retention/deletion (GAP-008), failure taxonomy (GAP-010), SSRF/redirect policy (GAP-014), durable acceptance/recovery contract (GAP-015), and authorization coverage (GAP-018). High/Medium gaps also remain.

## Recommended reading order

1. Audit and Requirements.
2. Architecture Overview, Context, Containers and Modules.
3. Runtime Flows, Outbox and Delivery Lifecycle.
4. Data, API, Security and Threat Model.
5. Technology, Deployment, Reliability and Operations.
6. Testing, Traceability, Risks and Committee Defense.

## Sources of truth and governance

Preserve these source documents:
- [Project Charter](../product/project-charter.md)
- [Requirements Gaps Audit](../product/requirements-gaps.md)
- [MVP Scope](../product/mvp-scope.md)
- [Engineering Work Management](../project-management/ENGINEERING_WORK_MANAGEMENT.md)

The PRD v1.0 and Webhooks_Project_Task_Plan.md were inspected from the user Library but are not in the repository at the reviewed baseline. They remain upstream source inputs; add them to the repository only through product-document governance.

An engineering recommendation is not an approval. A Proposed ADR stays Proposed until the authorized role approves it and the approval/date are recorded. Supersede decisions; do not erase history. Preserve FR, NFR, US aliases, INV, GAP, T and ADR identifiers.

## Maintenance rules

- Update architecture docs when an approved requirement or ADR changes.
- Keep prose and diagrams consistent in the same change.
- Maintain traceability from requirement to module/data/API/test.
- Label implementation status and approval status explicitly.
- Do not add benchmark, security or production claims without evidence.
- Review after major design changes and before pilot/production gates.

**Last review:** 2026-12-20 (initial architecture package).


## Independent review

- [Independent Architecture Review Checklist](21-independent-architecture-review-checklist.md) — adversarial desk review, severity-ranked findings and definition-of-done status.


## Learning and research

- [Architecture Learning Portal](../learning/README.md) — Arabic-first curriculum for architecture foundations, patterns, distributed systems, PostgreSQL, backend technologies, HTTP/networking, security, DevOps, testing, decision rationale, verified resources, practical labs, roadmap and self-assessment.
