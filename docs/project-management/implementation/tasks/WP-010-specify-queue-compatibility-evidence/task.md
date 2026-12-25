# WP-010 — Specify queue compatibility evidence

## Identity
- Phase 1 · Infrastructure · Decision / documentation
- Priority P0 · Complexity M · Status DONE · Owner project owner

Review evidence is recorded in [execution-report.md](execution-report.md) and [Phase 1 engineering decisions](../../phase-1-engineering-decisions.md).
- Dependencies WP-001
- Blocking tasks WP-013, WP-015
- Proposed decisions [ADR-0003](../../../../adr/0003-queue-backend.md)

## Objective and context
Document a future compatibility spike without creating an application. This work protects the infrastructure boundary and enables its dependent tasks. Without it, the behavior below cannot be verified consistently.

## Requirements
- INV-01 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- INV-02 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.

## Architecture constraints
Follow [module ownership](../../../../architecture/05-module-and-domain-architecture.md), [transaction boundaries](../../../../architecture/09-data-architecture.md) and [decision closure](../../../../architecture/22-decision-closure.md). Proposed choices require approval before implementation. Domain must not depend on framework or external adapters.

## Scope
In scope — Pin candidate version requirements and define pg/Redis comparison, adapter, crash and migration evidence. Record pending executable proof.

Out of scope — unrelated capabilities, unapproved policy changes and work assigned to later tasks. No application code or executable spike.

## Prerequisites
Complete listed dependencies and obtain the relevant owner decisions before closing this task.

## Engineering requirements
Pin candidate version requirements and define pg/Redis comparison, adapter, crash and migration evidence. Record pending executable proof.
Record evidence, alternatives, owner and approval status. Do not mark an unapproved proposal accepted.

## Expected artifacts
Updated decision/specification and traceability references with review evidence.

## Acceptance criteria
- Given No lockfile, when the specified behavior is reviewed or exercised, then compatibility remains unproven.
- Given Factory mismatch, when the specified behavior is reviewed or exercised, then fallback decision required.
- Required evidence is recorded in the execution report and linked to this task.

## Definition of Done
Meet the [shared DoD](../../definition-of-ready-and-done.md), pass [test plan](test-plan.md), review changes and record actual results. Owner approval is required for policy decisions.

## Risks and edge cases
No lockfile; Factory mismatch. Verify the associated failure paths before closing.
