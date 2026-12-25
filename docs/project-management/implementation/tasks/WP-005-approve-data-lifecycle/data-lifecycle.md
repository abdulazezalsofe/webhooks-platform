# WP-005 — Data lifecycle

Status — Approved by the project owner in the conversation for project data lifecycle design. Legal hold authority and applicable legal obligations must be established before operational use.

## Approved project retention periods

These project defaults are subject to applicable privacy obligations and authorized holds.

| Data | Proposed retention and disposal |
|---|---|
| Event payload | 30 days from acceptance. Delete payload and sensitive headers after expiry. Deny replay when unavailable. |
| Event metadata | 90 days from acceptance. Retain minimal tombstone and lineage while referenced. |
| Delivery and Attempt | 90 days after terminal state. Append evidence; no application edits. Controlled expiry must preserve required lineage and audit. |
| Outbox | Pending and quarantined records remain until resolved. Published records expire 7 days after reconciliation safety checks. |
| Audit | 365 days from action. Store actor, scope, action and outcome without secrets or payload. |
| API key verifier | Deny use immediately on revoke. Retain only for an approved investigation window, then delete verifier. |
| HMAC secret | Revoke access immediately. Destroy retired ciphertext and key material when no permitted use or hold remains. |
| Configuration version | Retain non-secret versions while referenced. Remove when references and approved retention expire. |
| Backups | 35 days maximum proposed. Restrict access and expire copies on schedule. |

## Deletion and restore

Use an authorized, audited deletion workflow with a durable deletion ledger. Redact sensitive data from logs and traces at capture. Preserve minimal opaque IDs and lineage where permitted. Never expire active work silently. Prevent deletion of referenced rows until dependencies are resolved or tombstoned.

Legal holds require a documented authorized owner, scope, review date and release process. Hold decisions and exceptions require Privacy/Legal approval. Append-only Attempt evidence remains immutable during its retention period. Any authorized privacy deletion must be separately audited.

On restore, isolate the restored system, replay deletion ledger entries newer than the backup and verify suppression before allowing traffic. Retain the ledger long enough to cover all recoverable backups. Deny replay when payload is expired or destination disabled. Preserve original Delivery and Attempt history.

## Open decisions

Approve periods, investigation window, legal hold authority, deletion exceptions and backup expiry with Product and Privacy/Legal owners. No regulatory compliance claim is made.
