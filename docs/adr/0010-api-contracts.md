# 0010 — api contracts

Status — Accepted. Decision backlog D-14. API design approved under project owner delegation. Endpoint schemas require review during implementation.

## Context
Management and ingestion have different trust models.

## Problem
Make errors and authorization predictable.

## Decision drivers
Preserve documented invariants, tenant isolation, operational recoverability and MVP scope.

## Alternatives
Unversioned routes simplify URLs but complicate breaking changes.

## Proposed decision
Use versioned HTTP contracts, bounded validation, safe errors and explicit management authorization; publish reviewed OpenAPI.

## Rationale
Make errors and authorization predictable. The proposed approach balances the documented MVP constraints with explicit verification and operational boundaries.

## Positive consequences
Reviewable client contracts.

## Negative consequences
Contract maintenance and compatibility tests.

## Risks
Auth/session and signature formats remain open.

## Requirements supported
FR-ING-01–06; FR-IAM-01–03

## Related components and documents
10 §§1–9. See [decision closure](../architecture/22-decision-closure.md).

## Open questions
See [Phase 1 decisions](../project-management/implementation/phase-1-engineering-decisions.md) for session, error and pagination rules.

## Approval owner
Product Owner + Technical Lead + Security Owner. Record approver, date and evidence only after authorization.
