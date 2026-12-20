# Independent Architecture Review Checklist

Status: Independent desk review of the proposed documentation package, not a code review or production-readiness certification. Review date: 2026-12-20.

## 1. Review method

The reviewer challenges the architecture as if it were presented to a Principal Engineer committee. The inspected repository contains no application code, so this review can validate documentation coherence and design logic only. Runtime behavior, benchmarks, tests and deployment claims remain unverified.

Severity:
- **Critical:** blocks safe implementation or violates a source invariant/security boundary.
- **High:** major design contract missing; must be resolved before affected implementation or pilot.
- **Medium:** material operational/maintainability concern with a documented mitigation path.
- **Low:** polish or later evidence improvement.

## 2. Review checklist

| Area | Assessment | Severity / evidence | Required action |
|---|---|---|---|
| Requirements interpretation | FR-ING/ROU/DEL/RET/RPL/IAM/DSH families and 8 INV preserved; Batch Replay retained per FR-RPL-02 | Pass with pending contracts | Keep traceability current |
| Source-of-truth evidence | PRD and Task Plan were inspected in Library but are not in GitHub tree | Medium | Consider committing canonical source docs via product governance |
| System boundaries | Provider, customer destination, DNS, tenant actors and infrastructure trust boundaries defined | Pass | Confirm data residency and supported providers |
| Architecture style | Modular Monolith justified against layered monolith, SOA, event-driven and microservices | Pass as proposal | Technical Lead approval |
| Module responsibilities | Ownership and forbidden dependencies defined; Project/rule boundaries remain unresolved | High | Close GAP-003/004/007/018 before final API/schema |
| Process topology | API, Relay and Worker distinguished from microservices | Pass as target | Verify pool and shutdown behavior in spike |
| Durable acceptance | Event + Outbox atomic transaction before 2xx | Critical until implemented/tested | Implement and fault-inject T-069/T-071/T-096 |
| Outbox Relay | Polling/CDC trade-off, leases, SKIP LOCKED and duplicate publish documented | High until proven | Add queue reconciliation and crash tests |
| Queue correctness | BullMQ PG backend is conditional; separate Queue.add connection cannot join transaction | High until spike | T-049/T-057 compatibility spike |
| Fan-out | Independent Delivery per Destination is proposed; exact unique key/rule precedence pending | High | Close GAP-007 |
| Delivery semantics | At-least-once and unknown outcome after lost response are explicit | Pass as design | Consumer idempotency guidance and failure tests |
| Retry / DLQ | Finite retry, terminal DLQ, persisted next_attempt_at; numeric parameters pending | High | Close GAP-010/011 and test INV-08 |
| Replay | New Delivery and immutable old history; single and batch source requirements included | High | Close GAP-012 and GAP-020 |
| Data model | Logical entities, tenant FKs, transaction boundaries, MVCC, indexes and migrations described | High until schema review | Detailed physical schema and migration PR |
| API contracts | Ingestion path source-defined; management routes marked examples | Medium | T-045/T-046 and OpenAPI review |
| Authentication / RBAC | Principal and tenant context design present; role matrix unresolved | Critical | Close GAP-003/018 |
| HMAC storage | Hash-only conflict exposed; envelope encryption proposed, not approved | Critical | Close GAP-001 and amend INV-07 through governance |
| SSRF | DNS rebinding, private ranges, redirects, IPv6 and egress considered | Critical until tested | Close GAP-014 and adversarial security tests |
| Privacy / retention | Redaction and retention gaps visible; no invented retention periods | High | Close GAP-008/017 before production |
| Performance / capacity | Bottlenecks and measurement plan documented; no fabricated benchmark | Medium | T-024/T-038/T-101 |
| Deployment / recovery | Topology, migrations, backup and restore plan described; provider/RPO/RTO pending | High | Choose provider and prove restore |
| Observability | Correlation model, metrics, dashboards and alert candidates described | Medium | Implement T-108–T-110 |
| Testing | Invariant, concurrency, security, failure and restore tests specified | High until evidence | Implement T-094–T-103 |
| ADR governance | No false Accepted ADRs; proposal backlog used pending approval | Pass | Create numbered ADRs only after actual approvals |
| Diagrams | 23 editable Mermaid sources and corresponding views listed | Pass for source presence | Render/parse in CI; visual layout not independently rendered here |
| Documentation links | Relative paths point to files/directories present in committed tree by inspection | Pass by path inspection | Add automated link checker |
| Product baseline preservation | Charter, Gaps Audit, MVP Scope and Engineering Work Management retained unchanged | Pass | Continue source governance |
| Committee defense | Trade-offs and difficult questions addressed | Pass as draft | Rehearse after decisions close |

