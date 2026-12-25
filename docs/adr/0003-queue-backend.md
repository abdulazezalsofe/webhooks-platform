# 0003 — queue backend

Status — Accepted for initial development under delegated engineering authority. D-04. Production capacity remains unverified.

## Context
Background work needs scheduling and recovery.

## Problem
Choose a backend without making it product truth.

## Decision drivers
Preserve documented invariants, tenant isolation, operational recoverability and MVP scope.

## Alternatives
PostgreSQL reduces services; Redis isolates load; custom queue adds ownership.

## Proposed decision
Use BullMQ PostgreSQL for initial implementation, with the application Outbox as the durable authority. Pin the tested versions and run migrations as a controlled release step. Evaluate Redis if deployment load or recovery qualification fails.

## Rationale
Choose a backend without making it product truth. The proposed approach balances the documented MVP constraints with explicit verification and operational boundaries.

## Positive consequences
Potentially fewer services.

## Negative consequences
Shared DB pressure and dedicated connections.

## Risks
Shared database contention and unverified production capacity. The local spike covers factory propagation, schema-changing upgrade, delay, stalls and brief outage recovery. Sustained load and outage testing remain release risks.

## Requirements supported
INV-01, INV-02; FR-RET-01

## Related components and documents
07 §7; 14 §§5,8. See the [spike plan](../architecture/23-queue-compatibility-spike-plan.md) and [decision closure](../architecture/22-decision-closure.md).

## Open questions
See [local compatibility results](../project-management/implementation/queue-compatibility-results.md). Production workload, schema-changing upgrade and restore qualification remain open.

## Approval owner
Technical Lead. The project owner delegated engineering decisions and authorized Phase 2. The local development budget and evidence are recorded in the [experiment results](../project-management/implementation/queue-compatibility-results.md). Production workload budgets require separate approval.
