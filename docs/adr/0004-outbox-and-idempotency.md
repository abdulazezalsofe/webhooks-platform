# 0004 — outbox and idempotency

Status — Accepted. Decision backlog D-05, D-06. Project owner delegated approval of consistent engineering decisions in Phase 1.

## Context
DB and queue writes can fail independently.

## Problem
Recover accepted work and suppress duplicate logical records.

## Decision drivers
Preserve documented invariants, tenant isolation, operational recoverability and MVP scope.

## Alternatives
Post-commit publish has a crash gap; CDC adds infrastructure.

## Proposed decision
Commit state and outbox together; poll with token leases, publish outside transaction and reconcile due work. Guard transitions and use scoped unique keys.

## Rationale
Recover accepted work and suppress duplicate logical records. The proposed approach balances the documented MVP constraints with explicit verification and operational boundaries.

## Positive consequences
Recoverable dispatch and explicit duplicate boundaries.

## Negative consequences
Duplicate signals and reconciliation load.

## Risks
External effects may repeat; verify crash points and unknown outcomes.

## Requirements supported
INV-01, INV-02, INV-03, INV-05, INV-08

## Related components and documents
07 §§5–10; 22 F-03/F-10. See [decision closure](../architecture/22-decision-closure.md).

## Open questions
Product must approve inbound key scope and retention.

The [WP-004 duplicate contract](../project-management/implementation/tasks/WP-004-define-duplicate-contracts/duplicate-contract.md) records project owner approval of identity scopes and the 24 hour request key window. WP-011 records the Outbox recovery design in [Phase 1 decisions](../project-management/implementation/phase-1-engineering-decisions.md).

## Approval owner
Technical Lead + Product Owner. Record approver, date and evidence only after authorization.
