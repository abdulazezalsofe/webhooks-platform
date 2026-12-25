# WP-006 — Approve retry policy

## Identity
- Phase 1 · Delivery · Decision / documentation
- Priority P0 · Complexity M · Status DONE · Owner project owner

Review evidence is recorded in [execution-report.md](execution-report.md) and [Phase 1 engineering decisions](../../phase-1-engineering-decisions.md).
- Dependencies WP-001
- Blocking tasks WP-007, WP-014, WP-038
- Proposed decisions [ADR-0007](../../../../adr/0007-delivery-and-replay.md)

## Objective and context
Finalize failure taxonomy and bounded retry policy. This work protects the delivery boundary and enables its dependent tasks. Without it, the behavior below cannot be verified consistently.

## Requirements
- FR-DEL-02 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §2.3; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- FR-RET-01 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §2.4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- FR-RET-02 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §2.4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- FR-RET-03 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §2.4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- INV-08 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.

## Architecture constraints
Follow [module ownership](../../../../architecture/05-module-and-domain-architecture.md), [transaction boundaries](../../../../architecture/09-data-architecture.md) and [decision closure](../../../../architecture/22-decision-closure.md). Proposed choices require approval before implementation. Domain must not depend on framework or external adapters.

## Scope
In scope — Record timeouts, attempt counting, unknown results, jitter, Retry-After and exhaustion.

Out of scope — unrelated capabilities, unapproved policy changes and work assigned to later tasks. No application code or executable spike.

## Prerequisites
Complete listed dependencies and obtain the relevant owner decisions before closing this task.

## Engineering requirements
Record timeouts, attempt counting, unknown results, jitter, Retry-After and exhaustion.
Record evidence, alternatives, owner and approval status. Do not mark an unapproved proposal accepted.

## Expected artifacts
Updated decision/specification and traceability references with review evidence.

## Acceptance criteria
- Given Timeout after send, when the specified behavior is reviewed or exercised, then unknown outcome recorded.
- Given Budget exhausted, when the specified behavior is reviewed or exercised, then terminal dlq specified.
- Required evidence is recorded in the execution report and linked to this task.

## Definition of Done
Meet the [shared DoD](../../definition-of-ready-and-done.md), pass [test plan](test-plan.md), review changes and record actual results. Owner approval is required for policy decisions.

## Risks and edge cases
Timeout after send; Budget exhausted. Verify the associated failure paths before closing.
