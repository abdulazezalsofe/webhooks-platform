# WP-004 — Define duplicate contracts

## Identity
- Phase 1 · Reliability · Decision / documentation
- Priority P0 · Complexity M · Status DONE · Owner project owner
- Dependencies WP-001
- Blocking tasks WP-007, WP-011, WP-041
- Proposed decisions [ADR-0004](../../../../adr/0004-outbox-and-idempotency.md)

## Objective and context
Resolve identity scopes and conflict semantics. This work protects the reliability boundary and enables its dependent tasks. Without it, the behavior below cannot be verified consistently.

## Requirements
- FR-ING-06 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §2.1; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- FR-ROU-01 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §2.2; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- FR-RPL-03 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §2.5; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- INV-02 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.

## Architecture constraints
Follow [module ownership](../../../../architecture/05-module-and-domain-architecture.md), [transaction boundaries](../../../../architecture/09-data-architecture.md) and [decision closure](../../../../architecture/22-decision-closure.md). Proposed choices require approval before implementation. Domain must not depend on framework or external adapters.

## Scope
In scope — Specify request/provider IDs, fan-out and replay keys, retention, payload mismatch and races.

Out of scope — unrelated capabilities, unapproved policy changes and work assigned to later tasks. No application code or executable spike.

## Prerequisites
Complete listed dependencies and obtain the relevant owner decisions before closing this task.

## Engineering requirements
Specify request/provider IDs, fan-out and replay keys, retention, payload mismatch and races.
Record evidence, alternatives, owner and approval status. Do not mark an unapproved proposal accepted.

## Expected artifacts
Updated decision/specification and traceability references with review evidence.

## Acceptance criteria
- Given Same key different payload, when the specified behavior is reviewed or exercised, then conflict defined.
- Given Concurrent same key, when the specified behavior is reviewed or exercised, then one logical result specified.
- Required evidence is recorded in the execution report and linked to this task.

## Definition of Done
Meet the [shared DoD](../../definition-of-ready-and-done.md), pass [test plan](test-plan.md), review changes and record actual results. Owner approval is required for policy decisions.

## Risks and edge cases
Same key different payload; Concurrent same key. Verify the associated failure paths before closing.

See the [proposed contract](duplicate-contract.md) and [execution report](execution-report.md).
