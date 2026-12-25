# WP-007 — Specify batch replay

## Identity
- Phase 1 · Delivery · Decision / documentation
- Priority P0 · Complexity M · Status DONE · Owner project owner

Review evidence is recorded in [execution-report.md](execution-report.md) and [Phase 1 engineering decisions](../../phase-1-engineering-decisions.md).
- Dependencies WP-004, WP-006
- Blocking tasks WP-009
- Proposed decisions [ADR-0004](../../../../adr/0004-outbox-and-idempotency.md), [ADR-0007](../../../../adr/0007-delivery-and-replay.md)

## Objective and context
Define authorized bounded replay with partial outcomes. This work protects the delivery boundary and enables its dependent tasks. Without it, the behavior below cannot be verified consistently.

## Requirements
- FR-RPL-01 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §2.5; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- FR-RPL-02 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §2.5; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- FR-RPL-03 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §2.5; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- INV-05 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.

## Architecture constraints
Follow [module ownership](../../../../architecture/05-module-and-domain-architecture.md), [transaction boundaries](../../../../architecture/09-data-architecture.md) and [decision closure](../../../../architecture/22-decision-closure.md). Proposed choices require approval before implementation. Domain must not depend on framework or external adapters.

## Scope
In scope — Freeze selection, dedupe request and item identities, define eligibility, audit and cancellation.

Out of scope — unrelated capabilities, unapproved policy changes and work assigned to later tasks. No application code or executable spike.

## Prerequisites
Complete listed dependencies and obtain the relevant owner decisions before closing this task.

## Engineering requirements
Freeze selection, dedupe request and item identities, define eligibility, audit and cancellation.
Record evidence, alternatives, owner and approval status. Do not mark an unapproved proposal accepted.

## Expected artifacts
Updated decision/specification and traceability references with review evidence.

## Acceptance criteria
- Given Repeated batch key, when the specified behavior is reviewed or exercised, then same result returned.
- Given One ineligible item, when the specified behavior is reviewed or exercised, then other items retain recorded outcomes.
- Required evidence is recorded in the execution report and linked to this task.

## Definition of Done
Meet the [shared DoD](../../definition-of-ready-and-done.md), pass [test plan](test-plan.md), review changes and record actual results. Owner approval is required for policy decisions.

## Risks and edge cases
Repeated batch key; One ineligible item. Verify the associated failure paths before closing.
