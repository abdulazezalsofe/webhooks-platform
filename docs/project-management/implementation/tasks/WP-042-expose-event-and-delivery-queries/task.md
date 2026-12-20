# WP-042 — Expose event and delivery queries

## Identity
- Phase 2 · Management · Implementation
- Priority P1 · Complexity M · Status BLOCKED · Owner TBD
- Dependencies WP-037, WP-039 · Phase gate WP-015 must be DONE
- Blocking tasks WP-043
- Proposed decisions [ADR-0007](../../../../adr/0007-delivery-and-replay.md) · Approval required at WP-015

## Objective and context
Provide tenant-scoped operational history. This work protects the management boundary and enables its dependent tasks. Without it, the behavior below cannot be verified consistently.

## Requirements
- FR-DSH-02 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §2.7; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- FR-DSH-03 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §2.7; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- FR-RET-04 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §2.4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- INV-06 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.

## Architecture constraints
Follow [module ownership](../../../../architecture/05-module-and-domain-architecture.md), [transaction boundaries](../../../../architecture/09-data-architecture.md) and [decision closure](../../../../architecture/22-decision-closure.md). Proposed choices require approval before implementation. Domain must not depend on framework or external adapters.

## Scope
In scope — Use stable cursor pagination and safe metadata; show separate destinations and attempts.

Out of scope — unrelated capabilities, unapproved policy changes and work assigned to later tasks.

## Prerequisites
Complete listed dependencies, approved Phase 1 gate and applicable ADRs. Inspect actual project tooling before execution.

## Engineering requirements
Use stable cursor pagination and safe metadata; show separate destinations and attempts.
Reject invalid or unauthorized input before mutation. Keep external I/O outside database transactions. Preserve tenant context and report sanitized failures.

## Expected artifacts
Affected module, contracts and automated tests; source paths TBD after project initialization. Update related design and API documentation as applicable.

## Acceptance criteria
- Given Foreign event, when the specified behavior is reviewed or exercised, then no disclosure.
- Given Equal timestamps, when the specified behavior is reviewed or exercised, then stable pagination.
- Required evidence is recorded in the execution report and linked to this task.

## Definition of Done
Meet the [shared DoD](../../definition-of-ready-and-done.md), pass [test plan](test-plan.md), review changes and record actual results. Run relevant automated tests and checks; record commands and results.

## Risks and edge cases
Foreign event; Equal timestamps. Verify the associated failure paths before closing.
