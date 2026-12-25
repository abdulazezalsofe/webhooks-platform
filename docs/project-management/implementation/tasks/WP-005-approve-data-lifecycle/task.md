# WP-005 — Approve data lifecycle

## Identity
- Phase 1 · Privacy · Decision / documentation
- Priority P0 · Complexity M · Status DONE · Owner project owner
- Dependencies WP-001
- Blocking tasks WP-012, WP-014, WP-045
- Proposed decisions [ADR-0008](../../../../adr/0008-privacy-lifecycle.md)

## Objective and context
Approve retention, deletion and backup policy. This work protects the privacy boundary and enables its dependent tasks. Without it, the behavior below cannot be verified consistently.

## Requirements
- INV-04 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- INV-05 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- INV-06 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.

## Architecture constraints
Follow [module ownership](../../../../architecture/05-module-and-domain-architecture.md), [transaction boundaries](../../../../architecture/09-data-architecture.md) and [decision closure](../../../../architecture/22-decision-closure.md). Proposed choices require approval before implementation. Domain must not depend on framework or external adapters.

## Scope
In scope — Define each data class, holds, tombstones, restore deletion and replay eligibility with Privacy owner.

Out of scope — unrelated capabilities, unapproved policy changes and work assigned to later tasks. No application code or executable spike.

## Prerequisites
Complete listed dependencies and obtain the relevant owner decisions before closing this task.

## Engineering requirements
Define each data class, holds, tombstones, restore deletion and replay eligibility with Privacy owner.
Record evidence, alternatives, owner and approval status. Do not mark an unapproved proposal accepted.

## Expected artifacts
Updated decision/specification and traceability references with review evidence.

## Acceptance criteria
- Given Expired payload, when the specified behavior is reviewed or exercised, then replay denied with lineage preserved.
- Given Restore older backup, when the specified behavior is reviewed or exercised, then deletion ledger reapplied.
- Required evidence is recorded in the execution report and linked to this task.

## Definition of Done
Meet the [shared DoD](../../definition-of-ready-and-done.md), pass [test plan](test-plan.md), review changes and record actual results. Owner approval is required for policy decisions.

## Risks and edge cases
Expired payload; Restore older backup. Verify the associated failure paths before closing.

See the [proposed lifecycle](data-lifecycle.md) and [execution report](execution-report.md).

Project owner approval is recorded. Legal obligations and hold authority must be confirmed before operational use.
