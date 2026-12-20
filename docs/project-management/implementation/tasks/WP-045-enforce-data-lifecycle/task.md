# WP-045 — Enforce data lifecycle

## Identity
- Phase 2 · Operations · Implementation
- Priority P1 · Complexity M · Status BLOCKED · Owner TBD
- Dependencies WP-018, WP-039, WP-005 · Phase gate WP-015 must be DONE
- Blocking tasks WP-047
- Proposed decisions [ADR-0010](../../../../adr/0010-api-contracts.md) · Approval required at WP-015

## Objective and context
Apply approved retention and privacy rules. This work protects the operations boundary and enables its dependent tasks. Without it, the behavior below cannot be verified consistently.

## Requirements
- INV-04 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- INV-05 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- INV-07 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.

## Architecture constraints
Follow [module ownership](../../../../architecture/05-module-and-domain-architecture.md), [transaction boundaries](../../../../architecture/09-data-architecture.md) and [decision closure](../../../../architecture/22-decision-closure.md). Proposed choices require approval before implementation. Domain must not depend on framework or external adapters.

## Scope
In scope — Expire payloads and secrets by policy, preserve minimal lineage, audit deletions and protect pending work.

Out of scope — unrelated capabilities, unapproved policy changes and work assigned to later tasks.

## Prerequisites
Complete listed dependencies, approved Phase 1 gate and applicable ADRs. Inspect actual project tooling before execution.

## Engineering requirements
Expire payloads and secrets by policy, preserve minimal lineage, audit deletions and protect pending work.
Reject invalid or unauthorized input before mutation. Keep external I/O outside database transactions. Preserve tenant context and report sanitized failures.

## Expected artifacts
Affected module, contracts and automated tests; source paths TBD after project initialization. Update related design and API documentation as applicable.

## Acceptance criteria
- Given Expired payload, when the specified behavior is reviewed or exercised, then replay denied.
- Given Restore deletion ledger, when the specified behavior is reviewed or exercised, then deleted data not exposed.
- Required evidence is recorded in the execution report and linked to this task.

## Definition of Done
Meet the [shared DoD](../../definition-of-ready-and-done.md), pass [test plan](test-plan.md), review changes and record actual results. Run relevant automated tests and checks; record commands and results.

## Risks and edge cases
Expired payload; Restore deletion ledger. Verify the associated failure paths before closing.
