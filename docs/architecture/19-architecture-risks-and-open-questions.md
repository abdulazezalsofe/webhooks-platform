# Architecture Risks, Assumptions and Open Questions

Status: Proposed registers. Owners are roles, not named people. Severity inherits the existing product Gap Audit where noted.

## 1. Assumptions register

| ID | Assumption | Reason | Affected areas | Confidence | Validation / owner / status |
|---|---|---|---|---|---|
| AS-01 | PostgreSQL is durable product source of truth | INV-01 and Outbox planning | Ingestion, delivery, recovery | High | Confirm T-049; Technical Lead; Proposed |
| AS-02 | Modular Monolith with API/Relay/Worker processes | MVP scope and one-developer operation | Modules, deployment | Medium-high | Approve architecture; Technical Lead; Proposed |
| AS-03 | No ordering guarantee in MVP | No source FR promises order | Delivery, retries | Medium | Product Owner resolves GAP-005; Pending |
| AS-04 | One Delivery per unique matched Destination | INV-03 and fan-out intent | Routing, DB | Medium | Approve GAP-007 semantics; Product/Technical; Pending |
| AS-05 | Batch Replay is in PRD scope | FR-RPL-02 explicit source requirement | Replay, API, DB | High | Confirm limits and semantics; Product Owner; Pending |
| AS-06 | HMAC secrets need reversible protected use | Cryptographic requirement | Key service | High | Amend INV-07 through GAP-001; Security/Product; Pending |
| AS-07 | Invitation lifecycle may be Deferred | Story lacks FR and gap proposes deferral | IAM/API | Medium | Product Owner decision GAP-002; Pending |
| AS-08 | BullMQ PostgreSQL backend may work with chosen Nest stack | Engineering plan candidate | Queue, DB pools | Low-medium | T-049/T-057 compatibility spike; Technical Lead; Pending |
| AS-09 | Destination config is versioned per Delivery | Avoid mutable history | Delivery/replay | Medium | Resolve GAP-020; Product/Technical; Pending |
| AS-10 | Initial deployment is single region | Multi-region explicitly deferred | Deployment/recovery | High | Confirm hosting/residency; Product/Operations; Pending |

## 2. Risk register

Probability and impact are qualitative. Risk ratings are proposed, not measured.

| ID | Risk | Probability | Impact | Severity | Mitigation | Residual / owner / verification |
|---|---|---|---|---|---|---|
| AR-01 | HMAC secret cannot be used if only Hash stored (GAP-001) | High | Critical | Critical | Hash API keys; encrypt HMAC secrets with envelope encryption/KMS; approve INV-07 change | Medium until approval; Security Owner; crypto tests |
| AR-02 | Cross-tenant data exposure (GAP-003/018) | Medium | Critical | Critical | tenant-scoped repositories, composite FKs, authorization matrix | Medium; Security Owner; adversarial tenant suite |
| AR-03 | SSRF to private/metadata endpoints (GAP-014) | High | Critical | Critical | connection-time DNS validation, IP pinning, redirect policy, egress controls | Medium; Security Owner; SSRF suite |
| AR-04 | Event accepted but never routed | Medium | Critical | Critical | Event + Outbox atomic commit, lease recovery, reconciliation | Medium; Technical Lead; failure injection |
| AR-05 | Duplicate delivery creates customer side effects | High | High | High | At-least-once disclosure, stable IDs, consumer idempotency, Attempt evidence | Medium; Product/Technical; lost-response tests |
| AR-06 | Retry storm overloads destination or platform | Medium | High | High | exponential backoff, jitter, Retry-After, concurrency/rate caps | Medium; Technical Lead; outage simulation |
| AR-07 | Retention/privacy policy absent (GAP-008/017) | High | High | High | bounded data classes, redaction, access audit, deletion/backup expiry | High until approval; Privacy/Security; data lifecycle tests |
| AR-08 | Queue backend compatibility fails | Medium | Medium | Medium | spike before adoption; adapter boundary; Redis fallback | Low/Medium; Technical Lead; integration spike |
| AR-09 | DB contention from product + queue backend | Medium | High | High | pool budgets, query/index tuning, separate Redis if evidence | Medium; Technical Lead; mixed load test |
| AR-10 | Replay configuration ambiguity sends to unintended URL | Medium | High | High | config version snapshot and explicit replay policy | Medium; Product/Technical; replay config tests |
| AR-11 | Attempt history not truly append-only | Medium | High | High | DB permissions, API restrictions, append-only evidence | Low/Medium; Technical Lead; mutation denial tests |
| AR-12 | Backup exists but restore cannot recover service | Medium | Critical | Critical | isolated restore drill, RPO/RTO, queue reconciliation | Medium; Operations; restore evidence |
| AR-13 | No limits allow noisy tenant/resource exhaustion | High | High | High | body/rate/tenant/batch limits and capacity tests | Medium; Product/Technical; abuse test |
| AR-14 | Dashboard success ratio misleads operators | Medium | Medium | Medium | define denominator, time window, replay and partial-fanout semantics | Low/Medium; Product Owner; metric contract tests |

