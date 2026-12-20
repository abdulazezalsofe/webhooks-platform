# WP-035 — Sign outbound requests

## Identity
- Phase 2 · Delivery · Implementation
- Priority P1 · Complexity M · Status BLOCKED · Owner TBD
- Dependencies WP-023, WP-031, WP-034 · Phase gate WP-015 must be DONE
- Blocking tasks WP-036
- Proposed decisions [ADR-0006](../../../../adr/0006-credential-protection.md), [ADR-0009](../../../../adr/0009-outbound-safety.md) · Approval required at WP-015

## Objective and context
Sign requests under approved contract. This work protects the delivery boundary and enables its dependent tasks. Without it, the behavior below cannot be verified consistently.

## Requirements
- FR-DEL-01 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §2.3; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- INV-07 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.

## Architecture constraints
Follow [module ownership](../../../../architecture/05-module-and-domain-architecture.md), [transaction boundaries](../../../../architecture/09-data-architecture.md) and [decision closure](../../../../architecture/22-decision-closure.md). Proposed choices require approval before implementation. Domain must not depend on framework or external adapters.

## Scope
In scope — Use authorized key version and canonical bytes; reject revoked keys and prevent forbidden header overrides.

Out of scope — unrelated capabilities, unapproved policy changes and work assigned to later tasks.

## Prerequisites
Complete listed dependencies, approved Phase 1 gate and applicable ADRs. Inspect actual project tooling before execution.

## Engineering requirements
Use authorized key version and canonical bytes; reject revoked keys and prevent forbidden header overrides.
Reject invalid or unauthorized input before mutation. Keep external I/O outside database transactions. Preserve tenant context and report sanitized failures.

## Expected artifacts
Affected module, contracts and automated tests; source paths TBD after project initialization. Update related design and API documentation as applicable.

## Acceptance criteria
- Given Revoked key, when the specified behavior is reviewed or exercised, then no send.
- Given Known test vector, when the specified behavior is reviewed or exercised, then expected mac.
- Required evidence is recorded in the execution report and linked to this task.

## Definition of Done
Meet the [shared DoD](../../definition-of-ready-and-done.md), pass [test plan](test-plan.md), review changes and record actual results. Run relevant automated tests and checks; record commands and results.

## Risks and edge cases
Revoked key; Known test vector. Verify the associated failure paths before closing.
