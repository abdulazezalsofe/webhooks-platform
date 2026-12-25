# 0011 — operations

Status — Accepted for MVP design. D-15 and D-16. Operations and Product Owner approval recorded below.

## Context
Recovery and diagnosis require explicit operational evidence.

## Problem
Measure health without exposing payloads.

## Decision drivers
Preserve documented invariants, tenant isolation, operational recoverability and MVP scope.

## Alternatives
Vendor-specific telemetry simplifies setup but increases coupling.

## Proposed decision
Use one region with isolated environments, private PostgreSQL, restricted worker egress, managed key protection, vendor-neutral telemetry, controlled migrations and tested restore. Use 24 hours RPO and 4 hours RTO as initial internal restore-drill targets. Alert on oldest due work over 5 minutes for 5 minutes, sustained ingestion failures over 1% for 5 minutes, and any KMS denial. Tune against measured pilot workload.

## Rationale
Measure health without exposing payloads. The proposed approach balances the documented MVP constraints with explicit verification and operational boundaries.

## Positive consequences
Observable backlog and recovery.

## Negative consequences
Operational cost and shared DB dependency.

## Risks
Targets are design assumptions, not customer promises. Validate restore feasibility and alert noise before deployment. Provider, region, budget, data residency and operations ownership need review before provisioning.

## Requirements supported
NFR Observability, Recovery, Reliability

## Related components and documents
15 §§3–10; 17 §§2–8. See [decision closure](../architecture/22-decision-closure.md).

## Open questions
Select and approve the actual provider, region, production recovery commitments and on-call ownership before deployment. No production provisioning or legal approval is asserted.

## Approval owner
Operations + Product Owner. At 2026-12-22T04:41:21Z, the user replied “اوافق” to the explicit request to approve ADR-0011 as Operations and Product Owner and authorize closure of WP-013/014/015 after verification. Approval covers single-region design, internal RPO 24h / RTO 4h, delay/error/KMS alerts and provider/region selection before production. Evidence is the current conversation.
