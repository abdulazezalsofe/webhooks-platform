# WP-019 — Register users and organizations

## Identity
- Phase 2 · Identity · Implementation
- Priority P1 · Complexity M · Status BLOCKED · Owner TBD
- Dependencies WP-018 · Phase gate WP-015 must be DONE
- Blocking tasks WP-020
- Proposed decisions [ADR-0002](../../../../adr/0002-data-and-migrations.md), [ADR-0005](../../../../adr/0005-tenant-authorization.md), [ADR-0006](../../../../adr/0006-credential-protection.md) · Approval required at WP-015

## Objective and context
Create identity and initial Owner atomically. This work protects the identity boundary and enables its dependent tasks. Without it, the behavior below cannot be verified consistently.

## Requirements
- FR-IAM-01 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §2.6; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- INV-06 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.

## Architecture constraints
Follow [module ownership](../../../../architecture/05-module-and-domain-architecture.md), [transaction boundaries](../../../../architecture/09-data-architecture.md) and [decision closure](../../../../architecture/22-decision-closure.md). Proposed choices require approval before implementation. Domain must not depend on framework or external adapters.

## Scope
In scope — Hash password using approved scheme; transaction creates user, organization and membership; issue session only after commit.

Out of scope — unrelated capabilities, unapproved policy changes and work assigned to later tasks.

## Prerequisites
Complete listed dependencies, approved Phase 1 gate and applicable ADRs. Inspect actual project tooling before execution.

## Engineering requirements
Hash password using approved scheme; transaction creates user, organization and membership; issue session only after commit.
Reject invalid or unauthorized input before mutation. Keep external I/O outside database transactions. Preserve tenant context and report sanitized failures.

## Expected artifacts
Affected module, contracts and automated tests; source paths TBD after project initialization. Update related design and API documentation as applicable.

## Acceptance criteria
- Given Membership insert fails, when the specified behavior is reviewed or exercised, then all bootstrap writes roll back.
- Given Duplicate email, when the specified behavior is reviewed or exercised, then safe conflict.
- Required evidence is recorded in the execution report and linked to this task.

## Definition of Done
Meet the [shared DoD](../../definition-of-ready-and-done.md), pass [test plan](test-plan.md), review changes and record actual results. Run relevant automated tests and checks; record commands and results.

## Risks and edge cases
Membership insert fails; Duplicate email. Verify the associated failure paths before closing.
