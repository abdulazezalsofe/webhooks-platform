# 00 — Master Learning Inventory

**Snapshot:** 2026-12-20. **Scope:** actual Webhooks Platform target architecture and its current decision backlog.

## 1. How to read this inventory

The source repository has a proposed architecture package but no application source, dependency lockfile, migrations, tests, or accepted ADRs. The ADR index records 16 candidate decisions (D-01–D-16), not Accepted ADRs. The inventory therefore uses **Related decision candidate** rather than pretending decisions have been approved.

Importance:
- **Critical:** necessary to understand/defend core correctness or security.
- **High:** necessary to implement/operate safely.
- **Medium:** useful supporting depth.
- **Optional:** only required if an alternative/evolution is selected.

Knowledge level:
- **Beginner:** explain terminology and a simple model.
- **Intermediate:** reason about implementation, edge cases and failure behavior.
- **Advanced:** evaluate trade-offs, internals and operational limits.

## 2. Architecture and requirements inventory

| Subject ID | Subject / category | Candidate decision | Requirement | Architecture document | Importance / level | Prerequisites | Learning objective | Project application / verification |
|---|---|---|---|---|---|---|---|---|
| ARC-01 | Software architecture vs detailed design / Theory | D-01 | all FR/NFR | 01,02 | Critical / Beginner | basic programming | distinguish structural decisions from code details | classify architecture claims in review |
| ARC-02 | Architecture drivers / Theory | D-01,D-02,D-05 | FR-ING-06, NFR | 01 | Critical / Intermediate | ARC-01 | derive constraints from requirements | trace driver to Outbox decision |
| ARC-03 | Quality attributes / Theory | D-01,D-02,D-05,D-15 | NFR-* | 01,13 | Critical / Intermediate | ARC-02 | write measurable scenarios | write 3 stimulus/environment/response/measure scenarios |
| ARC-04 | Trade-off analysis / Practice | all D-* | GAP-* | 02,19,20 | Critical / Intermediate | ARC-02 | compare realistic options | defend Queue/Postgres alternatives |
| ARC-05 | C4 model / Documentation | D-01 | — | 03,04,05,06 | High / Beginner | ARC-01 | model system context/container/component | redraw project context and container |
| ARC-06 | arc42 / Documentation | — | — | README | Medium / Beginner | ARC-05 | organize architecture knowledge | map package to arc42 drawers |
| ARC-07 | ADR governance / Documentation | all D-* | GAP-* | ../adr/README.md | Critical / Intermediate | ARC-04 | distinguish proposal from accepted decision | draft an ADR with consequences and approval gate |
| ARC-08 | Mermaid/docs-as-code / Tool | — | — | diagrams/ | High / Beginner | ARC-05 | author/read diagrams under version control | validate all 23 architecture diagrams |
| ARC-09 | Traceability / Practice | all | FR/NFR/INV | 16 | Critical / Intermediate | ARC-02 | link requirement to test | complete one full trace row |
| ARC-10 | Fitness functions / Practice | D-01,D-03,D-07 | INV-06 | 18 | High / Intermediate | ARC-08 | enforce architecture rules in CI | build no-cycles/no-import checks |
| ARC-11 | Coupling/cohesion/modularity / Theory | D-01 | — | 05 | Critical / Intermediate | ARC-01 | identify stable module ownership | critique dependency graph |
| ARC-12 | Reversibility/technical debt / Theory | all | — | 02,14,19 | High / Intermediate | ARC-04 | identify exit path and migration trigger | write revisit conditions |

## 3. Architecture styles and DDD

