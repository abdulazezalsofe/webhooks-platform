# WP-024 — Manage projects

## Identity
- Phase 2 · Configuration · Implementation
- Priority P1 · Complexity M · Status BLOCKED · Owner TBD
- Dependencies WP-021 · Phase gate WP-015 must be DONE
- Blocking tasks WP-025, WP-031
- Proposed decisions [ADR-0002](../../../../adr/0002-data-and-migrations.md), [ADR-0005](../../../../adr/0005-tenant-authorization.md) · Approval required at WP-015

## Objective and context
Maintain tenant-owned projects. This work protects the configuration boundary and enables its dependent tasks. Without it, the behavior below cannot be verified consistently.

## Requirements
- FR-IAM-02 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §2.6; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- INV-06 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.

## Architecture constraints
Follow [module ownership](../../../../architecture/05-module-and-domain-architecture.md), [transaction boundaries](../../../../architecture/09-data-architecture.md) and [decision closure](../../../../architecture/22-decision-closure.md). Proposed choices require approval before implementation. Domain must not depend on framework or external adapters.

## Scope
In scope — Scope every mutation to organization and enforce approved project lifecycle.

Out of scope — unrelated capabilities, unapproved policy changes and work assigned to later tasks.

## Prerequisites
Complete listed dependencies, approved Phase 1 gate and applicable ADRs. Inspect actual project tooling before execution.

## Engineering requirements
Scope every mutation to organization and enforce approved project lifecycle.
Reject invalid or unauthorized input before mutation. Keep external I/O outside database transactions. Preserve tenant context and report sanitized failures.

## Expected artifacts
Affected module, contracts and automated tests; source paths TBD after project initialization. Update related design and API documentation as applicable.

## Acceptance criteria
- Given Foreign organization, when the specified behavior is reviewed or exercised, then denied.
- Given Valid create, when the specified behavior is reviewed or exercised, then owned project persisted.
- Required evidence is recorded in the execution report and linked to this task.

## Definition of Done
Meet the [shared DoD](../../definition-of-ready-and-done.md), pass [test plan](test-plan.md), review changes and record actual results. Run relevant automated tests and checks; record commands and results.

## Risks and edge cases
Foreign organization; Valid create. Verify the associated failure paths before closing.
