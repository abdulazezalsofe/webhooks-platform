# WP-003 — Approve authorization matrix

## Identity
- Phase 1 · Security · Decision / documentation
- Priority P0 · Complexity M · Status DONE · Owner Product Owner + Security Owner
- Dependencies WP-001
- Blocking tasks WP-012, WP-013
- Proposed decisions [ADR-0005](../../../../adr/0005-tenant-authorization.md)

## Objective and context
Approve resource ownership and role/action permissions. This work protects the security boundary and enables its dependent tasks. Without it, the behavior below cannot be verified consistently.

## Requirements
- FR-IAM-02 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §2.6; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- FR-IAM-03 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §2.6; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- INV-06 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.

## Architecture constraints
Follow [module ownership](../../../../architecture/05-module-and-domain-architecture.md), [transaction boundaries](../../../../architecture/09-data-architecture.md) and [decision closure](../../../../architecture/22-decision-closure.md). Proposed choices require approval before implementation. Domain must not depend on framework or external adapters.

## Scope
In scope — Cover all resources and machine scopes; protect last Owner and reject self-elevation. Record owner decisions.

Out of scope — unrelated capabilities, unapproved policy changes and work assigned to later tasks. No application code or executable spike.

## Prerequisites
Complete listed dependencies and obtain the relevant owner decisions before closing this task.

## Engineering requirements
Cover all resources and machine scopes; protect last Owner and reject self-elevation. Record owner decisions.
Record evidence, alternatives, owner and approval status. Do not mark an unapproved proposal accepted.

## Expected artifacts
Updated decision/specification and traceability references with review evidence.

## Acceptance criteria
- Given Cross-tenant resource, when the specified behavior is reviewed or exercised, then deny read and write.
- Given Concurrent last-Owner removal, when the specified behavior is reviewed or exercised, then at least one owner remains.
- Required evidence is recorded in the execution report and linked to this task.

## Definition of Done
Meet the [shared DoD](../../definition-of-ready-and-done.md), pass [test plan](test-plan.md), review changes and record actual results. Owner approval is required for policy decisions.

## Risks and edge cases
Cross-tenant resource; Concurrent last-Owner removal. Verify the associated failure paths before closing.

## Execution evidence

See the [approved policy](authorization-policy.md) and [execution report](execution-report.md). Both owner approvals are recorded.