| Subject ID | Subject | Related decision | Requirements/docs | Importance / level | Prerequisites | Objective | Project application / verification |
|---|---|---|---|---|---|---|---|
| PAT-01 | Monolith vs Modular Monolith | D-01 | INV-* / 02 | Critical / Intermediate | ARC-11 | explain module boundary vs deployment unit | justify proposed style |
| PAT-02 | Microservices | D-01 | scope / 02 | Medium / Intermediate | PAT-01, DIS-01 | evaluate operational cost | explain why not MVP |
| PAT-03 | SOA | D-01 | scope / 02 | Optional / Intermediate | PAT-02 | compare service governance | explain limited fit |
| PAT-04 | Event-Driven Architecture | D-05,D-06 | FR-ING-06 / 06,07 | Critical / Intermediate | DIS-01 | reason about asynchronous flow | model EventAccepted |
| PAT-05 | Layered Architecture | D-01,D-03 | — / 05 | High / Beginner | ARC-11 | understand layer responsibilities | design module layers |
| PAT-06 | Hexagonal/Clean/Onion | D-01,D-03 | — / 05 | High / Intermediate | PAT-05 | protect domain dependency direction | no framework imports from Domain |
| DDD-01 | Domain/subdomains/Core Domain | D-01 | scope / 05 | High / Beginner | ARC-02 | identify product domain | classify core/supporting/generic |
| DDD-02 | Bounded Context/Ubiquitous Language | D-01 | INV-03/04/05 / 05 | Critical / Intermediate | DDD-01 | define Event vs Delivery language | glossary review |
| DDD-03 | Entity/Value Object/Aggregate/Root | D-02,D-09 | INV-* / 05,09 | High / Intermediate | DDD-02, DB-01 | model consistency boundaries | propose Delivery aggregate |
| DDD-04 | Repository/Domain Service/Application Service | D-03 | — / 05 | High / Intermediate | DDD-03, BE-05 | place behavior and persistence interfaces | model use case interfaces |
| DDD-05 | Domain Event vs Integration Event | D-05,D-06 | FR-ING-06 / 07 | Critical / Intermediate | PAT-04, DDD-02 | distinguish local events from messages | define EventAccepted contract |
| DDD-06 | Context Map / Anti-Corruption Layer | D-01,D-14 | FR-ING-04 / 05,10 | Medium / Advanced | DDD-02 | translate provider contract | design signature adapter |

## 4. Design and reliability patterns

| Subject ID | Subject | Decision | Requirement/docs | Importance / level | Prerequisites | Learning objective | Application / verification |
|---|---|---|---|---|---|---|---|
| PAT-07 | Repository + Unit of Work | D-03,D-05 | INV-01 / 07,09 | Critical / Intermediate | DB-02, BE-05 | transaction-aware persistence | Event+Outbox atomic test |
| PAT-08 | Dependency Injection | D-01,D-03 | — / 05 | High / Beginner | BE-02 | invert dependencies | Nest port adapter |
| PAT-09 | Strategy/Factory/Adapter/Facade | D-03,D-08,D-12 | GAP-001/014 / 05,11 | High / Intermediate | PAT-06 | isolate provider/key/network variations | signature and HTTP adapters |
| PAT-10 | State/Command/Specification | D-09 | INV-03/08 / 08 | High / Intermediate | DDD-03 | express lifecycle and rules | transition and replay tests |
| PAT-11 | Middleware/Chain/Decorator/Observer | D-14,D-16 | NFR security/obs / 10,17 | Medium / Intermediate | BE-02 | use cross-cutting composition safely | request id, validation chain |
| PAT-12 | Transactional Outbox | D-05 | FR-ING-06, INV-01 / 07 | Critical / Advanced | DB-02, DIS-02 | eliminate DB/queue dual-write gap | implement relay lab |
| PAT-13 | Idempotent Consumer/Dedup | D-06 | INV-02, GAP-006 / 07,08 | Critical / Advanced | DIS-03, DB-04 | tolerate duplicate messages | duplicate dispatch test |
| PAT-14 | Retry/Exponential Backoff/Jitter | D-09 | FR-RET-01 / 08 | Critical / Intermediate | DIS-04, NET-05 | retry only transient failures | deterministic schedule tests |
| PAT-15 | DLQ/Replay | D-09 | FR-RET-03/04, FR-RPL-* / 08 | Critical / Intermediate | PAT-14, SEC-02 | terminal state and immutable replay history | replay lineage test |
| PAT-16 | Circuit Breaker/Bulkhead/Backpressure | D-09,D-16 | NFR rate limiting / 13,17 | High / Advanced | PAT-14, DIS-06 | contain noisy destination/failures | fairness/backlog experiment |
| PAT-17 | Rate Limiting/Throttling | D-09,D-12 | GAP-009/014 / 11,13 | High / Intermediate | NET-01 | protect tenants and destinations | burst and 429 tests |
| PAT-18 | Saga/CQRS/Event Sourcing | alternative | — / 02,07,09 | Optional / Advanced | PAT-04, DB-03 | recognize when not needed | explain why deferred |

## 5. Distributed systems and messaging

