# 13 — خارطة الدراسة الكاملة

**الهدف:** بناء engineering judgment تدريجياً مع إبقاء التعلم مرتبطاً بمشروع Webhooks Platform.  
**إجمالي الجهد المقترح:** 160–220 ساعة للدفاع عن المعمارية بعمق جيد؛ التعمق Staff/Principal قد يستمر طوال التنفيذ والتشغيل.

## 1. Learning dependency graph

~~~mermaid
flowchart TD
  A["Architecture foundations + HTTP + SQL basics"]
  B["C4 / arc42 / ADR + quality attributes"]
  C["Modular Monolith + DDD + Ports and Adapters"]
  D["TypeScript / Node / Nest / data access"]
  E["Transactions + PostgreSQL internals"]
  F["Messaging + Outbox + Idempotency"]
  G["Retry / DLQ / Replay / failure semantics"]
  H["HTTP networking + HMAC + SSRF + tenant security"]
  I["Testing / concurrency / fault injection"]
  J["Docker / CI / deployment / observability"]
  K["Capacity / recovery / architecture evolution"]
  A --> B
  A --> D
  A --> E
  B --> C
  C --> D
  E --> F
  D --> F
  F --> G
  A --> H
  H --> I
  G --> I
  E --> I
  I --> J
  J --> K
~~~

## 2. Level 1 — Foundations

**هدف المستوى:** تعرف لغة المعمارية وتقرأ requirements وتفهم HTTP/SQL.

| الترتيب | الموضوع | الموارد | تمارين | الجهد | mastery |
|---|---|---|---|---|---|
| 1 | Architecture vs design/implementation | 01 Foundations; Fundamentals of Software Architecture 2e | 3 quality scenarios | 3h | تشرح فرق decision/code |
| 2 | FR/NFR/drivers/trade-offs | Architecture 01; learning 01 | trace FR-ING-06 to design | 2h | driver trace |
| 3 | C4/arc42/ADR | C4, arc42, Nygard ADR | redraw diagrams | 3h | Context/Container/ADR |
| 4 | HTTP fundamentals | RFC 9110; learning 06 | API request/status table | 3h | method/status semantics |
| 5 | SQL/relational/ACID basics | PostgreSQL tutorial | Lab 03/04 | 4h | FK/transaction behavior |
| 6 | JS/TS basics as needed | TypeScript Handbook / Node Learn | typed DTO and async example | 4h | explain runtime validation |

**خروج المستوى:** صفحة architecture drivers + Context Diagram + ERD draft.

## 3. Level 2 — Application Architecture

**هدف المستوى:** فهم structure, boundaries and dependency rules.

| الترتيب | الموضوع | الموارد | Labs | الجهد | mastery |
|---|---|---|---|---|---|
| 1 | Modular Monolith vs Microservices | learning 02; Fundamentals 2e | Lab 01 | 3h | defend D-01 |
| 2 | DDD strategic/tactical | Implementing DDD Ch. 1–14 selectively | Lab 02 | 6h | define bounded contexts/aggregates |
| 3 | Hexagonal/Clean/Onion | Software Architecture: The Hard Parts | component design | 3h | dependency direction |
| 4 | Nest Modules/DI/lifecycle | Nest official docs | Lab 13 starter | 4h | process/module separation |
| 5 | ADR and decision quality | ADR index + learning 10 | draft D-01 | 2h | Proposed vs Accepted |

**خروج المستوى:** module contracts + dependency graph + proposed ADR draft (not accepted unless approved).

## 4. Level 3 — Reliable Backend Systems

**هدف المستوى:** فهم durable acceptance and delivery semantics.

| الترتيب | الموضوع | الموارد | Labs | الجهد | mastery |
|---|---|---|---|---|---|
| 1 | PostgreSQL ACID/MVCC/WAL/locks | PostgreSQL manual; CMU 15-445 | Lab 04–06 | 10h | explain claim race |
| 2 | ORM vs SQL and migration | TypeORM docs + pg | transaction spike | 4h | same connection transaction |
| 3 | Messaging/queue semantics | BullMQ/Rabbit/Kafka official docs | Lab 07–08 | 6h | explain duplicate/lost ACK |
| 4 | Outbox/Relay/CDC | AWS Outbox, Debezium | Lab 07–08 | 8h | implement polling Relay |
| 5 | Idempotency and dedupe | DDIA 2e; architecture 07 | Lab 08 | 4h | uniqueness and request scope |
| 6 | Retry/backoff/DLQ/Replay | BullMQ retry, RFC 9110 | Lab 09 | 5h | prove INV-08 and replay lineage |
| 7 | Ordering/clock/consistency | Lamport paper; MIT course selective | failure scenarios | 3h | explain no-ordering decision |

**خروج المستوى:** minimal Outbox experiment, duplicate tests, Delivery state machine, failure matrix.