## 3. Findings

### Critical

1. **GAP-001 — HMAC secret storage conflict:** a one-way hash cannot supply the original HMAC key. The encrypted-secret proposal is sound directionally but must be approved and implemented.
2. **GAP-003 / GAP-018 — RBAC and tenant authorization:** the role/action matrix and complete resource coverage are missing. Cross-tenant data access is a release blocker.
3. **GAP-014 — SSRF:** Destination URL safety must be enforced at connection time, not only at create/update. IPv4/IPv6, DNS rebinding and redirects require tests.
4. **GAP-015 — Durable acceptance:** the design specifies Event + Outbox atomicity, but implementation and fault-injection evidence do not exist.

### High

1. GAP-004 Project resource boundaries and ownership.
2. GAP-006 provider deduplication and idempotency scope.
3. GAP-007 routing precedence, fan-out deduplication and logical Delivery key.
4. GAP-008/017 retention, deletion and sensitive data policy.
5. GAP-010/011 retry classification, numeric attempt/delay/timeout values.
6. GAP-012 replay authorization, batch bounds and partial outcomes.
7. GAP-019/020 credential rotation and configuration snapshot.
8. Queue backend compatibility, queue-loss reconciliation and DB pool budget.
9. Backup restore and RPO/RTO evidence.

### Medium

1. Original PRD and Task Plan are external Library inputs, not committed source documents.
2. No OpenAPI spec, physical ERD or executable schema exists.
3. Diagram source syntax is authored but was not rendered by a Mermaid engine during this remote repository operation.
4. Hosting provider, region, KMS and telemetry backend remain undecided.
5. Alert thresholds and numeric NFR targets remain unapproved.

### Low

1. Diagram visual layout and typography should be refined after actual rendering.
2. Consider adding a glossary as implementation terminology stabilizes.
3. Add document version/review owner metadata as governance roles are assigned.

## 4. Rejection attempt and conclusion

The strongest rejection argument is that critical contracts are unresolved and no implementation exists. Therefore this package cannot honestly be called an approved, implementation-ready or production-ready architecture.

However, as a **proposed target architecture**, it is coherent enough for structured stakeholder review: the durable acceptance boundary, queue role, per-Destination Delivery semantics, retry/DLQ/replay history, tenant boundary, secret conflict and SSRF threat are explicitly surfaced. The architecture should not proceed to implementation as if all details were settled. Close the Critical gaps and run the required compatibility/security/recovery spikes.

## 5. Definition-of-done status

| Gate | Status |
|---|---|
| Repository inspected | Complete for remote dev tree at baseline commit |
| Source PRD and Task Plan inspected | Complete from Library; not in repository |
| Product baseline preserved | Complete |
| Architecture package authored | Complete as proposed target documentation |
| 23 editable diagram sources created | Complete |
| Relative link path inspection | Complete; automated renderer/link CI not present |
| Mermaid render validation | Not performed; no diagram renderer available through remote repository connector |
| Independent desk review | Complete |
| Critical stakeholder decisions | Open |
| Implementation tests / benchmarks / deployment | Not applicable; implementation absent |
| ADR approvals | Pending; no Accepted ADRs created |
| GitHub publication | Complete only after verified dev ref update |
