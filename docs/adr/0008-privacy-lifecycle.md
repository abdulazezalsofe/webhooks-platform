# 0008 — privacy lifecycle

Status — Accepted for project design. Decision backlog D-11. Owner approval recorded in WP-005.

## Context
Payloads and history have different privacy needs.

## Problem
Bound exposure while preserving necessary evidence.

## Decision drivers
Preserve documented invariants, tenant isolation, operational recoverability and MVP scope.

## Alternatives
Indefinite storage increases risk; immediate deletion harms investigation.

## Proposed decision
Separate payload and metadata retention, retain minimal lineage, audit controlled deletion and reapply deletions after restore.

## Rationale
Bound exposure while preserving necessary evidence. The proposed approach balances the documented MVP constraints with explicit verification and operational boundaries.

## Positive consequences
Reduced exposure and predictable lifecycle.

## Negative consequences
Deletion orchestration and backup expiry tracking.

## Risks
Legal holds and restore resurrection require policy.

## Requirements supported
INV-04/05/06; NFR Security

## Related components and documents
09 §10; 11 §8; 22 F-04. See [decision closure](../architecture/22-decision-closure.md).

## Open questions
Confirm applicable legal obligations and named hold authority before operational use.

The [WP-005 lifecycle policy](../project-management/implementation/tasks/WP-005-approve-data-lifecycle/data-lifecycle.md) records approved project retention periods, deletion and restore rules. The user's approval does not establish external legal compliance.

## Approval owner
Product + Privacy/Legal Owner. Record approver, date and evidence only after authorization.
