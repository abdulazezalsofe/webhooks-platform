# WP-050 — Restricted NestJS Foundation Bootstrap

## Identity
- Phase 1 — Restricted Engineering Enablement
- Type Foundation Bootstrap Exception · P0 · Complexity M · Owner project owner
- Status DONE · Dependencies none · Blocking tasks none
- Authorization explicitly granted by the project owner in the restricted bootstrap request.

## Objective and rationale
Create a minimal, independently testable NestJS scaffold to reduce initialization uncertainty. This exception enables only the foundation and does not open Phase 2.

## Requirements and constraints
The [requirements drivers](../../../../architecture/01-requirements-and-architecture-drivers.md) §4 identify tenant isolation and durable acceptance as future constraints. This scaffold implements neither. [ADR-0001](../../../../adr/0001-modular-monolith.md) remains Proposed. Follow the proposed inward dependency direction in [module architecture](../../../../architecture/05-module-and-domain-architecture.md) without accepting that ADR.

## Scope
NestJS bootstrap, TypeScript, validated environment configuration, basic logging, unit and HTTP smoke tests, quality scripts, development documentation and agent instructions.

## Exclusions
No authentication, RBAC, organizations, database, migrations, HMAC, Outbox, queues, ingestion, routing, delivery, retry, DLQ or replay. No production infrastructure. Do not change WP-015 or WP-016 dependencies or approval status.

## Prerequisites
WP-050 is unused in the registry and repository. Existing Node 24 and npm support a bounded scaffold; verify package peer dependencies and record actual installed versions. Foundation choices remain provisional pending formal architecture approval.

## Engineering requirements
Validate environment before listening, avoid secret logging, close the application on shutdown and expose only a minimal smoke response. Use a single application module and avoid speculative modules.

## Expected artifacts
Package manifest and lockfile, TypeScript and lint configuration, src bootstrap and configuration, unit and e2e tests, local development and architecture notes, AGENTS.md.

## Acceptance criteria
- Given a clean install, npm ci and the production build succeed.
- Given invalid environment values, startup fails before listening without revealing values.
- Given valid configuration, the application starts and GET / returns the documented smoke response.
- Given the quality commands, type checking, lint, formatting and both test suites pass.
- Given the final diff, no excluded capability or dependency is present.

## Definition of Done
Record actual command results in [execution report](execution-report.md), review the diff and retain the original Phase 2 gates.

## Risks and limitations
The scaffold is provisional. WP-016 must later review it against approved architecture and complete remaining foundation work. No Phase 1 signoff is implied.

## Test plan
See [test-plan.md](test-plan.md).
