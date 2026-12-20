# 0007 — delivery and replay

Status — Proposed. Decision backlog D-09, D-10, D-13. No approval recorded.

## Context
External HTTP outcomes can be unknown and configurations change.

## Problem
Bound retries and preserve independent delivery history.

## Decision drivers
Preserve documented invariants, tenant isolation, operational recoverability and MVP scope.

## Alternatives
Unlimited retries overload targets; current config can redirect historical work; ordered partitions constrain throughput.

## Proposed decision
Use finite jittered retries, terminal DLQ, no ordering promise and versioned delivery configuration. Replay creates new Delivery using reviewed current config.

## Rationale
Bound retries and preserve independent delivery history. The proposed approach balances the documented MVP constraints with explicit verification and operational boundaries.

## Positive consequences
Auditable independent outcomes.

## Negative consequences
Version retention and possible duplicate effects.

## Risks
Revoked secrets and disabled targets must stop sending; approve batch bounds and policy.

## Requirements supported
INV-02/03/04/05/08; FR-RPL-01–03; FR-RET-01–03

## Related components and documents
08 §§4–9; 22 F-05/F-06/F-08. See [decision closure](../architecture/22-decision-closure.md).

## Open questions
Approve numeric policy, replay eligibility and config selection.

## Approval owner
Product Owner + Technical Lead + Security Owner. Record approver, date and evidence only after authorization.
