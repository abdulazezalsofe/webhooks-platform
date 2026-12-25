# 0001 — modular monolith

Status — Accepted. Decision backlog D-01. Modular monolith design accepted under the project owner's Phase 1 engineering delegation.

## Context
One codebase must support independently scaled API, relay and workers.

## Problem
Separate runtime load without introducing independently owned services.

## Decision drivers
Preserve documented invariants, tenant isolation, operational recoverability and MVP scope.

## Alternatives
Layered monolith is simpler but weakens ownership; microservices add network and release cost.

## Proposed decision
Use modular monolith with application contracts and ports; deploy separate process entrypoints.

## Rationale
Separate runtime load without introducing independently owned services. The proposed approach balances the documented MVP constraints with explicit verification and operational boundaries.

## Positive consequences
Shared transactions and simpler operations.

## Negative consequences
Shared release and database failure domain.

## Risks
Boundary erosion; enforce dependency tests.

## Requirements supported
INV-01, INV-03, INV-06

## Related components and documents
02 §2; 05 §3. See [decision closure](../architecture/22-decision-closure.md).

## Open questions
Which modules need independent scaling?

## Approval owner
Technical Lead. Record approver, date and evidence only after authorization.
