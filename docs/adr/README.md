# Architecture Decision Records

## Status and governance

This directory is reserved for **approved architectural decisions**. The repository's Engineering Work Management policy says an ADR records a decision, not a recommendation; do not mark Accepted without recording the approver role and date. No ADR existed in the inspected baseline.

As T-002 remains open and no stakeholder approval was supplied, this architecture package does **not** create numbered ADRs falsely marked Accepted. The following is a decision backlog, not an ADR. After approval, create a numbered ADR for each coherent decision and preserve superseded history.

## Proposed decision backlog

| Candidate | Topic | Current posture | Required owner / source |
|---|---|---|---|
| D-01 | Modular Monolith and process boundaries | Proposed | Technical Lead; architecture overview |
| D-02 | PostgreSQL as durable system of record | Proposed | Technical Lead / Product; GAP-015 |
| D-03 | ORM/data-access and migration strategy | Pending compatibility | Technical Lead; T-049/T-054 |
| D-04 | Queue backend: BullMQ PostgreSQL vs Redis | Conditional proposal | Technical Lead; T-049/T-057 |
| D-05 | Transactional Outbox and polling Relay | Proposed | Technical Lead; GAP-015 |
| D-06 | At-least-once, idempotency and reconciliation | Requirement-derived; detailed contract pending | Product / Technical; GAP-006 |
| D-07 | Tenant isolation and RBAC | Design proposal; permission/scope pending | Product / Security; GAP-003/004/018 |
| D-08 | API key hash vs HMAC secret encryption | Proposed technical resolution; INV-07 amendment pending | Security / Product; GAP-001 |
| D-09 | Delivery, retry, DLQ and Replay policy | Proposed; numeric and authorization details pending | Product / Technical; GAP-010/011/012 |
| D-10 | Ordering guarantee | No ordering proposed | Product / Technical; GAP-005 |
| D-11 | Retention, payload redaction and deletion | Pending | Product / Privacy; GAP-008/017 |
| D-12 | SSRF and redirect policy | Strict egress proposal | Security; GAP-014 |
| D-13 | Destination configuration snapshot and key rotation | Proposed; replay policy pending | Product / Security; GAP-019/020 |
| D-14 | API versioning and auth contract | Proposed | Product / Technical; T-045–T-048 |
| D-15 | Hosting, RPO/RTO, backup and recovery | Pending provider and targets | Product / Operations; T-031/T-115/T-116 |
| D-16 | Observability standards and telemetry backend | Proposed vendor-neutral | Technical / Operations; T-108–T-110 |

## ADR creation checklist

For each decision, create a file such as 0001-modular-monolith.md only after actual approval. Include:
- ADR number/title/status/date;
- context and problem;
- decision drivers;
- options considered and evaluation;
- decision and rationale;
- positive/negative consequences and risks;
- security and operational implications;
- alternatives rejected;
- related FR/NFR/US/INV/GAP/T identifiers;
- related diagrams and ADRs;
- approver role and actual approval date;
- follow-up actions.

Allowed statuses should follow the governing policy: Proposed, Accepted, Rejected, Superseded. Use Superseded rather than deleting a historical decision.

## Related governance

- [Engineering Work Management](../project-management/ENGINEERING_WORK_MANAGEMENT.md)
- [Requirements gaps](../product/requirements-gaps.md)
- [Architecture risks and open questions](../architecture/19-architecture-risks-and-open-questions.md)
