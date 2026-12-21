# Engineering decision closure

Status — Proposed for review. No stakeholder approvals recorded. This document supplements the source baseline; it does not amend it. Decision IDs below refer to proposed records in [ADR index](../adr/README.md).

## 1. Evidence and verification

Evidence paths below are relative to docs/architecture unless otherwise specified. Severity describes the consequence of leaving the decision open. Confirmation establishes a documentation finding, not a deployed defect.

| Finding | Verification | Evidence and existing behavior | Severity, impact and required decision |
|---|---|---|---|
| F-01 | CONFIRMED | ../product/requirements-gaps.md GAP-001 and 11 §3 distinguish hash-only INV-07 from recoverable HMAC use. | Critical. Hash-only storage cannot reproduce a MAC; integration fails. Approve separate credential policies. |
| F-02 | CONFIRMED | 05 §9, 10 §6 and ../product/requirements-gaps.md GAP-003/004/018 leave resource permissions open. | Critical. Cross-tenant access or privilege escalation threatens customer data. Approve matrix and ownership. |
| F-03 | CONFIRMED | 10 §7, 07 §6 and 08 §8 distinguish several identities without a complete contract. | High. Duplicate events or replay storms can cause repeated effects. Approve scope, windows and conflicts. |
| F-04 | CONFIRMED | 09 §10 and 11 §8 leave retention and deletion open. | High. Unbounded sensitive data and broken history are risks. Approve data lifecycle. |
| F-05 | CONFIRMED | 08 §§4–7 labels classification and numeric policy proposed. | High. Retry storms or premature failures affect customers. Approve bounded policy. |
| F-06 | CONFIRMED | 06 §9 and 08 §8 retain FR-RPL-02 but leave bounds and partial outcomes open. | High. Unbounded or repeated replay can duplicate effects. Approve batch contract. |
| F-07 | CONFIRMED | 11 §5 and 12 TH-05/15 prescribe connection-time checks as proposals. | Critical. DNS rebinding can expose internal services. Approve safe egress and test it. |
| F-08 | CONFIRMED | 08 §8 and ../product/requirements-gaps.md GAP-020 propose snapshots without approved replay policy. | High. Old events could reach unintended targets. Approve version selection. |
| F-09 | PARTIALLY CONFIRMED | 14 §§2,8 and 07 §7 document candidates, no lockfile. Official docs describe backend factories; exact installed compatibility is unverified. | High. Adoption without a spike risks deployment failure. Approve bounded compatibility investigation. |
| F-10 | CONFIRMED | 07 §§5–10 describes leases and reconciliation; 06 §10 notes ambiguous outcomes. | High. Lost signals or duplicate publication can strand or repeat work. Specify recovery and prove it. |
| F-11 | CONFIRMED | diagrams/17-proposed-erd.mmd links Event to Outbox only; 09 §§2,5 includes versions, replay, audit and generic aggregate dispatch. | High. ERD omits relationships needed for transaction review. Extend logical design after approval. |
| F-12 | PARTIALLY CONFIRMED | 00 §3 and ../product/project-charter.md header cite external PRD and Task Plan; neither is in the local tree. | High. Source authority cannot be independently checked locally. Obtain original versions and signoff. |
| F-13 | CONFIRMED | ../adr/README.md lists D-01–D-16 and reserves accepted records for actual approval. | Medium. Backlog is not an approval trail. Record proposed decisions with explicit owners. |

## 2. Resolution designs

All defaults below are PROPOSED, subject to owner approval and measurement. Links to requirements refer to 01 §§2–4 and 16 §2.

### F-01 — Credentials

For FR-IAM-03 store a random API key verifier and non-secret lookup prefix, show the key once and enforce revocation on every authentication. Inbound FR-ING-04 verifies provider-defined canonical raw bytes and outbound FR-DEL-01 computes a MAC. A one-way hash cannot supply either key. Prefer authenticated envelope encryption with a per-secret DEK, unique AEAD nonce, tenant/resource/version associated data and KMS-wrapped DEK. Limit decrypt permission to the signing/verifying adapter. A supported KMS MAC operation avoids plaintext application access but requires latency and algorithm validation. Never log secrets. Rotate by introducing a version with explicit activation and overlap, then revoke the old version. Revocation overrides snapshots; reject unavailable or revoked keys. Approve INV-07 amendment with Product and Security. Test wrong tenant AAD, rotation, revocation and KMS failure.

### F-02 — Authorization

