# WP-001 — Verify authoritative sources

## Identity
- Phase 1 · Sources · Decision / documentation
- Priority P0 · Complexity M · Status BLOCKED · Owner TBD
- Dependencies None
- Blocking tasks WP-002, WP-003, WP-004, WP-005, WP-006, WP-008, WP-010
- Proposed decisions [Source authority](../../../../architecture/22-decision-closure.md)

## Objective and context
Obtain PRD and Task Plan versions and compare the derived baseline. This work protects the sources boundary and enables its dependent tasks. Without it, the behavior below cannot be verified consistently.

## Requirements
- INV-01 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- INV-07 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.

## Architecture constraints
Follow [module ownership](../../../../architecture/05-module-and-domain-architecture.md), [transaction boundaries](../../../../architecture/09-data-architecture.md) and [decision closure](../../../../architecture/22-decision-closure.md). Proposed choices require approval before implementation. Domain must not depend on framework or external adapters.

## Scope
In scope — Record source provenance, approval evidence and unresolved conflicts; preserve original IDs.

Out of scope — unrelated capabilities, unapproved policy changes and work assigned to later tasks. No application code or executable spike.

## Prerequisites
Access to original source documents and Product Owner review are needed to finish; their absence must be recorded.

## Engineering requirements
Record source provenance, approval evidence and unresolved conflicts; preserve original IDs.
Record evidence, alternatives, owner and approval status. Do not mark an unapproved proposal accepted.

## Expected artifacts
Updated decision/specification and traceability references with review evidence.

## Acceptance criteria
- Given Missing original, when the specified behavior is reviewed or exercised, then record unavailable source and block baseline signoff.
- Given Conflicting invariant, when the specified behavior is reviewed or exercised, then record both texts and owner.
- Required evidence is recorded in the execution report and linked to this task.

## Definition of Done
Meet the [shared DoD](../../definition-of-ready-and-done.md), pass [test plan](test-plan.md), review changes and record actual results. Owner approval is required for policy decisions.

## Risks and edge cases
Missing original; Conflicting invariant. Verify the associated failure paths before closing.

## Execution evidence

See the [execution report](execution-report.md). Direct source comparison is complete. Product Owner confirmation of the authoritative revision and baseline remains outstanding.

The execution report records the user's subsequent D-001–D-005 responses. Full T-to-WP mapping reconciliation remains to be documented before closure.
