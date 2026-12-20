# Runtime and Event Flows

Status: Proposed target flows. Delivery semantics: at-least-once; duplicates and uncertain external outcomes are possible.

## 1. End-to-end flow

~~~mermaid
flowchart TD
  A["Provider POST"] --> B["Resolve Source / capture raw bytes"]
  B --> C["Verify signature and validate"]
  C --> D["Commit Event + Outbox"]
  D --> E["Return 2xx"]
  D --> F["Relay publishes stable job ID"]
  F --> G["Worker reloads DB state"]
  G --> H["Evaluate routing / fan-out"]
  H --> I["Commit Delivery + dispatch Outbox"]
  I --> J["Delivery Worker"]
  J --> K["Append Attempt evidence"]
  K --> L{"Outcome?"}
  L -->|"Success"| M["Succeeded"]
  L -->|"Retryable"| N["Persist next_attempt_at + dispatch intent"]
  L -->|"Exhausted"| O["Terminal DLQ"]
  O --> P["Authorized Replay creates new Delivery"]
~~~

## 2. Registration and Organization bootstrap

1. Receive registration over TLS and apply abuse controls.
2. Validate input and hash password with an approved adaptive password hash.
3. In one transaction create User, Organization and Owner Membership.
4. Commit, then issue session/credential using the approved authentication design.
5. Record security-sensitive administrative action in audit.

Rollback must leave no half-created Organization or Owner. If session delivery fails after commit, safe re-authentication must not duplicate bootstrap.

## 3. Authentication and authorization

Authentication resolves the principal. Authorization evaluates Organization membership, role and resource ownership for each command/query. Derive Organization from the authenticated principal; never trust an arbitrary organization_id header or body field. Every resource lookup is tenant-scoped before mutation or response.

## 4. Public webhook ingestion

~~~mermaid
sequenceDiagram
  participant P as Provider
  participant A as Ingestion API
  participant S as Source Resolver
  participant V as Signature Validator
  participant DB as PostgreSQL
  participant R as Outbox Relay
  participant Q as Queue
  P->>A: POST raw bytes + headers
  A->>S: Resolve public Source ID
  S-->>A: Source config + secret reference
  A->>V: Verify raw bytes and signature policy
  V-->>A: Valid / invalid
  A->>DB: BEGIN; insert Event + Outbox
  DB-->>A: COMMIT
  A-->>P: 2xx after commit
  R->>DB: Claim pending Outbox
  R->>Q: Publish stable message ID
  R->>DB: Mark published
~~~

Do not parse and re-serialize payload before verifying a signature defined over raw bytes. Invalid required signature is rejected before acceptance. DB transaction failure means no 2xx. Queue outage after commit does not undo acceptance; Relay retries.

## 5. Signature contract

The source-specific signature contract must define canonical bytes, algorithm, key ID/version, header grammar, encoding, timestamp tolerance, replay defense and rotation overlap. A generic HMAC verifier cannot guess every provider's canonicalization. Compare MACs in constant time. Public Source IDs are not authenticators.

## 6. Relay and queue execution

1. Relay claims a bounded batch in a short DB transaction using row lock and lease.
2. It commits claim before queue network I/O.
3. It publishes stable message ID and payload schema version.
4. On enqueue confirmation it acknowledges publication.
5. Crash after publish but before acknowledgement can republish; consumer must be idempotent.
6. Crash before publish is recovered after lease expiry.
7. Permanently malformed messages are quarantined and alerted, not silently retried forever.

## 7. Routing and fan-out

Worker reloads Event and configuration from PostgreSQL; job payload is a hint, not authority. Proposed fan-out is one Delivery per unique matched Destination. In one transaction insert Deliveries, their dispatch Outbox records and configuration version references. Rule precedence, no-match behavior and duplicate-match suppression remain pending decisions.

Each Destination has an independent Delivery lifecycle. Partial success is normal; Event-level summary must not hide it.

## 8. Destination delivery and retry

1. Load and conditionally claim Delivery.
2. Append attempt-start evidence.
3. Resolve Destination config and secret version.
4. Resolve DNS and reject unsafe addresses; connect only to validated public addresses while preserving TLS hostname verification.
5. Build outgoing signature using the approved canonical format.
6. Send HTTP outside DB transaction with bounded timeout.
7. Persist immutable attempt result (or unknown outcome) and Delivery transition atomically.
8. On retryable failure persist next_attempt_at and dispatch intent atomically.
9. On exhaustion transition to terminal DLQ.

A lost response may mean the Destination processed the request. Retrying can duplicate side effects; recipients need stable Event/Delivery IDs and their own idempotency.

## 9. DLQ and Replay

Replay is privileged: authorize actor/resource; validate eligibility and batch bounds; record actor/reason/request ID; create new Delivery rows and dispatch intent in one transaction; leave old Deliveries and Attempts unchanged. FR-RPL-02 includes batch replay; maximum size, partial-failure behavior and cancellation remain open.

## 10. Failure matrix

| Failure | Durable facts | Recovery | Verification |
|---|---|---|---|
| Invalid signature / malformed request | No accepted Event | 401 / 4xx contract | Signature and validation tests |
| DB fails before commit | No accepted Event | Provider retries; no 2xx | Transaction rollback test |
| DB commits; Relay down | Event + Outbox persisted | Relay resumes later | Stop Relay after commit |
| Publish succeeds; ack lost | Outbox may remain pending | Duplicate publish; idempotent handler | Crash at publish/ack |
| Routing worker crashes | Event/Outbox remain; transaction atomic | Redelivery and unique keys | Duplicate job test |
| Destination timeout after remote success | Outcome may be unknown | Retry may duplicate side effect | Fake server accepts then drops response |
| Worker crashes after send | Delivery persisted; result uncertain | Lease/reconciliation | Kill worker after request |
| 429 / 503 | Response received | Respect approved Retry-After/backoff | Retry tests |
| KMS unavailable | Ciphertext persists | Fail closed and alert | KMS outage test |
| Database restore | Restore point may omit later commits | Rebuild queue work from authoritative state | Restore drill |

Inject failures before and after each DB commit, claim, publish, outbound request, attempt result write and retry schedule transaction.

## 11. Related documents

- [Outbox](07-transactional-outbox-and-relay.md)
- [Delivery lifecycle](08-delivery-lifecycle-and-recovery.md)
- [Testing](18-testing-and-architecture-validation.md)
- [Failure recovery diagram](diagrams/21-failure-recovery.mmd)