Only Viewer read-only and role names are source-derived. All cells below are proposals. Organization is the tenant boundary; Project is a proposed child scope. Require authenticated membership or scoped API credential, tenant-scoped lookup and action permission. Deny by default.

| Resource and action | Owner | Admin | Developer | Viewer |
|---|---|---|---|---|
| Organization read | Yes | Yes | Yes | Yes |
| Organization delete/transfer | Yes | No | No | No |
| Membership manage | Yes | Except Owners and self | No | No |
| Project read | Yes | Yes | Yes | Yes |
| Project create/update | Yes | Yes | Yes | No |
| Source, Destination, Rule read | Yes | Yes | Yes | Yes |
| Source, Destination, Rule write | Yes | Yes | Yes | No |
| API key create/revoke | Yes | Yes | Project scope only | No |
| Event, Delivery, Attempt read | Yes | Yes | Yes | Yes |
| Replay single/batch | Yes | Yes | Yes | No |
| Audit read | Yes | Yes | No | No |

Protect last Owner, deny self-elevation and verify role assignment inside the mutation transaction. Require project scope for machine credentials. Jobs carry IDs only; reload ownership and enforce resource consistency before acting. Preserve actor and authorization evidence for replay; recheck revocation policy before execution. Alternative project memberships increase policy complexity; revisit if required. Test every cell, cross-tenant IDs and concurrent last-Owner removal. Product and Security approve.

### F-03 — Identity boundaries

| Boundary | Proposed identity, scope and persistence | Conflict, concurrency and recovery |
|---|---|---|
| Inbound request | Source + explicit request key, unique in DB for approved window | Same canonical payload hash returns prior acceptance after commit; different hash returns 409. Concurrent inserts resolve via unique constraint. No key means new Event. |
| Provider event | Source + provider event ID where contract supports it; retain mapping for approved window | Compare payload hash; reject conflicting reuse, never silently merge. Atomic with Event. Do not infer identity from payload alone. |
| Queue | Outbox ID and schema version in job | Queue dedupe is temporary; reload DB and apply guarded transitions. Repeated ID with inconsistent reference quarantined. |
| Fan-out | Event + Destination for original delivery, unique under approved routing policy | Insert atomically with dispatch intent; conflict reload existing result. Persist evaluation version, including no-match completion. |
| Delivery creation | Original logical key above; replay uses new request/item identity | Unique constraints arbitrate concurrent creation. Retain while history is required. |
| Worker | Delivery ID + lease token/version; durable Attempt number | Conditional claim, append start/result; stale completion cannot overwrite newer state. Lease expiry does not prove HTTP was unsent. Unknown outcome may retry. |
| Replay | Tenant + actor scope + request key, stored request fingerprint and item results | Same request returns stored result; changed selection returns 409. Unique request and item keys handle races. Retain for approved retry window. |

Product and Technical Lead approve dedupe scope/window and routing identity. Expiry permits a later repeat. Test simultaneous requests, conflicting payloads and crashes around commits.

### F-04 — Data lifecycle

Proposed starting defaults for review, not legal requirements — payload 30 days, metadata and Attempts 90 days, audit 365 days, published Outbox 7 days after reconciliation safety window, backups 35 days. Short payload retention limits exposure; longer metadata supports investigations. Pending/quarantined Outbox is retained until resolved. Never expire active work silently. Keep minimal tombstones for expired payloads, prohibit replay without payload and preserve lineage. Append-only evidence excludes raw secrets and permits controlled privacy deletion with audited authorization. Delete expired verifier material after revocation and approved investigation window; destroy retired secret versions only after no permitted use remains. Retain non-secret configuration versions while referenced. Backups expire separately; after restore reapply deletion ledger before service exposure. Privacy/Legal and Product approve periods, holds and deletion exceptions. Test expiry, foreign keys, restore and redaction.

### F-05 — Retry

Proposed global defaults — 5 total network attempts including the first, maximum age 24 hours, connect timeout 3 seconds, total attempt timeout 10 seconds, response capture 16 KiB, base delay 5 seconds capped at 15 minutes. These bound resource use while allowing transient recovery; validate under pilot load. Use full jitter uniform from zero to min(cap, base × 2^(n−1)) after attempt n. Respect valid Retry-After for 429/503 as a minimum, bounded by remaining age; if beyond horizon terminate to DLQ rather than retry early.