| Subject ID | Subject | Decision | Requirements/docs | Importance / level | Prerequisites | Objective | Application / verification |
|---|---|---|---|---|---|---|---|
| DIS-01 | Process/thread/concurrency/parallelism | D-01,D-04 | NFR scalability / 04,13 | High / Beginner | BE-01 | separate process from async task | API/Worker topology |
| DIS-02 | Partial failure/network/timeout/latency | D-05,D-06 | INV-02 / 06,07 | Critical / Intermediate | NET-02 | reason about ambiguous outcomes | lost HTTP response lab |
| DIS-03 | At-most/at-least/exactly-once/idempotency | D-06 | INV-02, GAP-006 / 07,08 | Critical / Advanced | DIS-02 | define guarantee boundaries | committee explanation |
| DIS-04 | Queues/ack/producer/consumer/poison messages | D-04 | FR-ING-06 / 07 | Critical / Intermediate | DIS-01 | understand job lifecycle | duplicate and failure lab |
| DIS-05 | Polling/CDC/WAL/Debezium | D-05 | INV-01 / 07 | High / Advanced | DB-05, DIS-04 | compare relay strategies | polling vs CDC note |
| DIS-06 | Backpressure/retry storm/fault isolation | D-09 | NFR rate limiting / 08,13 | High / Advanced | DIS-02, DIS-04 | control resource amplification | load/failure test |
| DIS-07 | Ordering/clocks/causality/consistency | D-10 | GAP-005 / 07,08 | Medium / Advanced | DIS-02 | understand out-of-order delivery | argue no ordering promise |
| DIS-08 | RabbitMQ/Kafka/Redis/Postgres queue | D-04 | T-049 / 14 | Medium / Intermediate | DIS-04 | evaluate brokers at correct depth | comparison matrix |

## 6. Database engineering

| Subject ID | Subject | Decision | Requirements/docs | Importance / level | Prerequisites | Objective | Application / verification |
|---|---|---|---|---|---|---|---|
| DB-01 | Relational model/keys/constraints/normalization | D-02,D-03 | INV-03/06 / 09 | Critical / Beginner | ARC-01 | model tenant integrity | ERD/constraint review |
| DB-02 | ACID/transactions/isolation | D-02,D-05 | INV-01 / 07,09 | Critical / Intermediate | DB-01 | define atomic writes | rollback test |
| DB-03 | MVCC/locks/deadlocks/SKIP LOCKED | D-02,D-05 | INV-01/02 / 07,09 | Critical / Advanced | DB-02 | claim concurrent outbox work | two-session experiment |
| DB-04 | Indexes/B-tree/GIN/BRIN/planner | D-02 | dashboard/backlog / 09,13 | High / Intermediate | DB-01 | optimize actual query shape | EXPLAIN test |
| DB-05 | WAL/checkpoint/vacuum/recovery | D-02,D-05 | NFR recovery / 07,09,15 | High / Advanced | DB-02 | understand durability/bloat | inspect stats/restore |
| DB-06 | Pooling/ORM/SQL/migrations | D-03,D-04 | T-049/T-054 / 09,14 | Critical / Intermediate | DB-02, BE-05 | manage transaction/connection budgets | ORM spike |
| DB-07 | Backup/PITR/retention/partitioning | D-11,D-15 | GAP-008 / 09,15 | High / Advanced | DB-05 | recover data and manage volume | restore drill |

## 7. Backend, API and toolchain

| Subject ID | Subject | Decision | Requirements/docs | Importance / level | Prerequisites | Objective | Application / verification |
|---|---|---|---|---|---|---|---|
| BE-01 | JavaScript/Node Event Loop/worker pool | D-01,D-04 | NFR performance / 04,13 | High / Intermediate | JS basics | explain I/O vs CPU work | Event Loop lab |
| BE-02 | TypeScript types/modules/runtime validation | D-01,D-03 | — / 05,10 | High / Intermediate | BE-01 | strict types and runtime parsing | DTO/type tests |
| BE-03 | Nest modules/DI/guards/pipes/interceptors | D-01,D-14 | GAP-003/018 / 04,05,10 | High / Intermediate | BE-02 | framework composition | module/guard exercise |
| BE-04 | Nest lifecycle/application context/workers | D-04 | — / 04,15 | High / Intermediate | BE-03 | run separate process entrypoints | graceful shutdown |
| BE-05 | TypeORM/pg/transactions/migrations | D-03 | INV-01 / 09,14 | Critical / Intermediate | DB-02 | correct persistence adapter | transaction spike |
| TOOL-01 | npm/pnpm/lint/formatter/tests | D-03 | T-055/T-057 / 18 | High / Beginner | BE-02 | reproducible toolchain | CI job |
| TOOL-02 | Docker/Compose/GitHub Actions | D-15 | T-055 / 15,18 | High / Intermediate | Linux basics | repeatable env/release | Compose + CI |
| TOOL-03 | OpenAPI/Swagger/Mermaid | D-14 | T-045/T-046 / 10, diagrams | High / Intermediate | NET-01, ARC-05 | maintain contracts and diagrams | spec validation |

