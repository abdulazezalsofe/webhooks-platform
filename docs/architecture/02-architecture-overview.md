# Architecture Overview

| Field | Value |
|---|---|
| Status | Proposed target architecture |
| Decision status | Proposed; not accepted |
| Scope | MVP |
| Implementation status | No implementation found in reviewed repository |

## 1. Recommendation

WP-050 introduced a restricted bootstrap, hardened by WP-051. The target architecture and ADRs remain proposed. Product modules and Phase 2 are not complete. See [bootstrap notes](bootstrap-notes.md).

Adopt a **Modular Monolith** with pragmatic Domain-Driven Design (DDD) boundaries and Ports-and-Adapters at external integration edges. Package the same backend codebase into independently deployable runtime processes where workload isolation requires it:

- Management and public Ingestion API.
- Outbox Relay.
- Background Worker(s).

The Dashboard is a client of the Management API; its framework is not established by repository evidence. PostgreSQL is proposed as the durable system of record. A queue is a processing notification/scheduling mechanism, never the only proof of accepted events or delivery state.

This is a target design. It is not an approved ADR and no code currently demonstrates it.

## 2. Why this fits the product

The MVP has clear domain separation—Identity, Organizations, Projects, Sources, Ingestion, Events, Outbox, Destinations, Routing and Delivery—but no demonstrated need for independently owned services, separate release trains or independent data stores. One developer must be able to build, test and operate it.

A modular monolith gives:
- one deployable codebase and shared domain vocabulary;
- module-level ownership and dependency rules without network hops;
- PostgreSQL transactions across Event + Outbox and Delivery + dispatch intent;
- API and Worker processes can scale separately while keeping one model and release unit;
- easier local development, testing and operational cost control.

The main trade-off is that process separation does not create independent service fault domains for every module. A database outage affects API acceptance and background processing; module boundaries need architectural tests and code review to prevent a distributed monolith later.

## 3. Architecture style evaluation

| Style | Advantages | Costs / risks | MVP suitability |
|---|---|---|---|
| Layered monolith | Familiar, low deployment cost, straightforward transactions | Layer boundaries alone do not protect business-module ownership; can become a shared-service monolith | Useful as internal layering, insufficient alone as the main organizing principle |
| Modular Monolith | Strong module boundaries with one codebase and database; simpler deployment and debugging | Requires dependency enforcement; modules still share process/runtime failure modes | **Preferred** |
| Microservices | Independent deployment, scaling and data ownership where teams and domains justify them | Distributed transactions, network failure, service discovery, observability and operational overhead; conflicts with MVP constraint to avoid full microservices | Rejected for MVP |
| SOA | Reusable network services and integration contracts | Broader service governance and infrastructure than this product needs | Not selected |
| Event-Driven Architecture | Appropriate for asynchronous event processing and decoupled workers | Adds delivery semantics, duplicate handling, observability and ordering complexity | Use selectively for internal async flow, not as a synonym for microservices |
| DDD | Clarifies domain language, ownership and invariants | Full tactical DDD everywhere adds ceremony | Use pragmatically: aggregates, domain rules and module boundaries where business behavior warrants |
| Hexagonal / Ports and Adapters | Separates business use cases from DB, queue, HTTP and KMS adapters | Too many interfaces can create abstraction without change pressure | Apply at infrastructure and external integration boundaries |
| Clean Architecture | Protects inward dependency direction | Can duplicate layers and DTOs if applied mechanically | Use dependency direction principles, not a rigid layer count |

## 4. System boundaries

### Inside the product boundary

- Identity, Organizations and membership/roles.
- Projects, Sources and Source signature configuration.
- Public HTTP ingestion and durable Event acceptance.
- Routing rule evaluation and destination selection.
- Destination URL safety and outbound signing.
- Independent Delivery lifecycle per Destination.
- Retry scheduling, DLQ and single/batch Replay.
- Event/Delivery/Attempt history and management APIs.
- Basic Dashboard and operational telemetry.

### Outside the product boundary

