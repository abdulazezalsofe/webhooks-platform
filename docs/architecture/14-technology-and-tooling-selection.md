# Technology and Tooling Selection

| Field | Value |
|---|---|
| Status | Research-backed proposal; not accepted |
| Research snapshot | 2026-12-20 |
| Approval | T-049 and relevant owners pending |
| Compatibility | Restricted bootstrap lockfile exists under WP-050 and WP-051; full-stack compatibility spike remains pending |

## 1. Decision method

No arbitrary numeric score is assigned. Options are compared qualitatively on requirement fit, reliability, security, maintainability, operational burden, integration, cost and reversibility. A technology is selected only if it solves a real requirement better than a simpler option. Version information below is a point-in-time research snapshot and must be rechecked when implementation starts.

## 2. Proposed stack summary

| Area | Candidate | Status | Reason / condition |
|---|---|---|---|
| Language | TypeScript stable | Proposed | Type safety and common language across backend/dashboard |
| Runtime | Node.js 26 LTS | Proposed; verify current LTS and Nest support | Long-lived runtime; package compatibility spike |
| Backend | NestJS 12 | Proposed | Modules, DI, guards, testing and process entrypoints |
| HTTP adapter | Express initially | Candidate | Familiar middleware/raw-body support; benchmark only if needed |
| Database | PostgreSQL 18.x | Proposed | ACID, constraints, transactions, MVCC, mature backup tooling |
| Data access | TypeORM 0.3.x or 1.x candidate | Pending compatibility spike | Nest integration and migrations; avoid assuming major version compatibility |
| Driver | pg | Proposed | PostgreSQL driver required by selected ORM/backend |
| Queue | BullMQ 6 PostgreSQL backend | Conditional | Avoid separate Redis if integration spike and load test pass |
| Queue alternative | BullMQ + Redis | Fallback | More mature/default backend and workload isolation at added cost |
| Cache | None initially | Defer | No measured cache requirement; query/index first |
| Validation | class-validator/class-transformer or equivalent | Proposed | Nest integration; validate DTO boundary |
| API docs | OpenAPI / Nest Swagger | Proposed | Contract discoverability and CI validation |
| Password hash | Argon2id | Proposed | Adaptive password hashing; benchmark parameters |
| API key | Random token + verifier hash | Proposed | One-way verification and revocation |
| HMAC secret | Envelope encryption / KMS | Required design, provider pending | Secret must be usable for MAC, not Hash-only |
| Tests | Vitest or Jest + Supertest | Pending repo setup | Unit and HTTP tests; use real PostgreSQL for integration |
| Containers | Docker / Compose | Proposed | Repeatable local environment and same image per process |
| CI/CD | GitHub Actions | Proposed | Native repository integration |
| Logs | Structured JSON (Pino candidate) | Proposed | Correlation and safe redaction |
| Metrics/traces | OpenTelemetry | Proposed | Vendor-neutral telemetry |
| Error tracking | Sentry or alternative | Optional, privacy review | External exception aggregation only if useful |
| Dashboard | React + TypeScript + Vite | Candidate | SPA client for Management API; confirm MVP frontend scope |
| Hosting | Managed PaaS or small cloud VM + managed DB | Pending | Choose region, HA, network egress and KMS after cost/security review |

## 3. Backend framework alternatives

| Option | Strengths | Costs | Recommendation |
|---|---|---|---|
| NestJS | Modules, DI, guards, validation ecosystem and worker process structure | Framework conventions and package compatibility | Candidate preferred if TypeScript/Nest plan retained |
| Fastify directly | Low overhead and explicit control | More architecture conventions to build | Consider only if performance evidence justifies |
| Express directly | Simple ecosystem | Less built-in module/application structure | Not preferred as sole organizing framework |

NestJS does not create architecture automatically; module ownership and domain dependency rules remain team responsibility.

## 4. Database and data-access alternatives

| Option | Strengths | Costs | Recommendation |
|---|---|---|---|
| PostgreSQL | ACID, row locking, constraints, MVCC, JSONB, mature ops | Requires backup/connection/vacuum care | Proposed system of record |
| MySQL | Mature relational database | Different locking/index and operational tradeoffs | No clear reason to prefer over PostgreSQL in this project |
| MongoDB | Flexible document storage | Relational tenant ownership, transactions and query constraints require careful modeling | Not preferred for this relational delivery lifecycle |
| TypeORM | Nest integration and migrations | Entity abstraction and major-version compatibility need testing | Conditional candidate |
| SQL-first / node-postgres | Explicit SQL, precise transaction control | More manual mapping and repository code | Strong alternative for complex queue/locking paths |
| Prisma | Strong generated types and developer workflow | Transaction/locking and Nest integration fit require evaluation | Alternative, not automatically superior |

## 5. Queue alternatives

