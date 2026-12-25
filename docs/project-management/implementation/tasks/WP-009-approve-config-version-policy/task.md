# WP-009 — Approve config version policy

## Identity
- Phase 1 · Delivery · Decision / documentation
- Priority P0 · Complexity M · Status DONE · Owner project owner

Review evidence is recorded in [execution-report.md](execution-report.md) and [Phase 1 engineering decisions](../../phase-1-engineering-decisions.md).
- Dependencies WP-002, WP-007, WP-008
- Blocking tasks WP-012, WP-040
- Proposed decisions [ADR-0007](../../../../adr/0007-delivery-and-replay.md), [ADR-0006](../../../../adr/0006-credential-protection.md)

## Objective and context
Resolve config selection on retry and replay. This work protects the delivery boundary and enables its dependent tasks. Without it, the behavior below cannot be verified consistently.

## Requirements
- FR-RPL-01 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §2.5; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- FR-DEL-01 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §2.3; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- INV-05 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.

## Architecture constraints
Follow [module ownership](../../../../architecture/05-module-and-domain-architecture.md), [transaction boundaries](../../../../architecture/09-data-architecture.md) and [decision closure](../../../../architecture/22-decision-closure.md). Proposed choices require approval before implementation. Domain must not depend on framework or external adapters.

## Scope
In scope — Compare current and immutable versions; record secret revocation override and replay preview.

Out of scope — unrelated capabilities, unapproved policy changes and work assigned to later tasks. No application code or executable spike.

## Prerequisites
Complete listed dependencies and obtain the relevant owner decisions before closing this task.

## Engineering requirements
Compare current and immutable versions; record secret revocation override and replay preview.
Record evidence, alternatives, owner and approval status. Do not mark an unapproved proposal accepted.

## Expected artifacts
Updated decision/specification and traceability references with review evidence.

## Acceptance criteria
- Given URL edited after send, when the specified behavior is reviewed or exercised, then retry uses approved snapshot.
- Given Key revoked, when the specified behavior is reviewed or exercised, then no send with revoked key.
- Required evidence is recorded in the execution report and linked to this task.

## Definition of Done
Meet the [shared DoD](../../definition-of-ready-and-done.md), pass [test plan](test-plan.md), review changes and record actual results. Owner approval is required for policy decisions.

## Risks and edge cases
URL edited after send; Key revoked. Verify the associated failure paths before closing.
