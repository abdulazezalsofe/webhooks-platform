# Webhooks Platform — Project Charter

| Field | Value |
|---|---|
| Status | Source-aligned draft; Product Owner approval pending |
| Baseline | Project Requirements Document v1.0 — December 2026 (`Draft for Development`) |
| Prepared | 2026-12-11 |

## Product & Problem

**Webhooks is a multi-tenant SaaS platform that receives webhook events from external providers, validates and durably records them, routes them to customer-configured HTTP destinations, and manages delivery, retries, failed deliveries, replay, and delivery visibility.**

Companies integrating services such as payment, source-control, and commerce providers otherwise have to build and operate this infrastructure themselves. They must handle unavailable customer servers, processing that exceeds a provider's response window, duplicate deliveries, potentially late/out-of-order events, retries that must not overwhelm a destination, and permanently failing events that must remain visible and recoverable rather than being lost or retried forever. The problem is the repeated engineering and operational burden—not the absence of a particular queue, database, framework, or microservice architecture.

## Target Customers & Value

The PRD names five target groups; it does not rank or validate them as personas:

| Target group | Need and practical value |
|---|---|
| Backend Developers | Receive provider webhooks without building the supporting infrastructure; gain managed ingestion, validation, routing, retries and replay. |
| SaaS Companies | Integrate multiple providers using one central service instead of maintaining separate webhook infrastructure. |
| FinTech Companies | Reduce operational risk around important financial events through durable acceptance and recoverable delivery. |
| E-commerce Platforms | Centrally route and monitor order/shipping events from multiple providers. |
| Large Engineering Teams | Monitor many sources and destinations through a shared event and delivery view. |

The platform takes on reusable infrastructure work that would otherwise be implemented and operated by each customer team. `2xx` means the event has been durably recorded; downstream processing need not finish within the provider's response window. Failed deliveries are retried and eventually isolated in a DLQ. Customers can inspect outcomes and attempt history and initiate replay without rewriting historical records.

**Delivery is at-least-once, not exactly-once.** Duplicate delivery remains possible and consumers must handle it safely.

## MVP & Business Success

The MVP is intended to validate a useful webhook infrastructure product with real teams—not to match the feature breadth of mature competitors.

Source-defined business goals:

1. Validate real commercial demand through **3–5 pilot companies** actively using the product before expansion.
2. Provide a simpler, clearer alternative with excellent Developer Experience.
3. Build a product that could support Usage-Based Pricing by event volume later; this is not an MVP billing commitment.
4. Reach an initial version that one developer can operate within a reasonable period.

The PRD does not define numerical thresholds for activation, event volume, delivery success, latency, retention, or paid conversion. These belong in separate success-metric decisions; this Charter invents none.

## Engineering Learning Goal — Separate from Business Success

The project is also intended to develop Backend Engineering and System Design skills toward Senior / Staff level, including reliable event processing, data consistency, failure recovery, security and observability. This is a personal learning objective—not a customer promise, product KPI, or substitute for commercial validation. Technical sophistication alone does not prove market demand.

## MVP Scope

The PRD classifies these as **Included in MVP**:

- User registration, Organization creation and basic RBAC.
- Projects, Sources and webhook ingestion; durable event persistence through Transactional Outbox.
- Destinations and basic Routing Rules.
- Delivery with Exponential Backoff retry; DLQ and Event Replay.
- API Keys and HMAC signing for sources and destinations.
- Basic event-monitoring Dashboard.

The PRD classifies **Enterprise SSO, Multi-region delivery, custom Workflow Engine, advanced payload transformations, dozens of packaged provider integrations, AI routing, complex multi-tier billing, and Kafka/full Microservices architecture** as Deferred.

## Product Boundaries — Out of Scope

Explicitly outside the current product concept:

- An end-customer-facing portal for the customer's customers.
- Non-HTTP delivery protocols (for example, gRPC or WebSockets).
- Hosting or executing customer-supplied code.
- Contractual SLAs during MVP.

This is not a general-purpose Workflow Engine or automation platform. The plan's `TypeScript`, `NestJS`, `PostgreSQL`, `Redis`, `BullMQ`, and `Docker Compose` references are preliminary assumptions, not technology decisions ratified here.

## Non-Negotiable Constraints & Approval

- Return `2xx` only after durable event persistence (`INV-01`); promise at-least-once only (`INV-02`).
- Each Delivery belongs to one Destination (`INV-03`); Attempts are append-only (`INV-04`); replay creates a new Delivery and preserves history (`INV-05`).
- Enforce Organization data isolation (`INV-06`). Exhausted deliveries enter DLQ and are not automatically retried thereafter (`INV-08`).
- `INV-07` conflicts with HMAC secret use and is not silently resolved here. See [GAP-001](requirements-gaps.md#gap-001--hmac-secret-storage-conflict).

Aligned with PRD v1.0 §§1–11 and `Webhooks_Project_Task_Plan.md` §0/T-001. This is a source-based draft, not an approved product decision: no Product Owner approval was supplied. Changes to customers, business goals, MVP scope, or Out of Scope require explicit approval and updates to this Charter and the PRD. See the [Requirements Gaps Audit](requirements-gaps.md) for unresolved requirements.