| Option | Reliability / scaling | Operations / cost | Decision |
|---|---|---|---|
| BullMQ + PostgreSQL backend | At-least-once job processing; shares DB; throughput depends on workload | Fewer services but DB contention and connection-pool budget | Conditional candidate; spike required |
| BullMQ + Redis | Mature/default BullMQ backend; isolates queue load | Adds Redis persistence, monitoring, network and cost | Switch if benchmark or reliability needs |
| Custom PostgreSQL queue | Direct control with SKIP LOCKED | Team owns scheduling, retries, stalled detection, fairness and telemetry | Avoid unless library does not meet needs |
| Kafka | Durable event streaming, partitions and multiple consumers | Cluster operations and more complex semantics | Deferred by PRD; no MVP need established |

**Critical:** none of these replaces application Outbox. NestJS docs state Queue.add uses BullMQ's separate connection pool/autocommit and cannot participate in business transaction. Persist durable intent with Event/Delivery first.

## 6. Infrastructure and security tools

Docker Compose is useful for local PostgreSQL and queue dependencies. Production should use managed PostgreSQL if backup/PITR, connection limits, network controls and restore support are verified. Use provider secret manager/KMS for KEK where available; platform environment secrets alone do not solve encrypted HMAC storage if database ciphertext must be decryptable. Infrastructure as Code is useful once hosting topology stabilizes; avoid adopting it as a prerequisite to first local implementation.

## 7. Engineering toolchain

| Concern | Candidate | Acceptance condition |
|---|---|---|
| Package manager | npm/pnpm | Commit lockfile; CI installs frozen dependencies |
| Lint/type | ESLint/oxlint + TypeScript compiler | CI fails on lint/type errors |
| Tests | Vitest/Jest + Supertest | Unit and API tests; real DB integration |
| DB | Migration CLI + PostgreSQL service | Migration up/down or forward-fix strategy tested |
| API contract | OpenAPI validation / diff | Breaking change requires review |
| Load | k6 or autocannon | Repeatable workload, percentiles and environment recorded |
| Security | secret scan, dependency audit, container scan, SAST | No unresolved critical findings without explicit risk acceptance |
| CI | GitHub Actions | Lint, type, unit, integration, build, migration checks |
| Diagrams | Mermaid source in Git | Source editable; render validation in CI where possible |
| Observability | OpenTelemetry SDK/exporters | Trace/metric/log correlation without payload leakage |

## 8. Version and compatibility research

Version data must not be treated as lockfile values. On 2026-12-20, the inspected Engineering Execution Plan proposed Node.js 26 LTS, TypeScript 6.0.x, NestJS 12, PostgreSQL 18.7, BullMQ 6.7.x and a Nest BullMQ adapter. It also warned PostgreSQL 19 had recently appeared and recommended staying on PostgreSQL 18 until extension/ORM/hosting compatibility was tested.

The restricted bootstrap now has a package.json and lockfile. Its checks cover only the installed bootstrap dependencies. T-049 spike must validate the broader proposed stack:
- Node/Nest/TypeScript versions and module mode;
- TypeORM + Nest adapter + pg versions;
- BullMQ PostgreSQL backend + Nest adapter backendFactory;
- PostgreSQL major/minor, provider support and migration behavior;
- queue delayed/retry/stalled/QueueEvents behavior;
- connection pool limits across API/Relay/Worker;
- Docker image and CI reproducibility.

Do not adopt a release candidate or unsupported dependency combination in production.

## 9. Official and standards references

- [Node.js release schedule](https://github.com/nodejs/Release)
- [NestJS documentation](https://docs.nestjs.com/)
- [NestJS queues](https://docs.nestjs.com/techniques/queues)
- [NestJS Transactional Outbox](https://docs.nestjs.com/reliability/outbox)
- [BullMQ documentation](https://docs.bullmq.io/)
- [BullMQ PostgreSQL backend](https://docs.bullmq.io/guide/postgresql)
- [PostgreSQL supported versions](https://www.postgresql.org/support/versioning/)
- [PostgreSQL release notes](https://www.postgresql.org/docs/release/)
- [TypeScript releases](https://github.com/microsoft/TypeScript/releases)
- [OpenTelemetry documentation](https://opentelemetry.io/docs/)
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/cheatsheets/)
- [RFC 2104 HMAC](https://www.rfc-editor.org/rfc/rfc2104)

## 10. Revisit triggers

Revisit Queue backend when DB contention or latency exceeds approved budget. Revisit ORM when migrations, locking or query plans become hard to control. Revisit hosting when pilot region, RPO/RTO, network egress or KMS needs are known. Add cache only after profiling identifies repeated expensive reads and invalidation semantics are clear.

## 11. Approval required

Technical Lead approves architecture/tooling recommendation; Security Owner approves secret/network controls; Product Owner approves scope implications; hosting/cost owner approves provider and region. T-049 remains open until decisions and spike evidence are recorded.
