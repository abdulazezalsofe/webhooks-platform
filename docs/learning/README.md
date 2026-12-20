# Webhooks Platform — Learning and Research Portal

| Field | Value |
|---|---|
| Repository | abdulazezalsofe/webhooks-platform |
| Branch | dev |
| Learning snapshot | 2026-12-20 |
| Status | Educational system for a proposed target architecture |
| Decision status | Candidate D-01–D-16 only; no Accepted ADRs in current ADR index |

## Purpose

هذا المجلد ليس مكتبة مقالات عامة. إنه نظام تعلم مرتبط مباشرة بمتطلبات Webhooks Platform، وقراراتها المقترحة، ورسوماتها، ومخاطرها واختباراتها. المطلوب ليس حفظ أسماء PostgreSQL/NestJS/BullMQ/Outbox، بل فهم الآليات التي تجعل التصميم صحيحاً أو تكشف فشله.

**مهم:** Architecture docs تصف Target Design مقترحة. المستودع لا يحتوي تطبيقاً أو lockfile أو migrations أو tests. كل اختيار تقني يبقى Proposed/Conditional حتى يُعتمد ويثبت باختبار.

## Start Here

1. [00 — Master Learning Inventory](00-master-learning-inventory.md): ما الذي يجب تعلمه، مستواه، أهميته، prerequisites والتحقق.
2. [01 — Software Architecture Foundations](01-software-architecture-foundations.md): كيف تفكر كمعماري.
3. [02 — Architectures and Design Patterns](02-architectures-and-design-patterns.md): Modular Monolith, DDD, Ports and Adapters and patterns.
4. [03 — Distributed Systems and Messaging](03-distributed-systems-and-messaging.md): Outbox, queues, delivery guarantees, failures.
5. [04 — Database and PostgreSQL](04-database-and-postgresql.md): ACID, MVCC, WAL, indexes, locks, migrations.
6. [05 — Backend Technologies and Tooling](05-backend-technologies-and-tooling.md): Node, TypeScript, NestJS, ORM and tooling.
7. [06 — HTTP APIs and Networking](06-http-apis-and-networking.md): HTTP, DNS, TCP, TLS, HMAC.
8. [07 — Security Engineering](07-security-engineering.md): tenant isolation, secrets, SSRF, STRIDE.
9. [08 — Infrastructure, DevOps and Observability](08-infrastructure-devops-and-observability.md): deploy, SLO, tracing, backup/restore.
10. [09 — Testing and Quality Engineering](09-testing-and-quality-engineering.md): prove invariants and recovery.
11. [10 — Understanding Our Architecture Decisions](10-understanding-our-architecture-decisions.md): deep defense of all candidate decisions.
12. [11 — Authoritative Study Resources](11-authoritative-study-resources.md): verified sources, books, courses and papers.
13. [12 — Practical Engineering Labs](12-practical-engineering-labs.md): 14 hands-on labs.
14. [13 — Complete Study Roadmap](13-complete-study-roadmap.md): five progressive levels and dependency graph.
15. [14 — Knowledge and Decision Traceability](14-knowledge-and-decision-traceability.md): requirement-to-learning mapping.
16. [15 — Technical Glossary and Self-Assessment](15-technical-glossary-and-self-assessment.md): glossary, questions and answer key.

## Connection to architecture source documents

### Requirements and governance
- [Project Charter](../product/project-charter.md)
- [Requirements Gaps](../product/requirements-gaps.md)
- [MVP Scope](../product/mvp-scope.md)
- [Engineering Work Management](../project-management/ENGINEERING_WORK_MANAGEMENT.md)

### Architecture and decisions
- [Architecture Overview](../architecture/02-architecture-overview.md)
- [Module and Domain Architecture](../architecture/05-module-and-domain-architecture.md)
- [Outbox and Relay](../architecture/07-transactional-outbox-and-relay.md)
- [Delivery Lifecycle](../architecture/08-delivery-lifecycle-and-recovery.md)
- [Database Architecture](../architecture/09-data-architecture.md)
- [Security Architecture](../architecture/11-security-and-privacy-architecture.md)
- [Threat Model](../architecture/12-threat-model.md)
- [Technology Selection](../architecture/14-technology-and-tooling-selection.md)
- [Deployment](../architecture/15-deployment-and-infrastructure.md)
- [Testing](../architecture/18-testing-and-architecture-validation.md)
- [Architecture Risks](../architecture/19-architecture-risks-and-open-questions.md)
- [Committee Defense](../architecture/20-architecture-review-and-committee-defense.md)
- [ADR Index](../adr/README.md)

## Learning principles

- Study mechanisms before vendor configuration.
- Separate "how it works" from "why it fits this project".
- Learn alternatives enough to compare them; do not implement every alternative.
- Every important concept ends with exercise and verification.
- Use official documentation for version-specific behavior.
- Record the version/date checked; package compatibility must be tested.
- A benchmark, security control or architecture decision is not proven until evidence exists.
- Do not call a candidate ADR Accepted until approved.

## Priority order

**Deep mastery first:** PostgreSQL transactions/MVCC/locks, Outbox/Relay, at-least-once/idempotency, Delivery state machine, HTTP failure semantics, tenant authorization, HMAC secret protection, SSRF and failure testing.

**Evaluation depth:** Redis, RabbitMQ, Kafka, CDC/Debezium, Microservices, SOA, Serverless, CQRS, Saga and Event Sourcing.

## Definition of mastery

You should be able to:
1. explain the problem and mechanism without notes;
2. draw the runtime/data/sequence view;
3. describe at least two failure modes;
4. compare real alternatives;
5. implement a minimal isolated lab;
6. test the invariant;
7. defend the trade-off and state when to reconsider.

## Maintenance

Update inventory and traceability when requirements, GAP statuses, technology candidates, ADRs or implementation versions change. When a candidate decision becomes accepted, add its real ADR number, approver role/date and implementation evidence. Do not silently rewrite learning material to match an unapproved preference.

**Last educational source review:** 2026-12-20.
