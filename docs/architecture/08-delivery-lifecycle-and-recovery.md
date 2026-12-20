# Delivery Lifecycle, Retry, DLQ and Replay

Status: Proposed state/policy. Invariants: INV-02, INV-03, INV-04, INV-05, INV-08. Numeric retry values pending T-024 and stakeholder approval.

## 1. Distinct concepts

| Concept | Meaning | Mutability |
|---|---|---|
| Event | Immutable accepted input from one Source | Core identity/payload evidence immutable; retention/redaction pending |
| Outbox Record | Durable instruction for asynchronous work | Lifecycle metadata changes; identity/payload immutable |
| Delivery | One logical Event-to-Destination lifecycle | State changes under guarded transitions; lineage preserved |
| Delivery Attempt | One outbound HTTP execution and observed/unknown result | Append-only evidence |
| Replay | Authorized request creating a new Delivery linked to prior record | New audit/lineage facts; old history unchanged |
| DLQ | Terminal state after approved automatic attempts exhausted | No automatic exit; explicit replay creates another Delivery |

## 2. Proposed state machine

~~~mermaid
stateDiagram-v2
  [*] --> Pending
  Pending --> InProgress: Claim
  InProgress --> Succeeded: Accepted response
  InProgress --> RetryScheduled: Retryable and budget remains
  InProgress --> FailedFinal: Permanent failure
  InProgress --> DLQ: Retry budget exhausted
  RetryScheduled --> Pending: Due and dispatch signal
  Succeeded --> [*]
  FailedFinal --> [*]
  DLQ --> [*]
~~~

Names are proposed. Define which HTTP statuses count as accepted response in the customer contract. There is intentionally no DLQ → Retry transition; replay creates a new Delivery.

## 3. Attempt evidence

Persist append-only attempt-start and attempt-result facts, or an append-only record with stage events. If Worker crashes after remote side effect but before result persistence, represent outcome as unknown; do not invent a timeout or assert nothing happened. Assign attempt numbers safely under Delivery claim/lock and enforce uniqueness.

## 4. Transition rules

| Current | Trigger | Next | Guard |
|---|---|---|---|
| Pending | Worker claim | InProgress | Atomic conditional claim and lease/version |
| InProgress | Accepted 2xx | Succeeded | Attempt result + state in one transaction |
| InProgress | Retryable, budget remains | RetryScheduled | Result + next_attempt_at + Outbox atomically |
| InProgress | Permanent failure | FailedFinal | Result + terminal reason atomically |
| InProgress | Retryable, exhausted | DLQ | Result + terminal transition atomically |
| RetryScheduled | Retry due | Pending | DB timestamp authoritative |
| DLQ | Authorized replay | Old stays DLQ; new starts Pending | Replay transaction and audit |
| Succeeded / FailedFinal | Replay permitted | Old remains terminal; new starts Pending | Explicit permission and lineage |

## 5. Failure classification proposal

Recommendation only; not an approved matrix.

| Failure | Suggested treatment | Caveat |
|---|---|---|
| HTTP 2xx | Success | Does not prove business processing |
| HTTP 3xx | Do not auto-follow; configuration/policy failure pending contract | Redirects introduce SSRF/credential-forwarding risk |
| HTTP 4xx | Usually terminal except explicitly selected codes | Repeating invalid request rarely helps |
| HTTP 408 / selected 425 | Potentially retryable | Exact policy approval needed |
| HTTP 429 | Retryable; respect bounded Retry-After | Avoid retry storms |
| HTTP 5xx | Retryable within finite budget | Destination may recover |
| DNS timeout | Retryable within budget | Distinguish temporary from persistent error where possible |
| NXDOMAIN / invalid host | Usually terminal | Persistent configuration failure |
| TLS certificate/hostname failure | Terminal or security hold | Never disable verification |
| Connection reset / timeout | Retryable; outcome may be unknown | Remote side effect may already have happened |
| KMS unavailable | Fail closed | No plaintext fallback |
| Local config/validation error | Terminal | Retry cannot fix invalid configuration |

Exact status mapping, attempt count, timeout and delay require Technical Lead/Product approval. Numeric values must be chosen with T-024 and measured tests.

## 6. Exponential backoff and jitter

Candidate formula:

~~~text
ceiling(n) = min(max_delay, base_delay * 2^(n - 1))
delay(n) = random(0, ceiling(n))   // full-jitter proposal
~~~

The formula is illustrative; base, cap, distribution, max attempts and total horizon are pending. Persist next_attempt_at in PostgreSQL. A delayed queue job may wake the Worker, but DB timestamp is authoritative.

For HTTP 429/503, parse Retry-After as delay-seconds or HTTP-date per RFC 9110 §10.2.3, clamp to approved bounds and record the chosen schedule.

## 7. Terminal behavior

- Automatic attempt budget must be finite.
- Exhaustion moves Delivery atomically to DLQ and satisfies INV-08.
- A terminal non-retryable failure may be FailedFinal; whether it also appears in DLQ is a Product decision.
- DLQ does not imply Event is globally failed; sibling Destinations may have succeeded.
- No scheduler may automatically select terminal DLQ Deliveries.

## 8. Replay contract

FR-RPL-01 requires single replay for successful, failed or DLQ Delivery. FR-RPL-02 requires batch replay of failed Events in a time window. A replay request should:
- authorize actor and tenant/resource scope;
- identify selected original Event/Delivery records;
- validate eligibility and destination availability;
- record actor, reason and request identity as approved;
- enforce maximum selection/rate limits once approved;
- create a new Delivery per selected Event/Destination per approved semantics;
- append audit and lineage;
- persist dispatch intent atomically;
- report partial selection/creation results without rewriting history.

Use request idempotency key and batch identity if approved to prevent repeated clicks creating unbounded replay batches.

### Configuration snapshot

GAP-020 asks whether retries/replays use current or original config. Proposed default: snapshot effective Destination URL, non-secret headers and routing/config version when Delivery is created. Secret key version and rotation overlap are separately governed. Replay creates a new Delivery under explicit approved rule; never mutate original Delivery config/history.

## 9. Partial success and ordering

Each Delivery belongs to one Destination (INV-03). Failure at Destination A does not set Destination B's state. Event view aggregates Deliveries without implying all succeeded or failed together.

PRD does not define ordering. Multiple Workers, retries and queue redelivery can reorder. Do not claim global or per-Source ordering. Future ordered mode requires key/partition contract, concurrency policy, timeout behavior and approval under GAP-005.

## 10. Recovery

| Failure | Recovery |
|---|---|
| Worker dies before request | Lease expires; same logical Delivery becomes eligible |
| Worker dies during/after request | Outcome unknown; retry may duplicate side effect |
| Attempt result + Delivery update | Same transaction prevents partial state |
| Retry persisted but queue job missing | Reconciliation finds due DB row and republishes |
| DLQ committed | No auto-retry; terminal until replay |
| Replay transaction fails | No partial new Delivery/audit |
| Batch replay partial | Each created item has lineage and idempotency; result records partial outcome |

## 11. Related diagrams and sources

- [Delivery state machine](diagrams/13-delivery-lifecycle-state.mmd)
- [Retry schedule](diagrams/14-retry-backoff-flow.mmd)
- [DLQ / Replay](diagrams/15-dlq-replay-sequence.mmd)
- [RFC 9110 Retry-After](https://www.rfc-editor.org/rfc/rfc9110.html#name-retry-after)
- [PostgreSQL transactions](https://www.postgresql.org/docs/current/tutorial-transactions.html)
