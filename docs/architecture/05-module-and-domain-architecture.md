# Module and Domain Architecture

| Field | Value |
|---|---|
| Status | Proposed module model |
| Style | Modular Monolith + pragmatic DDD |
| Implementation status | Restricted bootstrap only under WP-050 and WP-051; boundaries are target design |

## 1. Domain language

- **Source:** configured ingress endpoint and verification policy for one upstream integration.
- **Event:** immutable accepted input, including source identity, received timestamp and retained payload evidence.
- **Routing Rule:** tenant-owned configuration that matches Event Type and selects Destination(s).
- **Destination:** customer-controlled HTTP target and signing configuration.
- **Delivery:** one logical attempt to deliver one Event to one Destination. It has an independent lifecycle.
- **Delivery Attempt:** immutable evidence of one network attempt and its result/unknown outcome.
- **Outbox Record:** durable intent to initiate an asynchronous action after a database transaction commits.
- **Replay:** explicit creation of a new Delivery linked to an earlier Delivery/Event; history is not rewritten.
- **DLQ:** terminal operational state for a Delivery that exhausted its approved automatic retry policy.

## 2. Module responsibility and ownership

| Module | Owns | Public application interface | Must not own |
|---|---|---|---|
| Identity | User credentials, identity/session state | Register, authenticate, revoke session | Tenant business resources |
| Organizations | Organization, Membership, role policy | Create organization, manage memberships, authorize principal | Event delivery logic |
| Projects | Project lifecycle and tenant ownership | Create/update/list Project within Organization | HMAC calculations or HTTP sends |
| Sources | Source endpoint metadata and source secret references | Create/disable Source, resolve Source credential version | Queue internals |
| Ingestion | Request validation and durable acceptance orchestration | Accept raw request and return acceptance result | Routing rule ownership |
| Events | Event identity, immutable payload metadata and retrieval | Persist/query Event | External HTTP transport |
| Outbox | Durable dispatch messages, claim, lease, publish acknowledgement | Enqueue dispatch intent in caller transaction; relay pending records | Business decision which Destination matches |
| Destinations | Destination URL/configuration versions and outbound secret references | Create/update/disable Destination; authorize safe delivery config | Worker lifecycle |
| Routing | Rule evaluation and fan-out selection | Evaluate Event snapshot; propose matched unique Destinations | HTTP call implementation |
| Delivery | Delivery state, Attempts, retry policy, DLQ and replay lineage | Create/update state through guarded transitions; replay use cases | UI rendering |
| Audit | Security/administrative audit facts | Append authorized action record | Application debug logging |
| Observability | Correlation, logs, metrics and tracing adapters | Instrumentation ports | Product state of record |

These modules are proposed logical boundaries, not a requirement to create one package or database schema per module. A module may contain Domain, Application and Infrastructure subpackages only where complexity warrants it.

## 3. Dependency rules

~~~mermaid
flowchart TD
  Presentation["Controllers / Consumers"]
  Application["Application Use Cases"]
  Domain["Domain Model / Policies"]
  Ports["Ports: Repository, Queue, HTTP, Key Protection"]
  Adapters["Infrastructure Adapters"]
  Stores["PostgreSQL / Queue / HTTP / KMS"]
  Presentation --> Application
  Application --> Domain
  Application --> Ports
  Adapters --> Ports
  Adapters --> Stores
~~~

Allowed:
- Presentation → Application use cases.
- Application → Domain and declared ports.
- Infrastructure adapters → ports and external technology.
- One module → another module's documented public application contract.

Forbidden:
- Domain → NestJS, ORM, queue library, HTTP client, SDK or environment access.
- Direct writes to another module's tables/repositories.
- Circular module imports.
- Passing ORM entities into cross-module contracts.
- Treating shared utilities as a hidden common business module.
- Trusting Organization ID from job payload without loading/validating authoritative DB ownership.

## 4. Proposed aggregate boundaries and invariants

| Aggregate / consistency boundary | Core invariant | Transaction expectation |
|---|---|---|
| Organization + initial Membership | Registration creates one Owner membership | One transaction |
| Project | Belongs to exactly one Organization | Tenant ownership validated by FK |
| Source + key version reference | Source is scoped to Project and Organization | Config/secret metadata atomic; secret encryption outside or safely coordinated |
| Event acceptance | Event + Outbox dispatch intent commit together | One DB transaction before 2xx |
| Destination + config version | Destination config is tenant-owned and versioned | Version changes are atomic |
| Routing evaluation | Each unique matched Destination gets independent Delivery | Delivery + dispatch Outbox records commit together |
| Delivery | One Event + one Destination; terminal transitions guarded | Conditional DB update / transaction |
| Attempt evidence | Historical Attempt records are append-only | Start/result evidence appended, not overwritten |
| Replay | New Delivery links to original and preserves history | New Delivery + dispatch intent + audit atomically |

## 5. Domain and infrastructure components

### Ingestion pipeline
- Raw body capture adapter.
- Source resolver.
- Signature verifier adapter.
- Content validator.
- Durable acceptance use case.
- PostgreSQL Event repository and Outbox writer.

### Relay
- Outbox claim repository.
- Lease/expiry policy.
- Transport publisher.
- Published acknowledgement and bounded retry.
- Poison-message quarantine and alerts.

### Delivery
- Routing evaluator.
- Fan-out planner.
- Delivery creator.
- Queue adapter.
- Destination safety resolver.
- HTTP sender.
- Signature generator.
- Failure classifier and retry policy.
- DLQ and replay use cases.

## 6. Cross-module contracts

Contracts should use stable IDs and explicit versioned payloads. Queue messages contain an event/delivery/outbox ID plus schema version and correlation metadata; consumers reload business data from PostgreSQL. Public interfaces return application DTOs, not TypeORM entities. A contract version change must be backward-compatible during rolling deployment or blocked behind an ordered migration.

## 7. Dependency graph

~~~mermaid
flowchart LR
  Identity --> Organizations
  Organizations --> Projects
  Projects --> Sources
  Sources --> Ingestion
  Ingestion --> Events
  Ingestion --> Outbox
  Events --> Routing
  Destinations --> Routing
  Routing --> Delivery
  Delivery --> Outbox
  Delivery --> Audit
  Outbox --> QueuePort["Queue Port"]
  Delivery --> HttpPort["HTTP Port"]
  Sources --> KeyPort["Key Protection Port"]
  Destinations --> KeyPort
  Audit --> Observability
~~~

Arrow direction means a compile-time or application-contract dependency. The diagram is a target dependency map; implementations may invert dependencies through tokens/interfaces.

## 8. Testing boundaries

Each Domain module is tested without infrastructure. Module integration tests verify public contracts. DB integration tests verify cross-module constraints and transactions. Architecture tests must fail when Domain imports framework or infrastructure packages, or modules depend cyclically.

## 9. Open boundaries

The Project-to-Destination scope, Source ownership cardinality, routing precedence, unique Delivery key, and role/action policy require decisions under GAP-003, GAP-004, GAP-007 and GAP-018. The module map deliberately does not pretend those choices were approved.

## 10. Related diagrams

- [Module dependency](diagrams/03-module-dependencies.mmd)
- [Bounded contexts](diagrams/04-bounded-contexts.mmd)
- [Components](diagrams/05-component-architecture.mmd)
- [Data ownership](diagrams/18-data-ownership.mmd)