## 3. Open questions register

| ID | Question / why it matters | Options | Recommendation | Owner role | Delay consequence / docs |
|---|---|---|---|---|---|
| OQ-01 / GAP-001 | How does INV-07 reconcile API-key hashing and HMAC use? | Hash both (invalid for HMAC); encrypted secrets; KMS MAC | Hash API keys, envelope-encrypt HMAC secrets | Security + Product | Blocks signing; 09,11 |
| OQ-02 / GAP-003 | What can each role do on each resource? | Organization roles; Project scoped; hybrid | Approve least-privilege matrix before API | Product + Security | Blocks IAM/authorization; 05,10,11 |
| OQ-03 / GAP-004 | What belongs to Project? | Grouping only; all resources scoped; hybrid | Minimal explicit tenant-owned Project model | Product + Technical | Blocks schema/API; 05,09,10 |
| OQ-04 / GAP-006 | What is ingestion dedupe key/scope/window? | Provider ID; customer key; platform IDs only | Require stable IDs; approve source dedupe contract | Product + Technical | Duplicate events; 07,09,10 |
| OQ-05 / GAP-007 | How do matching rules produce deliveries? | First-match; one per rule; union unique Destinations | One per unique matched Destination | Product + Technical | Blocks fan-out unique key; 05,06,09 |
| OQ-06 / GAP-005 | Is event ordering required? | None; per Source; per business key | No ordering in MVP | Product + Technical | Throughput/consumer contract ambiguity; 02,08 |
| OQ-07 / GAP-008 | What are retention/deletion rules? | Fixed defaults; configurable; indefinite | Bounded defaults and deletion/redaction | Product + Privacy | Blocks production privacy; 09,11,15 |
| OQ-08 / GAP-009 | What numeric body/rate/quota/batch limits? | Fixed MVP caps; plans; unbounded | Capacity-derived conservative caps | Product + Technical | DoS/capacity uncertainty; 10,13 |
| OQ-09 / GAP-010 | Which failures are retryable? | All; selected transient; configurable | Selected transient + bounded policy | Technical Lead | Blocks retry contract; 08 |
| OQ-10 / GAP-011 | What attempts, delays and timeouts? | Global defaults; per Project now; per Destination | Global MVP defaults measured/approved | Product + Technical | Blocks state machine tests; 08,13 |
| OQ-11 / GAP-012 | Who can replay, batch bounds and partial semantics? | Roles, max batch, current/snapshot config | Audited privileged replay, bounded batch | Product + Technical | Blocks replay API; 08,10 |
| OQ-12 / GAP-014 | What schemes, DNS and redirects are allowed? | HTTPS-only/no redirects; strict HTTP+HTTPS; allowlist | HTTPS-only/no redirects initially | Security + Product | Blocks safe outbound HTTP; 11,12 |
| OQ-13 / GAP-015 | Exact durable acceptance/reconciliation contract? | Event + Outbox; dual write; queue-first | Event + Outbox in one transaction | Technical Lead | Blocks no-loss promise; 06,07 |
| OQ-14 / GAP-016 | What dashboard success ratio means? | Lifetime; time-window; both | Time window + labeled totals | Product + Technical | Misleading metrics; 10,17 |
| OQ-15 / GAP-017 | Which payload/header fields are redacted? | fixed allowlist; customer config | Never log secrets; explicit data policy | Security/Privacy | Data leakage risk; 11,17 |
| OQ-16 / GAP-018 | Authorization coverage for every resource/entry point? | Org; Project; hybrid | Resource/action matrix plus tenant tests | Security + Product | Blocks secure APIs; 05,10,11 |
| OQ-17 / GAP-019 | Secret rotation, expiry and revocation semantics? | revoke/recreate; overlapping versions; expiry | Versioned overlapping rotation | Security Owner | Credential outage/compromise risk; 09,11 |
| OQ-18 / GAP-020 | Which config version does Delivery/Replay use? | current; Delivery snapshot; Event snapshot | Snapshot at Delivery creation; explicit Replay rule | Product + Technical | Wrong destination/key semantics; 08,09 |
| OQ-19 | Which hosting region/KMS/backup provider? | PaaS; VM; cloud managed | Select after RPO/RTO and data-residency review | Product/Operations | Blocks deployment plan; 15 |
| OQ-20 | Human authentication and session model? | secure cookie session; token-based | Evaluate cookie session if Dashboard is browser SPA | Product + Security | Blocks registration/API auth; 10,11 |

## 4. Decision gate

T-002 is not closed. Critical product gaps require explicit outcomes. The architecture can be reviewed in parallel, but implementation must not treat these recommendations as settled product behavior. Update the source requirements, MVP scope, task cards and ADRs after actual approval.
