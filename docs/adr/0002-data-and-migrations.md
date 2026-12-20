# 0002 — data and migrations

Status — Proposed. Decision backlog D-02, D-03. No approval recorded.

## Context
Tenant resources and lifecycle records require relational integrity.

## Problem
Persist atomic state and safely evolve schema.

## Decision drivers
Preserve documented invariants, tenant isolation, operational recoverability and MVP scope.

## Alternatives
SQL-first gives control; ORM reduces mapping; document stores complicate relationships.

## Proposed decision
Use PostgreSQL, explicit migrations and tenant-aware constraints; evaluate TypeORM versus SQL-first for locking paths.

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
ORM compatibility and physical keys pending.

## Approval owner
Technical Lead. Record approver, date and evidence only after authorization.
