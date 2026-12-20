# WP-032 — Manage routing rules

## Identity
- Phase 2 · Routing · Implementation
- Priority P1 · Complexity M · Status BLOCKED · Owner TBD
- Dependencies WP-031 · Phase gate WP-015 must be DONE
- Blocking tasks WP-033
- Proposed decisions [ADR-0001](../../../../adr/0001-modular-monolith.md), [ADR-0004](../../../../adr/0004-outbox-and-idempotency.md) · Approval required at WP-015

## Objective and context
Maintain tenant scoped event type rules. This work protects the routing boundary and enables its dependent tasks. Without it, the behavior below cannot be verified consistently.

## Requirements
- FR-ROU-01 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §2.2; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- FR-ROU-02 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §2.2; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- INV-06 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.

## Architecture constraints
Follow [module ownership](../../../../architecture/05-module-and-domain-architecture.md), [transaction boundaries](../../../../architecture/09-data-architecture.md) and [decision closure](../../../../architecture/22-decision-closure.md). Proposed choices require approval before implementation. Domain must not depend on framework or external adapters.

## Scope
In scope — Validate destination ownership and enable/disable rules under approved matching semantics.

Out of scope — unrelated capabilities, unapproved policy changes and work assigned to later tasks.

## Prerequisites
Complete listed dependencies, approved Phase 1 gate and applicable ADRs. Inspect actual project tooling before execution.

## Engineering requirements
Validate destination ownership and enable/disable rules under approved matching semantics.
Reject invalid or unauthorized input before mutation. Keep external I/O outside database transactions. Preserve tenant context and report sanitized failures.

## Expected artifacts
Affected module, contracts and automated tests; source paths TBD after project initialization. Update related design and API documentation as applicable.

## Acceptance criteria
- Given Foreign destination, when the specified behavior is reviewed or exercised, then rejected.
- Given Disabled rule, when the specified behavior is reviewed or exercised, then excluded from new evaluations.
- Required evidence is recorded in the execution report and linked to this task.

## Definition of Done
Meet the [shared DoD](../../definition-of-ready-and-done.md), pass [test plan](test-plan.md), review changes and record actual results. Run relevant automated tests and checks; record commands and results.

## Risks and edge cases
Foreign destination; Disabled rule. Verify the associated failure paths before closing.
