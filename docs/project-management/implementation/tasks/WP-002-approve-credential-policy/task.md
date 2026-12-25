# WP-002 — Approve credential policy

## Identity
- Phase 1 · Security · Decision / documentation
- Priority P0 · Complexity M · Status DONE · Owner Product Owner + Security Owner
- Dependencies WP-001
- Blocking tasks WP-009, WP-012, WP-013
- Proposed decisions [ADR-0006](../../../../adr/0006-credential-protection.md)

## Objective and context
Prepare INV-07 amendment and credential lifecycle for approval. This work protects the security boundary and enables its dependent tasks. Without it, the behavior below cannot be verified consistently.

## Requirements
- FR-IAM-03 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §2.6; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- FR-ING-04 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §2.1; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- FR-DEL-01 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §2.3; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.
- INV-07 — [Requirements and Architecture Drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §4; [Charter](../../../../product/project-charter.md) Non-Negotiable Constraints & Approval for invariants.

## Architecture constraints
Follow [module ownership](../../../../architecture/05-module-and-domain-architecture.md), [transaction boundaries](../../../../architecture/09-data-architecture.md) and [decision closure](../../../../architecture/22-decision-closure.md). Proposed choices require approval before implementation. Domain must not depend on framework or external adapters.

## Scope
In scope — Compare hash-only, envelope encryption and KMS MAC; obtain Product/Security decision and record rotation/revocation rules.

Out of scope — unrelated capabilities, unapproved policy changes and work assigned to later tasks. No application code or executable spike.

## Prerequisites
Complete listed dependencies and obtain the relevant owner decisions before closing this task.

## Engineering requirements
Compare hash-only, envelope encryption and KMS MAC; obtain Product/Security decision and record rotation/revocation rules.
Record evidence, alternatives, owner and approval status. Do not mark an unapproved proposal accepted.

## Expected artifacts
Updated decision/specification and traceability references with review evidence.

## Acceptance criteria
- Given Hash-only HMAC, when the specified behavior is reviewed or exercised, then reject as unusable for mac.
- Given Revoked version, when the specified behavior is reviewed or exercised, then policy denies use.
- Required evidence is recorded in the execution report and linked to this task.

## Definition of Done
Meet the [shared DoD](../../definition-of-ready-and-done.md), pass [test plan](test-plan.md), review changes and record actual results. Owner approval is required for policy decisions.

## Risks and edge cases
Hash-only HMAC; Revoked version. Verify the associated failure paths before closing.

## Execution evidence

See [execution report](execution-report.md). Product Owner and Security Owner approved the amendment and controls. ADR-0006 is Accepted.
