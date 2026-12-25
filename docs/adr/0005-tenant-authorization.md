# 0005 — tenant authorization

Status — Accepted. Decision backlog D-07. Product Owner and Security Owner approval recorded in WP-003.

## Context
Resources belong to organizations and roles differ.

## Problem
Prevent cross-tenant access and escalation.

## Decision drivers
Preserve documented invariants, tenant isolation, operational recoverability and MVP scope.

## Alternatives
Org-only policy is simple; project memberships add fine control and complexity.

## Proposed decision
Use authenticated organization scope, explicit role/action checks and composite tenant constraints. Review proposed matrix in 22.

## Rationale
Prevent cross-tenant access and escalation. The proposed approach balances the documented MVP constraints with explicit verification and operational boundaries.

## Positive consequences
Consistent API and worker isolation.

## Negative consequences
Policy maintenance and negative tests required.

## Risks
Last-owner races and forged job context; guard mutations and reload ownership.

## Requirements supported
INV-06; FR-IAM-02

## Related components and documents
11 §§2,7; 22 F-02. See [decision closure](../architecture/22-decision-closure.md).

## Open questions
Review future changes to role grants and project boundaries with the owners.

The accepted [WP-003 authorization policy](../project-management/implementation/tasks/WP-003-approve-authorization-matrix/authorization-policy.md) defines role grants, machine scopes and ownership checks.

## Approval owner
Product Owner + Security Owner. Record approver, date and evidence only after authorization.
