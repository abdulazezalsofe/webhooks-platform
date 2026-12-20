# 0011 — operations

Status — Proposed. Decision backlog D-15, D-16. No approval recorded.

## Context
Recovery and diagnosis require explicit operational evidence.

## Problem
Measure health without exposing payloads.

## Decision drivers
Preserve documented invariants, tenant isolation, operational recoverability and MVP scope.

## Alternatives
Vendor-specific telemetry simplifies setup but increases coupling.

## Proposed decision
Propose single-region deployment, vendor-neutral telemetry, controlled migrations and tested restore.

## Rationale
Measure health without exposing payloads. The proposed approach balances the documented MVP constraints with explicit verification and operational boundaries.

## Positive consequences
Observable backlog and recovery.

## Negative consequences
Operational cost and shared DB dependency.

## Risks
RPO/RTO and hosting unapproved; run restore drills.

## Requirements supported
NFR Observability, Recovery, Reliability

## Related components and documents
15 §§3–10; 17 §§2–8. See [decision closure](../architecture/22-decision-closure.md).

## Open questions
Approve provider, region, RPO/RTO and alert thresholds.

## Approval owner
Operations + Product Owner. Record approver, date and evidence only after authorization.
