# Container Architecture

| Field | Value |
|---|---|
| Status | Proposed target containers and processes |
| View | C4-style Container |
| Implementation status | None of these containers exists in the inspected repository |

## 1. Logical containers and runtime processes

A container in this view is a major runtime/deployable unit, not necessarily a Docker image or microservice. The recommended backend codebase can produce separate processes from the same build.

| Container / process | Responsibility | Technology candidate | Data access | Scaling and failure behavior |
|---|---|---|---|---|
| Dashboard client | User interface for configuration, events and operations | React + TypeScript + Vite is a candidate only | Management API; no direct DB | Static assets can scale independently; unavailable UI does not stop delivery |
| Management + Ingestion API | Human authentication, resource management, public webhook ingress, validation and durable acceptance | Node.js + NestJS; HTTP adapter unselected | PostgreSQL through application ports | Horizontal replicas behind TLS proxy; DB unavailability means no durable acceptance and no 2xx |
| Outbox Relay | Claims committed dispatch records and publishes durable job notifications | Same codebase, dedicated process | PostgreSQL; queue adapter | Multiple replicas claim with DB locking/leases; if queue unavailable, records stay pending |
| Delivery / Routing Workers | Evaluate routing, create per-destination deliveries, send HTTP, classify result and schedule retries | Same codebase, dedicated worker process | PostgreSQL; queue client; outbound HTTP | Horizontal scale with concurrency limits; crash may create duplicate attempts and must be safe |
| PostgreSQL | Durable system of record for tenant data, Events, Outbox, Deliveries and Attempts | PostgreSQL 18.x proposed | Primary persistent store | Single DB outage blocks writes; managed HA/PITR are hosting choices requiring approval |
| Queue backend | Wake-up and execution scheduling for background jobs | BullMQ 6 PostgreSQL backend conditional; Redis alternative | Separate schema/pool or dedicated Redis | Queue loss/outage must not erase authoritative work; outbox can republish |
| KMS / key protection | Protects HMAC secret encryption keys / DEKs | Cloud KMS or controlled KEK provider | Secret metadata and ciphertext in DB; key operations external | KMS outage affects decrypt/sign/verify operations; define cached key policy and fail-closed behavior |

## 2. Container interaction diagram

~~~mermaid
flowchart TB
  Browser["Dashboard Client"]
  Internet["External Providers / Internet"]
  API["API Process"]
  Relay["Outbox Relay Process"]
  Queue["Queue Adapter / Backend"]
  Worker["Worker Process"]
  PG[("PostgreSQL System of Record")]
  KMS["Key Protection Service"]
  Dest["Customer HTTP Destinations"]
  Browser -->|"HTTPS"| API
  Internet -->|"Webhook POST"| API
  API -->|"Transaction: Event + Outbox"| PG
  Relay -->|"Claim / acknowledge Outbox"| PG
  Relay -->|"Publish stable job ID"| Queue
  Queue -->|"At-least-once job"| Worker
  Worker -->|"Read authoritative state / update Delivery"| PG
  Worker -->|"Decrypt key when authorized"| KMS
  Worker -->|"Signed HTTP POST"| Dest
  Worker -->|"Persist attempt / next schedule"| PG
~~~

## 3. Process responsibilities and contracts

### API process

- Accepts Management API and Public Ingestion traffic.
- Captures raw request bytes before JSON parsing for signature verification.
- Creates Event and Outbox in the same DB transaction.
- Sends success only after transaction commit.
- Does not call Queue.add as the only dispatch durability mechanism.
- Enforces organization-scoped authorization on every Management API operation.

### Relay process

- Polls unpublished outbox records using short claim transactions.
- Publishes a stable message identity to the configured queue transport.
- Acknowledges only after transport confirms enqueue.
- Recovers expired leases and retries failed publishes.
- Does not own domain Delivery status.

### Worker process

- Receives job identity and minimal routing metadata, not an authoritative tenant claim.
- Reloads Event, Destination, routing snapshot and Delivery state from PostgreSQL.
- Applies idempotency and conditional state transition.
- Performs outbound request outside long-running DB transaction.
- Stores outcome and durable next action.
- Does not interpret queue success as customer delivery success.

## 4. Deployment and resource isolation

The initial deployment may use one container image with different commands/entrypoints for API, Relay and Worker. This keeps build and version consistency while allowing per-process replica counts and resource limits. Do not use the same process count or concurrency for every workload by default.

PostgreSQL connection budgets must account for:
- API pools across replicas;
- Relay pools;
- Worker pools;
- BullMQ PostgreSQL backend pools and dedicated LISTEN connections if selected;
- migrations and operational sessions;
- provider connection limits and safety reserve.

Set explicit pool limits and graceful shutdown. Avoid connection-count growth proportional to uncontrolled worker concurrency.

## 5. Queue backend boundary

The Queue interface should expose only operations the application requires: publish with stable message identity, consume job identity, and report transport outcomes. Queue implementation must not leak BullMQ types into Domain modules. The actual backend remains pending T-049 and T-057 compatibility testing.

## 6. Failure behavior

| Failure | API behavior | Background behavior |
|---|---|---|
| PostgreSQL unavailable | Return non-success; never claim durable acceptance | Stop state transitions; reconnect with bounded backoff |
| Queue unavailable | Once Event + Outbox commit, source still receives accepted response | Relay leaves records pending and retries |
| Relay crashes | No impact on committed Event | Lease expires and another Relay reclaims |
| Worker crashes | Already committed Event remains | Job may redeliver; Delivery state and stable IDs suppress duplicate logical creation |
| KMS unavailable | Operations requiring secret fail closed | Retry only under bounded operational policy; no plaintext fallback |
| Customer Destination unavailable | No effect on ingestion acceptance | Record attempt failure and schedule retry according to policy |

## 7. Related documents

- [Modules](05-module-and-domain-architecture.md)
- [Outbox and Relay](07-transactional-outbox-and-relay.md)
- [Deployment](15-deployment-and-infrastructure.md)
- Diagram sources: [Container](diagrams/02-container-architecture.mmd), [Deployment](diagrams/06-deployment-topology.mmd)
