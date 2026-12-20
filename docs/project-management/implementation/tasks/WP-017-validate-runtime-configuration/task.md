# WP-017 — Validate runtime configuration

## Identity
- Phase 2 · Foundation · Implementation
- Priority P1 · Complexity M · Status BLOCKED · Owner TBD
- Dependencies WP-016 · Phase gate WP-015 must be DONE
- Blocking tasks WP-018
- Proposed decisions [ADR-0001](../../../../adr/0001-modular-monolith.md), [ADR-0011](../../../../adr/0011-operations.md) · Approval required at WP-015

## Objective and context
Validate environment and secret references at startup. This work protects the foundation boundary and enables its dependent tasks. Without it, the behavior below cannot be verified consistently.

## Requirements
- INV-06 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.

## Architecture constraints
Follow [module ownership](../../../../architecture/05-module-and-domain-architecture.md), [transaction boundaries](../../../../architecture/09-data-architecture.md) and [decision closure](../../../../architecture/22-decision-closure.md). Proposed choices require approval before implementation. Domain must not depend on framework or external adapters.

## Scope
In scope — Reject missing configuration; redact secrets; isolate environment settings.

Out of scope — unrelated capabilities, unapproved policy changes and work assigned to later tasks.

## Prerequisites
Complete listed dependencies, approved Phase 1 gate and applicable ADRs. Inspect actual project tooling before execution.

## Engineering requirements
Reject missing configuration; redact secrets; isolate environment settings.
Reject invalid or unauthorized input before mutation. Keep external I/O outside database transactions. Preserve tenant context and report sanitized failures.

## Expected artifacts
Affected module, contracts and automated tests; source paths TBD after project initialization. Update related design and API documentation as applicable.

## Acceptance criteria
- Given Missing DB URL, when the specified behavior is reviewed or exercised, then startup fails safely.
- Given Secret value, when the specified behavior is reviewed or exercised, then logs omit value.
- Required evidence is recorded in the execution report and linked to this task.

## Definition of Done
Meet the [shared DoD](../../definition-of-ready-and-done.md), pass [test plan](test-plan.md), review changes and record actual results. Run relevant automated tests and checks; record commands and results.

## Risks and edge cases
Missing DB URL; Secret value. Verify the associated failure paths before closing.
