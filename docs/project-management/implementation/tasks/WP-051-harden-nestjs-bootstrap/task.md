# WP-051 — Harden NestJS Bootstrap After Independent Review

## Identity

- Phase 1 · Restricted engineering enablement
- Type Engineering hardening · Priority P0 · Complexity M
- Status VERIFIED · Owner project owner
- Dependency WP-050 (DONE)
- Blocks no existing task. WP-015 and WP-016 retain their original dependencies and gates.

## Objective

Address M-01–M-04 and L-01–L-03 from the independent review of [WP-050](../WP-050-restricted-nestjs-foundation-bootstrap/task.md). The owner requested this bounded follow-up in the task request.

## Scope

Unify compilation for development and production, verify decorator metadata with real Nest dependency injection, test the application process lifecycle, clean build outputs, configure listening hosts, improve test watching and startup diagnostics, and clarify documentation.

## Exclusions

No business features, database, ORM, queue, Redis, new architecture approvals, Phase 1 signoff or Phase 2 authorization. Preserve WP-001 evidence and WP-050 status.

## Acceptance criteria

- A real injected provider and its design:paramtypes are verified under tsc; record the tsx comparison.
- Development and production run the same tsc output. Watch commands cover the applicable tests.
- Process tests verify invalid startup without secret disclosure, successful startup and graceful termination.
- Clean builds remove stale dist output safely. HOST is validated and documented for development, deployment and tests.
- Startup diagnostics identify safe configuration fields without printing values.
- Existing tests and quality checks pass, and the execution report maps every review finding to evidence.

## References

[Test plan](test-plan.md), [execution report](execution-report.md), [execution standard](../../task-execution-standard.md), [bootstrap boundaries](../../../../architecture/bootstrap-notes.md).

Implementation and verification are complete. Owner acceptance remains to be recorded before marking DONE under the execution standard.