2xx succeeds. 408, 429, 5xx, connection reset, temporary DNS and timeouts are retryable. Other 4xx, redirects, invalid URL, blocked address and certificate/hostname failures are terminal. Distinguish temporary DNS from NXDOMAIN, proposed terminal. Do not follow redirects. KMS failure is an infrastructure failure, fail closed and reschedule under a bounded operational budget without claiming a network attempt. Persist attempt start before sending; count starts conservatively after crash, even if send is uncertain. Persist result, state and next dispatch intent atomically. Unknown outcome is explicit and may duplicate remote effects. Exhaustion or age limit enters DLQ; permanent failure enters FailedFinal, subject to product approval. Test clock boundaries, lost response and restart. Technical and Product owners approve.

### F-06 — Replay

Proposed batch selects failed/DLQ Deliveries by tenant-scoped time window, stable ID ordering and a frozen selection; explicit IDs for single replay may include succeeded records per FR-RPL-01. Require replay permission per resource. Proposed limit 100 items per request and 5 requests/minute per tenant to constrain amplification. Reject over-limit requests before creating items. Store request key and fingerprint, selection and actor; report per-item pending/created/rejected with sanitized reason. Process items independently with unique request/item keys and atomic new Delivery + lineage + audit + Outbox. Retry interrupted items without duplicating created ones. Keep originals unchanged. Missing payload or disabled destination rejects item. Proposed replay uses current approved configuration after explicit preview; record version. Product/Security approve bounds, eligibility and configuration choice.

### F-07 — Outbound safety

Propose HTTPS only, no userinfo, approved ports, no redirects. Normalize hostname and parse IP literals using a mature parser. Reject loopback, private, link-local, multicast, unspecified, reserved and metadata addresses for IPv4/IPv6 including mapped forms. At connection time resolve all addresses, reject prohibited answers and pin the chosen validated address to the actual socket while preserving original Host, SNI and certificate verification. Prevent proxy environment or connection reuse from bypassing the validated target. Revalidate each new connection. DNS validation at save time is advisory. Enforce network egress denial independently. Bound DNS, connect, total time, response size and concurrency. Fail closed on validation errors. Test rebinding, mixed answers, redirects, IP encodings and TLS mismatch. Security approves policy.

### F-08 — Configuration

Always-current configuration makes edits affect in-flight work; Event snapshots capture too early for routing decisions. Prefer immutable non-secret Destination config and retry policy references at Delivery creation. Automatic retries use that version, with current revocation/disable safety checks overriding it. Snapshot headers, URL, timeouts and policy, never plaintext secrets. Record signing key version and permit rotation only under explicit overlap policy; revoked keys stop send. Replay creates a new Delivery using current approved configuration after preview and audit. Product and Security must decide rotation compatibility and replay defaults. Test edits between attempts and revoked versions.

### F-09 — Queue evidence

