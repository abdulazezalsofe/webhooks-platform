# WP-011 — Finalize outbox recovery

## Identity
- Phase 1 · Reliability · Decision / documentation
- Priority P0 · Complexity M · Status DONE · Owner project owner

Review evidence is recorded in [execution-report.md](execution-report.md) and [Phase 1 engineering decisions](../../phase-1-engineering-decisions.md).
- Dependencies WP-004
- Blocking tasks WP-012, WP-013
- Proposed decisions [ADR-0004](../../../../adr/0004-outbox-and-idempotency.md)

## Objective and context
Specify durable dispatch and reconciliation. This work protects the reliability boundary and enables its dependent tasks. Without it, the behavior below cannot be verified consistently.

## Requirements
- FR-ING-06 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §2.1; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- INV-01 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- INV-02 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- INV-08 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.

## Architecture constraints
Follow [module ownership](../../../../architecture/05-module-and-domain-architecture.md), [transaction boundaries](../../../../architecture/09-data-architecture.md) and [decision closure](../../../../architecture/22-decision-closure.md). Proposed choices require approval before implementation. Domain must not depend on framework or external adapters.

## Scope
In scope — Document claim token, lease expiry, publish acknowledgement, stale writes and scans for lost signals.

Out of scope — unrelated capabilities, unapproved policy changes and work assigned to later tasks. No application code or executable spike.

## Prerequisites
Complete listed dependencies and obtain the relevant owner decisions before closing this task.

## Engineering requirements
Document claim token, lease expiry, publish acknowledgement, stale writes and scans for lost signals.
Record evidence, alternatives, owner and approval status. Do not mark an unapproved proposal accepted.

## Expected artifacts
Updated decision/specification and traceability references with review evidence.

## Acceptance criteria
- Given Publish then crash, when the specified behavior is reviewed or exercised, then duplicate signal safe.
- Given Lost queue job, when the specified behavior is reviewed or exercised, then due work rediscovered.
- Required evidence is recorded in the execution report and linked to this task.

## Definition of Done
Meet the [shared DoD](../../definition-of-ready-and-done.md), pass [test plan](test-plan.md), review changes and record actual results. Owner approval is required for policy decisions.

## Risks and edge cases
Publish then crash; Lost queue job. Verify the associated failure paths before closing.