## 8. HTTP, security and operations

| Subject ID | Subject | Decision | Requirements/docs | Importance / level | Prerequisites | Objective | Application / verification |
|---|---|---|---|---|---|---|---|
| NET-01 | HTTP methods/status/headers/REST/pagination | D-14 | FR-* / 10 | Critical / Beginner | basic networking | design correct API semantics | route contract test |
| NET-02 | DNS/TCP/TLS/proxy/keep-alive/timeouts | D-12,D-14 | GAP-014 / 10,11 | Critical / Intermediate | NET-01 | reason about connection failures | lost response lab |
| NET-03 | Raw body/HMAC/hash/signature | D-08 | GAP-001/019 / 11 | Critical / Advanced | crypto basics, NET-02 | verify source/destination messages | signature tests |
| SEC-01 | AuthN/AuthZ/RBAC/ABAC/tenant | D-07 | INV-06/GAP-003/018 / 11,12 | Critical / Advanced | NET-01 | prevent BOLA/escalation | adversarial access suite |
| SEC-02 | API key/hash/encryption/KMS/rotation | D-08,D-13 | INV-07/GAP-001/019 / 11 | Critical / Advanced | SEC-01, NET-03 | protect credential lifecycle | key tests |
| SEC-03 | SSRF/DNS rebinding/egress | D-12 | FR-ROU-03/GAP-014 / 11,12 | Critical / Advanced | NET-02 | safe destination requests | controlled SSRF lab |
| SEC-04 | OWASP/STRIDE/log redaction/DoS | D-07,D-11,D-12 | GAP-008/014/017 / 11,12 | High / Intermediate | SEC-01 | threat-model controls | risk test suite |
| OPS-01 | Linux/Docker/network/secrets | D-15 | T-031/T-115 / 15 | High / Intermediate | OS/network basics | package and deploy processes | Compose lab |
| OPS-02 | CI/CD/migrations/rollback | D-15 | T-055/T-110 / 15,18 | High / Intermediate | TOOL-02, DB-06 | release safely | staging pipeline |
| OPS-03 | SLI/SLO/SLA/RPO/RTO/DR | D-15,D-16 | GAP-008 / 13,15,17 | High / Advanced | OPS-01 | operational target design | recovery exercise |
| OPS-04 | Logs/metrics/traces/OpenTelemetry | D-16 | NFR Observability / 17 | High / Intermediate | BE-01, NET-02 | correlate Event lifecycle | end-to-end trace |
| QA-01 | Unit/integration/E2E/contract/load/security | — | INV-* / 18 | Critical / Intermediate | BE-02, DB-02 | prove invariants | full test matrix |
| QA-02 | Failure/concurrency/restore/fitness functions | — | INV-01–08 / 18 | Critical / Advanced | QA-01, DIS-03, DB-03 | validate recovery and architecture | fault injection suite |

## 9. Required learning paths

Every significant proposed technology/pattern is mapped to one of:
- **Primary deep path:** PAT-12, DIS-03, DB-02/03/05, SEC-01/02/03.
- **Implementation path:** BE-01–05, TOOL-01–03, NET-01–03.
- **Evaluation path:** PAT-02/03/18, DIS-08, D-04 queue alternatives, D-15 hosting.
- **Operational path:** OPS-01–04, DB-07, QA-02.

A learner should not spend equal depth on all alternatives. Deeply understand the selected/required behavior; learn alternative technologies enough to make an informed comparison; go deeper only if a decision changes.

## 10. Master inventory completion rule

When an ADR is Accepted, add its actual ADR number to the relevant rows. If an implementation changes a technology, add the verified package/version and implementation evidence. Do not retroactively label a proposed decision as historical fact.
