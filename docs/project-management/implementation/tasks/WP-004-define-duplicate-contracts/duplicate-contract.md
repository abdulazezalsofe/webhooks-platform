# WP-004 — Duplicate contracts

Status — Approved for project design by the project owner in the conversation.

## Identity rules

| Boundary | Proposed identity and behavior |
|---|---|
| Inbound request | Organization + Source + client request key. Store key and payload fingerprint with Event and Outbox in one transaction. Matching retry returns committed acceptance. Different payload returns 409. No key creates a new Event. |
| Provider event | Organization + Source + provider event ID when supplied by the provider contract. Compare fingerprints and reject conflicting reuse. Never infer identity from payload alone. |
| Queue | Outbox ID and message schema version. Queue dedupe is temporary. Reload authoritative state and reject inconsistent references. |
| Fan-out | One original Delivery per Organization, Event and Destination. Persist routing version and evaluation completion including no match. |
| Delivery creation | Unique original identity above. Replay uses replay request and item identity to create a new Delivery linked to the original. |
| Worker | Delivery ID and lease token. Guard state transitions and append attempt evidence. Expired leases permit recovery; unknown network outcomes may cause repeated external effects. |
| Replay request | Organization, actor scope and request key. Store fingerprint of selection and per-item results. Same request returns recorded result; changed selection returns 409. |

## Concurrency and retention

Database uniqueness arbitrates concurrent inserts. Wait for the winning transaction to commit before returning its result. Rollback leaves no accepted identity. Commit Event and Outbox together; commit Delivery and dispatch intent together. Reject stale lease completion. Queue acknowledgement loss can produce duplicate publication.

Proposed inbound and replay request key window is 24 hours from commit. Retain original delivery uniqueness for its history lifetime. After key expiry a repeated request may create new work. Use a stable fingerprint of raw payload bytes and relevant contract fields. Do not log payloads. Confirm the window against provider retry contracts before implementation.

INV-02 permits repeated network delivery. Consumers must handle duplicates using stable delivery identifiers. See ADR-0004 for Outbox recovery.
