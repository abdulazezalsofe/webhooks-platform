# 14 — تتبع المعرفة والقرارات المعمارية

هذا الملف يربط requirement → driver → candidate decision → technology/pattern → prerequisite → resource → lab → verification.

## 1. Core requirements and invariants

| Requirement / invariant | Architecture driver | Decision candidate | Concepts | Learning path | Resource / lab | Verification |
|---|---|---|---|---|---|---|
| FR-ING-06 / INV-01 | durable acceptance | D-02,D-05 | ACID, Outbox, transaction | 01,03,04,10 | AWS Outbox; Lab 04/07/08 | no 2xx pre-commit; Event+Outbox atomic |
| INV-02 / Delivery NFR | recoverable asynchronous delivery | D-04,D-06 | at-least-once, duplicates, idempotency | 03,08,10 | BullMQ docs; Lab 08 | duplicate publish safe |
| INV-03 | independent destination outcomes | D-01,D-09 | fan-out, bounded contexts, state model | 02,03,10 | Lab 02/09 | one Delivery per Destination; sibling states independent |
| INV-04 | immutable attempts | D-09 | append-only evidence, DB permissions | 02,04,09 | Lab 03/09 | old Attempt cannot mutate |
| INV-05 / FR-RPL-* | replay lineage | D-09,D-13 | new Delivery, audit, idempotency | 02,03,09,10 | Lab 09 | Replay leaves original history intact |
| INV-06 / GAP-003/018 | tenant isolation | D-07 | AuthN/AuthZ, RBAC, ABAC, composite FK, BOLA | 04,07,10 | OWASP; Lab 03/11 | negative cross-tenant suite |
| INV-07 / GAP-001 | usable but protected HMAC secret | D-08 | hash vs encryption, HMAC, KMS, AEAD | 06,07,10 | RFC 2104/NIST; Lab 10 | secret use succeeds without plaintext at rest |
| INV-08 / FR-RET-03 | terminal exhausted state | D-09 | state machine, scheduler eligibility | 02,03,09 | Lab 09 | DLQ never auto scheduled |
| FR-ROU-03 / GAP-014 | safe outbound network | D-12 | DNS, IP classes, TLS, SSRF, redirect | 06,07,10 | OWASP SSRF; Lab 11 | unsafe addresses/redirect rejected |
| GAP-006 | ingestion dedupe | D-06 | event IDs, unique constraints, idempotency windows | 03,04,10 | Lab 08 | duplicate provider event contract tests |
| GAP-007 | rule precedence/fan-out logical key | D-09 | routing, set semantics, unique DB key | 02,04,10 | Lab 02/03 | duplicates routes produce approved distinct Delivery set |
| GAP-008/017 | retention/redaction | D-11 | data classification, privacy, backups | 07,08,10 | OWASP logging; Lab 12/14 | retention/deletion tests |
| GAP-010/011 | retry classification/parameters | D-09 | HTTP statuses, transient/permanent, jitter | 03,06,10 | RFC 9110; Lab 09 | finite retry and Retry-After tests |
| GAP-012 | Replay authorization and batch bounds | D-07,D-09 | RBAC, idempotency, audit, batch jobs | 07,09,10 | Lab 09/11 | partial batch and authorization tests |
| GAP-014 | destination URL policy | D-12 | DNS rebinding/egress | 06,07,10 | Lab 11 | security test report |
| GAP-015 | durable acceptance/reconciliation | D-05,D-06 | Outbox, queue, DB source of truth | 03,04,10 | Lab 07/08/14 | queue-loss reconciliation |
| GAP-019/020 | key/config version behavior | D-08,D-13 | secret lifecycle/config snapshot | 04,07,10 | Lab 10/09 | retry/replay uses explicitly approved config |

## 2. Architecture and technology mapping

