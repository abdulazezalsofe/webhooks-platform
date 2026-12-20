# 0003 — queue backend

Status — Proposed. Decision backlog D-04. No approval recorded.

## Context
Background work needs scheduling and recovery.

## Problem
Choose a backend without making it product truth.

## Decision drivers
Preserve documented invariants, tenant isolation, operational recoverability and MVP scope.

## Alternatives
PostgreSQL reduces services; Redis isolates load; custom queue adds ownership.

## Proposed decision
Conditionally evaluate BullMQ PostgreSQL, with Redis fallback after bounded compatibility and load spike.

## Rationale
Choose a backend without making it product truth. The proposed approach balances the documented MVP constraints with explicit verification and operational boundaries.

## Positive consequences
Potentially fewer services.

## Negative consequences
Shared DB pressure and dedicated connections.

## Risks
Unproven adapter versions; verify stalls, migrations and delayed jobs.

## Requirements supported
INV-01, INV-02; FR-RET-01

## Related components and documents
07 §7; 14 §§5,8. See the [spike plan](../architecture/23-queue-compatibility-spike-plan.md) and [decision closure](../architecture/22-decision-closure.md).

## Open questions
T-049/T-057 evidence and exact versions pending.

## Approval owner
Technical Lead. Record approver, date and evidence only after authorization.