- External provider systems sending webhook requests.
- Customer-owned HTTP Destination services.
- Cloud/database/queue/key-management providers.
- Human operators and organization members.
- DNS and public internet routing.

The product does not become a workflow engine, execute customer code, offer non-HTTP delivery, provide an end-customer portal, promise multi-region delivery or contractual SLA as part of this MVP.

## 5. Runtime separation is not microservices

The API, Relay and Worker can be separate processes/containers for operational isolation. They share:
- the same versioned codebase and domain modules;
- the same PostgreSQL database and transaction model;
- one release train and migration contract;
- internal application contracts, not a network service mesh.

Do not call these independent microservices. A queue message crossing a process boundary still needs schema/version discipline and idempotency.

## 6. Proposed module map

Identity, Organizations, Projects, Sources, Ingestion, Events, Outbox, Destinations, Routing, Delivery/Retry/Replay, Audit and Observability are candidate modules. Their exact ownership and allowed dependencies are defined in [Module and Domain Architecture](05-module-and-domain-architecture.md).

The Domain layer must not import NestJS, TypeORM, BullMQ, a KMS SDK or HTTP transport implementation. Application use cases coordinate domain behavior and transaction boundaries. Infrastructure adapters implement persistence, queue transport, secret encryption and HTTP dispatch.

## 7. Technology stance

The architecture favors the simplest stack that meets the durability and security requirements. The proposal is TypeScript on Node.js with NestJS, PostgreSQL, explicit migrations and a queue adapter. BullMQ with its PostgreSQL backend is a conditional candidate, not a settled choice. Redis is deferred until measured workload or queue semantics justify a separate service. Kafka and microservices are out of MVP.

Current version notes and source links are in [Technology and Tooling Selection](14-technology-and-tooling-selection.md). Versions are a research snapshot, not a lockfile or compatibility certification.

## 8. Conditions for evolution

Extract a module into a separate service only when evidence demonstrates one or more of:
- independent scaling or isolation cannot be met by process-level scaling;
- separate availability/security boundary is required;
- data ownership and team ownership are stable;
- one module repeatedly constrains release cadence of another;
- measured DB/queue bottleneck cannot be addressed with query, index, pool or worker tuning.

Kafka or CDC should be reconsidered only when durable throughput, fan-out, replay or cross-system integration requirements exceed the simpler outbox/queue design. Multi-region, exactly-once and ordering are not implied future guarantees.

## 9. Main risks and trade-offs

| Choice | Gain | Cost / risk | Change path |
|---|---|---|---|
| Modular monolith | Simpler delivery with explicit boundaries | Boundary drift | Add static module dependency checks; extract later with stable contracts |
| Shared PostgreSQL | Atomic state and fewer services | Database is a shared bottleneck/failure domain | Partition workload/pools, then split only with evidence |
| At-least-once | Recoverable delivery without claiming impossible HTTP exactly-once | Duplicate external side effects | Stable IDs, idempotent consumers, attempt history |
| No ordering promise | Higher concurrency and simpler retry model | Consumer must tolerate out-of-order events | Add scoped ordering only after product decision |
| Conditional BullMQ PG backend | Avoid separate Redis initially | More load on PostgreSQL; compatibility risk | Spike, benchmark, switch backend behind adapter |
| Snapshot delivery configuration | Reproducible historical target behavior | More versioning/storage and secret rotation complexity | Explicit versioned config and replay policy |

## 10. Approval required

This recommendation requires Product Owner and Technical Lead approval, plus Security Owner approval for tenant and secret boundaries. Technology adoption requires closure of T-049 and a compatibility spike. No approval is inferred from this document.

## 11. Related diagrams and documents

- [System context](03-system-context.md) · [Container architecture](04-container-architecture.md) · [Modules](05-module-and-domain-architecture.md)
- [Runtime flows](06-runtime-and-event-flows.md) · [Outbox](07-transactional-outbox-and-relay.md)
- [Technology selection](14-technology-and-tooling-selection.md) · [ADR index](../adr/README.md)