| Architecture decision candidate | Technology / pattern | Prerequisite subjects | Study resources | Labs | Verification |
|---|---|---|---|---|---|
| D-01 Modular Monolith | TS modules/Nest modules/DDD/Hexagonal | ARC-11, DDD-02, BE-02/03 | Fundamentals 2e, Implementing DDD, Nest docs | 01/02/13 | dependency graph and fitness tests |
| D-02 PostgreSQL system of record | PostgreSQL 18/19 candidate, SQL, ACID, MVCC | DB-01–07 | PG manual, CMU, DDIA 2e | 03–06/14 | transaction, lock, query plan, restore |
| D-03 data-access strategy | TypeORM 1.0 candidate, pg, raw SQL | DB-02/03/06, BE-05 | TypeORM transactions, PostgreSQL SQL docs | DB spike / Lab 04–06 | transaction manager and generated SQL |
| D-04 Queue backend | BullMQ PG vs Redis/RabbitMQ/Kafka | DIS-01/04/06, BE-04, DB-06 | BullMQ/RabbitMQ/Kafka docs | 08, mixed load spike | compatibility, pool budget, recovery |
| D-05 Outbox and polling Relay | Outbox table, SKIP LOCKED, lease, reconciliation | DB-02/03/05, DIS-02/04/05 | AWS Outbox, PG locking, Debezium | 04/06/07/08 | crash-after-publish and queue outage |
| D-06 semantics | At-least-once, idempotent consumer, dedupe | DIS-02/03 | DDIA 2e, BullMQ docs | 08/09 | duplicate and timeout side-effect test |
| D-07 tenant/RBAC | Membership, policy, composite FK, optional RLS | SEC-01/04, DB-01 | OWASP Access Control/API Top 10 | 03/11 | every resource path cross-tenant test |
| D-08 key management | API key hash; HMAC encryption/KMS | NET-03, SEC-02 | RFC 2104, NIST, OWASP | 10 | no plaintext storage/log |
| D-09 delivery policy | State machine, retry/jitter, DLQ, replay | DIS-03/06, NET-01 | RFC 9110, BullMQ retry docs | 09 | INV-03/04/05/08 tests |
| D-10 ordering | No ordering guarantee; Lamport concepts | DIS-07 | Lamport paper, DDIA 2e | sequence-order experiment | docs and consumer expectations |
| D-11 retention | data lifecycle/redaction/deletion | SEC-04, DB-07, OPS-04 | OWASP Logging, SRE | 12/14 | deletion/restore test |
| D-12 SSRF policy | URL validator, DNS resolution, egress | NET-02, SEC-03 | OWASP SSRF, RFC DNS/TLS | 11 | SSRF/DNS rebinding test |
| D-13 configuration snapshot | versioned config and keys | DB-01/07, SEC-02 | PG FKs/transactions, NIST | 09/10 | historical retry/replay config contract |
| D-14 API design | HTTP/REST/OpenAPI/pagination | NET-01, SEC-01 | RFC 9110, OpenAPI | API contract lab | OpenAPI diff/contract tests |
| D-15 deployment | Docker/Compose/hosting/migrations/backup | OPS-01/02/03 | Docker/GitHub/SRE/PG | 13/14 | staging deployment/restore |
| D-16 observability | structured logs/metrics/traces/OTel | OPS-04, DIS-02 | OTel docs, Google SRE | 12 | event trace and alert tests |

## 3. Technology and tool coverage rule

كل تقنية مقترحة في Technology Selection لها learning path:
- TypeScript/Node/NestJS → 05.
- PostgreSQL/pg/TypeORM candidates → 04 + 05.
- BullMQ/PostgreSQL backend/Redis/RabbitMQ/Kafka → 03 + 10 + resources.
- Docker/Compose/GitHub Actions → 08.
- OpenTelemetry/k6 → 08/09.
- OpenAPI/Swagger/Mermaid → 01/06/08.
- KMS/secret storage/OWASP → 07.
- DNS/TCP/TLS/HMAC → 06/07.

التقنيات المرفوضة/المؤجلة لها مستوى دراسة مناسب:
- Microservices/SOA/Serverless/Kafka/Saga/CQRS/Event Sourcing: افهم trade-offs، لا تطبقها إلا إذا تغيرت requirements.
- Redis: تعلم backend وpersistence basics إذا اختير.
- CDC/Debezium: تعمق عندما يبرر throughput/consumer topology تشغيل connector.

## 4. Decision mastery template

لكل D-XX اكتب:
1. prerequisite IDs from 00 inventory;
2. resource sections actually studied;
3. lab commit/evidence;
4. alternatives compared;
5. failure scenario explained;
6. committee questions answered;
7. decision status/approver if later approved.

لا تضع checkbox "Mastered" بناء على مشاهدة فيديو؛ يجب أن تشرح، وتطبق، وتختبر.

## 5. Remaining traceability work

- عندما يظهر Accepted ADR برقم فعلي، اربط candidate D-ID بالرقم.
- عندما يتحدد ORM/queue/hosting، استبدل candidate path بمسار version-specific and lockfile.
- عندما تُحسم GAP values، اربطها باختبارات قبول وقيم معتمدة.
- عندما تنفذ كل T-task، أضف implementation evidence لا مجرد link to proposed docs.
