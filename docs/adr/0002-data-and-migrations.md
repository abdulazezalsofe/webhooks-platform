# 0002 — data and migrations

Status — Accepted. Decision backlog D-02, D-03. PostgreSQL and explicit migration design accepted under the project owner's Phase 1 delegation. ORM selection remains subject to compatibility evidence.

## Context
Tenant resources and lifecycle records require relational integrity.

## Problem
Persist atomic state and safely evolve schema.

## Decision drivers
Preserve documented invariants, tenant isolation, operational recoverability and MVP scope.

## Alternatives
SQL-first gives control; ORM reduces mapping; document stores complicate relationships.

## Proposed decision
Use PostgreSQL, explicit migrations and tenant-aware constraints. Select SQL-first with pg for transaction and locking control. TypeORM remains an alternative if mapping costs justify a later reviewed change.

## Rationale
Persist atomic state and safely evolve schema. The proposed approach balances the documented MVP constraints with explicit verification and operational boundaries.

## Positive consequences
Atomic transactions and guarded updates.

## Negative consequences
Pool sizing and migration coordination.

## Risks
Cross-tenant references and schema drift; test constraints and rolling upgrades.

## Requirements supported
INV-01, INV-06; FR-DEL-04

## Related components and documents
09 §§2–9; 14 §4. See [decision closure](../architecture/22-decision-closure.md).

## Open questions
Physical keys and migration compatibility must be verified in WP-018. No TypeORM compatibility claim is made. SQL-first selection follows the owner's delegated engineering decisions.

## Approval owner
Technical Lead. Record approver, date and evidence only after authorization.