14 §2 proposes Node 26, TypeScript 6, NestJS 12, PostgreSQL 18, BullMQ 6.7.x and TypeORM 0.3.x or 1.x; exact patch versions and @nestjs/bullmq version are not pinned. [BullMQ PostgreSQL](https://docs.bullmq.io/guide/postgresql) describes pg pools, dedicated LISTEN connections, explicit schema migrations and workload-dependent throughput. [Nest queues](https://docs.nestjs.com/techniques/queues) documents backendFactory propagation. [Nest Outbox](https://docs.nestjs.com/reliability/outbox) describes Queue.add autocommit and earlier adapter limitations; its statement about 12.0.0 differs from the current queues guide. Verify the exact published adapter rather than assuming either applies to every version. No executable compatibility proof exists.

Keep application Outbox independent. Compare PostgreSQL backend with Redis for isolation and operational cost. Future spike T-049/T-057 must pin versions and prove factory propagation for producer/worker/events, migrations, delayed jobs, stalls, restart, duplicate publication, pool budgets and mixed load. Bound queue attempts to transport recovery; business retry state lives in DB. Record pass/fail, environment and fallback. No spike or application created here.

### F-10 — Recovery

Claim due unpublished rows in short transactions with SKIP LOCKED, fresh lease token and database time. Commit before publishing. Acknowledge only on matching token after enqueue confirmation; stale acknowledgements affect zero rows. On transient failure release/reschedule with bounded backoff; quarantine poison records with alert. Crash before publish recovers on expiry; crash after publish can duplicate. Queue acknowledgement does not prove permanent retention. Reconcile unprocessed EventAccepted and due Delivery state, including work whose Outbox was marked published, and issue a fresh dispatch signal with stable logical identity. Track completed routing even for no matches. Worker claim and outcome guards prevent stale writes, not duplicate remote effects. After restore isolate service, reapply deletion policy, reconcile DB work and queue, verify recovery point; commits after the recovery point may be lost. Test each crash boundary and restore.

### F-11 — Logical ERD

Diagram 17 omits config/secret versions, replay request/items, audit lineage and generic Outbox ownership. Diagram 18 shows ownership at a higher level. 09 §§2,5 proposes these concepts and atomic boundaries. Add conceptual relationships after approval for Delivery-to-config version, Delivery-to-replay parent, replay item-to-new Delivery, tenant-scoped audit and Outbox aggregate references. Retry due time belongs to Delivery; no new Event is created. Composite tenant and project FKs must reject cross-scope references; generic aggregate references need explicit integrity strategy. Attempt start/result append-only evidence needs unique stage keys. Physical schema and diagram changes remain pending review. Verify transaction rollback and concurrent uniqueness.

### F-12 — Source authority

Direct source inspection is recorded in [WP-001 execution evidence](../project-management/implementation/tasks/WP-001-verify-authoritative-sources/execution-report.md). The originals were found outside the repository. Revision confirmation and approval remain pending.

README and 00 §3 identify PRD v1.0 Draft for Development and Task Plan as external inputs; neither exists in this tree. Charter and MVP Scope are pending approval; gaps audit is prepared, T-002 remains open. Architecture and traceability are derived proposals. ADR index is a backlog. ../project-management/ENGINEERING_WORK_MANAGEMENT.md §24.3 declares v2.0 approved on dev, while T-004 rollout remains unverified. Obtain original source versions and approval evidence before claiming independent baseline verification. Preserve FR/INV and US aliases.

### F-13 — Governance

Proposed ADRs are review artifacts only. The index's original accepted-record rule remains in force for acceptance. Record approver role, date and evidence only after authorization; supersede rather than delete. The new proposed records link back to D identifiers. Review each record independently or as an explicitly approved group.

## 3. Consolidated decision matrix

| Decision ID | Problem | Recommendation | Status | Approval owner | Blocking Phase 2 |
|---|---|---|---|---|---|
| D-01 | Process boundaries | Modular Monolith, separate runtime processes | PROPOSED — AWAITING APPROVAL | Technical Lead | Yes |
| D-02/03 | Durable data and access | PostgreSQL, explicit migrations, validate ORM | PROPOSED — AWAITING APPROVAL | Technical Lead | Yes |
| D-04 | Queue | Conditional PostgreSQL backend, Redis fallback | BLOCKED — MISSING AUTHORITATIVE INPUT | Technical Lead | Yes, queue selection |
| D-05/06 | Outbox and duplicates | Atomic intent, leases, reconciliation and scoped keys | PROPOSED — AWAITING APPROVAL | Technical + Product | Yes |
| D-07 | Authorization | Tenant-scoped matrix in F-02 | PROPOSED — AWAITING APPROVAL | Product + Security | Yes |
| D-08 | Secrets | Hash API keys; encrypt HMAC secrets | PROPOSED — AWAITING APPROVAL | Security + Product | Yes |
| D-09/10 | Delivery and order | Bounded retries, no ordering promise | PROPOSED — AWAITING APPROVAL | Product + Technical | Yes |
| D-11 | Privacy | Bounded retention and audited deletion | PROPOSED — AWAITING APPROVAL | Product + Privacy | Yes |
| D-12 | SSRF | Pinned connections and restricted egress | PROPOSED — AWAITING APPROVAL | Security | Yes |
| D-13 | Config and replay | Delivery snapshot, current config for new replay | PROPOSED — AWAITING APPROVAL | Product + Security | Yes |
| D-14 | API | Versioned contracts and explicit auth | PROPOSED — AWAITING APPROVAL | Product + Technical | Yes |
| D-15/16 | Operations | Single-region, tested restore, safe telemetry | PROPOSED — AWAITING APPROVAL | Operations + Product | Production gate |
| F-11 | Logical diagram coverage | Record omissions for schema review | RESOLVED — DOCUMENTATION UPDATED | Technical review | Schema gate |
| F-12 | Missing originals | Obtain authoritative baseline | BLOCKED — MISSING AUTHORITATIVE INPUT | Product Owner | Yes |

## 4. Gate

**NOT READY FOR PHASE 2.** Critical GAP-001/003/004/006/008/010/014/015/018 remain open. Obtain source evidence, owner decisions and technology compatibility evidence before implementation authorization. No runtime, benchmark or security tests have been executed. Diagram changes are deferred until decisions are approved. Related views are diagrams 07–21, especially 09, 10–15, 17–20. Update 05–11 and 16 alongside approved decisions. See the [task system](../project-management/implementation/README.md).
