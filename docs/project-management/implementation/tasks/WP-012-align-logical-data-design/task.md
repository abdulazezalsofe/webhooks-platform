# WP-012 — Align logical data design

## Identity
- Phase 1 · Data · Decision / documentation
- Priority P0 · Complexity M · Status DONE · Owner project owner

Review evidence is recorded in [execution-report.md](execution-report.md) and [Phase 1 engineering decisions](../../phase-1-engineering-decisions.md).
- Dependencies WP-002, WP-003, WP-005, WP-009, WP-011
- Blocking tasks WP-014
- Proposed decisions [ADR-0002](../../../../adr/0002-data-and-migrations.md), [ADR-0004](../../../../adr/0004-outbox-and-idempotency.md)

## Objective and context
Align logical relationships with transactions. This work protects the data boundary and enables its dependent tasks. Without it, the behavior below cannot be verified consistently.

## Requirements
- INV-01 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- INV-03 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- INV-04 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- INV-05 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- INV-06 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.

## Architecture constraints
Follow [module ownership](../../../../architecture/05-module-and-domain-architecture.md), [transaction boundaries](../../../../architecture/09-data-architecture.md) and [decision closure](../../../../architecture/22-decision-closure.md). Proposed choices require approval before implementation. Domain must not depend on framework or external adapters.

## Scope
In scope — Review tenant FKs, config versions, replay lineage and generic outbox references; update diagrams only for approved design.

Out of scope — unrelated capabilities, unapproved policy changes and work assigned to later tasks. No application code or executable spike.

## Prerequisites
Complete listed dependencies and obtain the relevant owner decisions before closing this task.

## Engineering requirements
Review tenant FKs, config versions, replay lineage and generic outbox references; update diagrams only for approved design.
Record evidence, alternatives, owner and approval status. Do not mark an unapproved proposal accepted.

## Expected artifacts
Updated decision/specification and traceability references with review evidence.

## Acceptance criteria
- Given Cross-tenant FK, when the specified behavior is reviewed or exercised, then rejected.
- Given Retry scheduling, when the specified behavior is reviewed or exercised, then state and intent atomic.
- Required evidence is recorded in the execution report and linked to this task.

## Definition of Done
Meet the [shared DoD](../../definition-of-ready-and-done.md), pass [test plan](test-plan.md), review changes and record actual results. Owner approval is required for policy decisions.

## Risks and edge cases
Cross-tenant FK; Retry scheduling. Verify the associated failure paths before closing.