## 5. Level 4 — Production Engineering

**هدف المستوى:** حماية البيانات وتشغيل واستعادة النظام.

| الترتيب | الموضوع | الموارد | Labs | الجهد | mastery |
|---|---|---|---|---|---|
| 1 | Auth/RBAC/tenant isolation | OWASP API Top 10 + architecture threat model | Lab 11 | 4h | cross-tenant matrix |
| 2 | HMAC/secrets/KMS | RFC 2104, NIST 800-57, OWASP | Lab 10 | 5h | explain INV-07 conflict |
| 3 | SSRF/DNS/TLS | OWASP SSRF, RFCs | Lab 11 | 5h | DNS rebinding defense |
| 4 | Testing/concurrency/failure | learning 09 | Labs 04–11 | 6h | invariant test evidence |
| 5 | Docker/CI/migrations | Docker/GitHub docs | Lab 13 | 4h | reproducible build/release |
| 6 | Observability | OpenTelemetry + SRE book | Lab 12 | 4h | event trace |
| 7 | Backup/restore/RPO/RTO | PostgreSQL backup docs + SRE | Lab 14 | 4h | restore proof |

**خروج المستوى:** test/restore evidence plan, security checklist, operational dashboards/runbooks design.

## 6. Level 5 — Advanced Architecture

**هدف المستوى:** معرفة متى لا يعود التصميم مناسباً.

| الموضوع | متى تتعمق؟ | الموارد | الجهد |
|---|---|---|---|
| Distributed systems consistency/replication | عند DB HA, multiple regions, cross-service data | DDIA 2e; MIT 6.5840 selective | 12–20h |
| CDC/Debezium/WAL operations | عند polling load/multiple subscribers | Debezium docs | 4–8h |
| Kafka partitions/streams | فقط إذا streaming ecosystem becomes requirement | Kafka official docs | 6–10h |
| Advanced PostgreSQL internals | عند measurable DB bottlenecks | CMU 15-445/645 | 12–20h |
| SLO/capacity/error budget | قبل pilot/prod and growth | Google SRE book | 6h |
| Service extraction/data ownership | عند independent teams/scaling domains | Software Architecture: The Hard Parts | 5–8h |
| Multi-region/disaster recovery | إذا region isolation/SLA/data residency require | vendor standards + DDIA | 8–15h |

## 7. Essential vs Advanced vs Optional

### Essential for current proposed MVP
- architecture drivers/C4/ADR/governance;
- Modular Monolith/DDD boundaries/Ports and Adapters;
- PostgreSQL ACID/MVCC/locks/indexes/migrations;
- Outbox/Relay/Queue/idempotency/at-least-once;
- Delivery state machine/Retry/DLQ/Replay;
- HTTP/TLS/DNS/HMAC/SSRF;
- tenant authorization and secrets;
- integration/concurrency/failure/security tests;
- deployment/observability/backup restore.

### Advanced for deeper engineering understanding
- logical decoding/CDC/Debezium internals;
- advanced isolation and WAL/vacuum tuning;
- CAP/consistency/replication;
- circuit breaker/bulkhead/fair scheduling;
- SLO/error budgets/capacity;
- database query optimization.

### Optional until architecture evolves
- running Kafka clusters;
- full microservices governance/service mesh;
- Saga orchestration;
- Event Sourcing;
- CQRS read-model infrastructure;
- Kubernetes;
- multi-region active-active;
- distributed consensus implementation.

## 8. Study cadence and output

لا تقرأ 10 ساعات دون تطبيق. لكل topic:
1. قراءة تمهيدية.
2. رسم mechanism.
3. مثال من Webhooks Platform.
4. Failure scenario.
5. Lab or design artifact.
6. Explain aloud without notes.
7. Write one-page decision defense.

احفظ المخرجات في notes مستقلة أو commits learning-lab، ولا تخلط التجارب مع production code.

## 9. Mastery gates

- **Gate A:** تشرح الوعد عند 2xx وسبب Outbox.
- **Gate B:** ترسم Module/Context وتبرر Modular Monolith.
- **Gate C:** تنفذ duplicate-safe Outbox Relay محلياً.
- **Gate D:** تختبر tenant isolation وHMAC/SSRF threat model.
- **Gate E:** تعيد تشغيل DB/Worker/Queue وتثبت recovery.
- **Gate F:** تدافع عن 16 candidate decisions مع ذكر unresolved approval.

## 10. الموارد حسب الترتيب

ابدأ بـ[Architecture Foundations](01-software-architecture-foundations.md) ثم [Patterns](02-architectures-and-design-patterns.md) ثم [Distributed Systems](03-distributed-systems-and-messaging.md) و[Database](04-database-and-postgresql.md). لا تقفز إلى Kafka أو Kubernetes قبل إتقان Outbox وDB concurrency.
