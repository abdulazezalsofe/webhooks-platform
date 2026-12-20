# 0008 — privacy lifecycle

Status — Proposed. Decision backlog D-11. No approval recorded.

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
Approve periods, holds and deletion authority.

## Approval owner
Product + Privacy/Legal Owner. Record approver, date and evidence only after authorization.
