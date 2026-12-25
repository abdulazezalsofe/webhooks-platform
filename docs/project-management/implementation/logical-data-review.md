# Logical data review for WP-012

## Ownership and constraints

| Record | Ownership and references | Constraint |
|---|---|---|
| Project | Organization | Unique ID within organization |
| Source | Organization and Project | Composite project ownership reference |
| Event | Organization, Project, Source | Source belongs to same project; request and provider identities scoped to Source |
| Destination | Organization, Project | Composite project ownership reference |
| Config version | Organization, Destination | Immutable version, unique per destination |
| Delivery | Organization, Event, Destination, config version | All references share tenant and approved project scope. Original unique per Event and Destination |
| Attempt | Organization, Delivery | Unique attempt number, append start and result evidence |
| Replay request and item | Organization, actor, original Delivery | Unique request key per actor scope and unique item per request and original Delivery |
| Outbox | Organization, aggregate and message version | Stable ID, due time and lease token. Reference ownership validated for each message type |
| Audit | Organization, actor, resource ID | Append facts without credentials or payload |

The Project relationship for Destination follows the approved project scope. Reject cross tenant references with composite foreign keys. Keep replay parent and new Delivery linked within the same tenant. A polymorphic Outbox reference needs explicit validation or typed references, not an unchecked foreign key.

## Transactions

Acceptance commits Event and Outbox together. Routing commits unique Delivery and dispatch intent together. Retry commits state, next due time and intent together. Replay commits each new Delivery, lineage, audit and dispatch intent together. Attempt evidence is append only. Conditional updates guard lease ownership and state transitions.

Retain tombstones under WP-005. Protect revoked secret material from use even if a version is referenced. Physical indexes, migration scripts and ORM choice require later verification.
