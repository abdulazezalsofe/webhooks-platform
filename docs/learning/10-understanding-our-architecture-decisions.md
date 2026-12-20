# 10 — فهم القرارات المعمارية للمشروع

**هذا أهم ملف في المنهج.** اقرأه مع [ADR Index](../adr/README.md) و[Technology Selection](../architecture/14-technology-and-tooling-selection.md).

## 1. الحالة الفعلية للقرارات

لم يُعتمد أي ADR حتى snapshot 2026-12-20. الملفات أدناه تشرح **D-01 إلى D-16 candidate decisions** الموجودة في ADR backlog؛ لا تسمها Accepted. أي rationale هو proposed engineering rationale يستند إلى المتطلبات والقيود الحالية.

## 2. D-01 — Modular Monolith and Process Boundaries

### A. المشكلة
نحتاج حدوداً تمنع تشابك Identity/Ingestion/Events/Routing/Delivery دون فرض تكاليف Microservices.

### B. المعرفة المطلوبة
ARC-01/02/11، PAT-01/05/06، DDD bounded contexts، Dependency Inversion، process vs service.

### C. الفكرة والآلية
Codebase واحد مقسم إلى Modules لها public application contracts وdata ownership. يمكن تشغيل API وRelay وWorkers كعمليات منفصلة من نفس build. process separation ليس microservice separation.

### D. البدائل
Layered monolith فقط؛ Microservices؛ SOA؛ Serverless functions.

### E–F. المقارنة والسبب المقترح
Modular Monolith يعطي module boundaries وlocal calls/transactions وسهولة release. Layered only قد لا يمنع direct cross-module writes. Microservices تضيف network/ops/distributed consistency دون دليل حاجة. SOA/Serverless تزيد governance/runtime constraints.

### G–I. Trade-offs
مكسب: وضوح ownership مع deployment بسيط. التضحية: DB/process failure domain مشترك وضرورة architecture tests. خطأ القرار يظهر عندما module يحتاج scale/isolation مختلفاً بصورة لا تحلها worker process.

### J. Failure
DB outage يوقف durable writes للجميع. Worker crash لا يسقط API لكنه يترك jobs recoverable. module boundary violation خطر maintainability.

### K–L. Implementation and validation
مجلدات modules مستقلة، public contracts، no circular imports، no domain imports لـNest/ORM/BullMQ. اختبارات dependency graph.

### M. متى نعيد النظر؟
Independent team ownership، different availability/security domain، measured scaling constraints أو releases المتعارضة.

### N. Resources
[Fundamentals of Software Architecture](https://www.oreilly.com/library/view/fundamentals-of-software/9781098175504/)؛ [C4](https://c4model.com/introduction).

### O. Committee Defense
**س: لماذا لا تفصل Delivery إلى microservice؟**  
ج: لا يوجد دليل أن الفصل الشبكي يحل bottleneck؛ worker process مستقل يتيح scaling مع domain/data sharing. Microservice ستفرض network failure, data contract, distributed transaction/recovery and operations.

## 3. D-02 — PostgreSQL as Durable System of Record

### A. المشكلة
Event, Outbox, Delivery, Attempt, tenant entities تحتاج علاقات وconstraints وtransactions وconcurrent claims.

### B. الخلفية
DB-01–07: relational model, ACID, MVCC, WAL, locks, indices, migrations, connection pools, backup.

### C. الآلية
PostgreSQL relational database؛ Event+Outbox commit واحد؛ Delivery/Attempt state محفوظة في durable tables؛ unique/FK/check constraints تحمي invariants؛ row locks/conditional update تحمي claims.

### D. البدائل
MySQL, MongoDB, distributed event store, queue as truth.

### E–F. المقارنة
PostgreSQL fits relational ownership and atomic multi-row updates. MongoDB flexible documents but less natural for relational constraints and Delivery lifecycle. MySQL ممكن لكن لا يملك سبباً واضحاً ليفضّل هنا. Queue as truth يخلط processing state مع business record.

### G–I. Trade-offs
مكسب: transactional boundary وconstraints وoperational maturity. التضحية: database bottleneck/failure domain, connection/vacuum/index maintenance.

### J. Failure
DB unavailable → no durable accept, so no 2xx. Failover can make commit outcome ambiguous; client idempotency/reconciliation helps. restore may cause queue and DB snapshots diverge.

### K–L. Implementation/validation
Explicit migrations; no synchronize; bounded pools; EXPLAIN; MVCC/locking integration tests; PITR restore drill.

### M. Reconsider
Measured write/read contention, data scale/retention, multi-region/data sovereignty, independent ownership.

### N. Resources
[PostgreSQL 19](https://www.postgresql.org/docs/19/)، [18](https://www.postgresql.org/docs/18/)، [DDIA 2e](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/).

### O. Committee
**س: لماذا لا نختار PostgreSQL 19 لأنه أحدث؟**  
ج: latest major لا تعني compatibility with hosting, ORM, BullMQ backend, extensions and operations. 18.x مقترح conservative candidate؛ 19 must pass compatibility spike. القرار لا يعتمد على freshness alone.

## 4. D-03 — ORM / Data Access Strategy

### A. المشكلة
نحتاج productivity without losing transaction/locking/control over queries.

### B. الخلفية
SQL, relational mapping, Unit of Work, connection pools, transactions, query plans.

### C. الآلية
ORM maps rows to objects and exposes Repository/EntityManager/DataSource. Raw SQL/query builder may still be required for SKIP LOCKED and conditional state changes.

### D. البدائل
TypeORM, Prisma, node-postgres direct SQL, query builder.

### E–F
TypeORM candidate fits Nest/TS conventions; direct pg gives explicit SQL but more mapping. Prisma offers generated types but its locking/transaction fit needs evaluation. No winner before spike.

### G–I
Potential gain productivity and migration ergonomics; cost hidden SQL and abstraction constraints. Use adapter boundaries and SQL for correctness-critical hot paths.

### J
Using global EntityManager inside transaction can escape atomicity. Pool saturation can block API/Worker.

### K–L
Spike transaction, rollback, lock, migration and query logging. Inspect generated SQL. Ensure transactional manager is passed through all writes.

### M
Reconsider if ORM blocks safe locking/migrations or creates unacceptable runtime overhead.

### N
[TypeORM Transactions](https://typeorm.io/docs/transactions/), [PostgreSQL locks](https://www.postgresql.org/docs/current/explicit-locking.html).

### O
**س: هل ORM يجعل قاعدة البيانات آمنة؟**  
ج: لا؛ constraints, transactions, locking and scoped queries establish correctness. ORM is a mapping/tool layer.

## 5. D-04 — Queue Backend: BullMQ PostgreSQL vs Redis

### A. المشكلة
نحتاج background job execution, retries, delayed scheduling, concurrency and recovery.

### B. الخلفية
Queue/Worker/ACK, lock/lease, retry, scheduling, pooling, Postgres vs Redis.

### C. الآلية
BullMQ يقدم Queue/Worker API. PostgreSQL backend stores jobs in tables and uses SQL state transitions and LISTEN/NOTIFY; Redis backend uses Redis data structures/scripts. Both need idempotent processing.

### D. البدائل
BullMQ+PG، BullMQ+Redis، custom PostgreSQL queue، RabbitMQ، Kafka.

### E–F
PG backend avoids separate Redis but shares DB CPU/IO/connections. Redis isolates queue load and is mature/default BullMQ backend but adds service/persistence/operations. RabbitMQ gives broker semantics. Kafka is event streaming platform and too broad for MVP. Custom queue creates maintenance burden.

### G–I
Conditional candidate: select PG if spike/benchmarks show acceptable throughput/recovery. Otherwise Redis. Queue stays notification/scheduler—not durable product truth.

### J
Queue outage: Outbox remains pending. Queue loses a task after enqueue: reconciliation finds due Delivery and republishes. Worker crash: duplicate job possible.

### K–L
Prove Nest adapter backendFactory; retries/delayed/stalled jobs; PostgreSQL connection budgets; independent migrations; Postgres restart; reconciliation.

### M
Move to Redis when measured DB contention/latency or feature needs justify service; RabbitMQ if broker routing/ack semantics needed; Kafka if streaming/partitioned multi-consumer scale arrives.

### N
[BullMQ PG](https://docs.bullmq.io/guide/postgresql), [BullMQ architecture](https://docs.bullmq.io/guide/architecture), [Rabbit confirms](https://www.rabbitmq.com/docs/confirms), [Kafka](https://kafka.apache.org/documentation/).

### O
**س: إذا BullMQ PG يخزن jobs في PostgreSQL فلماذا نحتاج Outbox؟**  
ج: Queue.add يستخدم connection/autocommit منفصلاً ولا يشارك transaction business. Application Outbox هو atomic intent؛ BullMQ transport/wakeup.

## 6. D-05 — Transactional Outbox and Polling Relay

### A. المشكلة
DB write + Queue publish dual write لا يمكن افتراض atomicity لهما.

### B. الخلفية
ACID, commit, SKIP LOCKED, leases, WAL, queue ACK, idempotent consumer.

### C. الآلية
Event+Outbox same tx؛ Relay claims rows in short transaction؛ publish خارج lock؛ ack by lease token؛ duplicate publish safe through consumer idempotency.

### D. البدائل
Post-commit publish only; queue-first; trigger; CDC/Debezium.

### E–F
Polling simplest initial option. CDC useful with high volume/multiple consumers but adds replication slots/WAL/connector operations. Post-commit-only leaves crash gap. Queue-first ties durable acceptance to queue.

### G–I
Gain durable intent and recoverability; sacrifice polling cost and possible duplicates.

### J
Crash after claim → lease expires. Crash after publish before ack → duplicate. Poison → quarantine/alert. Queue outage → backlog.

### K–L
No network I/O under DB row lock; lease fencing token; schema version; reconciliation; monitor oldest pending age.

### M
Revisit CDC on measured polling load or downstream consumer needs.

### N
[AWS Outbox](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html)، [Postgres locking](https://www.postgresql.org/docs/current/sql-select.html)، [Debezium](https://debezium.io/documentation/reference/stable/connectors/postgresql.html).

### O
**س: كيف تمنع فقد job إذا نشر Relay ثم queue lost message؟**  
ج: DB holds due Delivery/next action; periodic reconciliation republishes wake-up when DB state says work is due and no active dispatch exists.

## 7. D-06 — At-least-once, Idempotency and Reconciliation

### A. المشكلة
Network/Worker/Queue failures cause duplicates and ambiguous outcomes.

### B. الخلفية
delivery semantics, idempotency, uniqueness, lost ACK, retry.

### C. الآلية
Stable Event/Delivery/Outbox IDs, DB unique constraints, conditional transitions, request idempotency key by scope/window, consumer re-reads DB.

### D. البدائل
At-most-once loses work; exactly-once claims cannot extend across arbitrary HTTP recipient effect.

### E–F
At-least-once chosen as realistic recovery model; recipient duplicates acknowledged. Dedupe policy remains pending GAP-006.

### G–I
Gain recoverability; sacrifice duplicate-free external effects.

### J
Receiver processed but response lost → retry duplicate. Duplicate queue jobs → unique/conditional DB writes prevent duplicated logical record.

### K–L
Test crash at every side-effect boundary, duplicate delivery, idempotency TTL/window and replay request.

### M
Refine when providers supply stable IDs or consumers require stronger dedup semantics.

### N
[DDIA 2e](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/)، [BullMQ at-least-once](https://docs.bullmq.io/).

### O
**س: هل DB unique constraint تمنع Destination من تنفيذ العملية مرتين؟**  
ج: لا؛ تحمي logical state internally. External side effect after lost response remains ambiguous; receiver needs idempotency.

## 8. D-07 — Tenant Isolation and RBAC

### A. المشكلة
منع user/org من الوصول إلى موارد tenant آخر أو تنفيذ صلاحية غير مخولة.

### B. الخلفية
AuthN/AuthZ, RBAC/ABAC, BOLA, composite FKs, RLS, trusted context.

### C. الآلية
Principal → Membership → trusted Organization context → policy → tenant-scoped repo → composite FK.

### D. البدائل
Trust IDs from client; UUID-only; application-only checks; DB RLS alone.

### E–F
Defense-in-depth؛ UUID not auth. RLS is optional defense after pool context design. Full role matrix is pending GAP-003/GAP-018.

### G–I
Gain tenant isolation; sacrifice implementation simplicity and require complete tests across every entry point.

### J–L
Cross-tenant API/job/replay tests; role escalation; forged job ids; composite FKs.

### M
Revisit when project scoped roles or external identity provider requirements emerge.

### N
[OWASP Access Control](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)، [API Top 10](https://api-security.owasp.org/).

### O
**س: لماذا لا نستخدم UUIDs صعبة التخمين؟**  
ج: ID secrecy is not authorization. Attacker may obtain ID via logs, links or brute force; every access must be scoped and authorized.

## 9. D-08 — API Key Hashing vs HMAC Secret Encryption

### A. المشكلة
INV-07 says Hash only for API keys and webhook secrets, but HMAC needs secret material.

### B. الخلفية
Hash vs encryption, HMAC, AEAD, KMS/KEK/DEK, key rotation.

### C. الآلية
API Key: random secret shown once, store verifier hash/prefix. HMAC secret: encrypted with AEAD/DEK, DEK wrapped by KMS/KEK or KMS MAC operation; decrypt/use only in cryptographic adapter.

### D. البدائل
Hash-only (invalid for HMAC generation); plaintext DB (unsafe); KMS MAC operation (provider/algorithm/latency dependent).

### E–F
Proposal is technically sound but requires Security/Product approval to amend invariant.

### G–I
Gain usable confidential secret; introduces key lifecycle, KMS availability and rotation complexity.

### J–L
KMS outage fail-closed; rotate active version with overlap; audit use; tests for no plaintext at rest/in logs.

### M
Reassess managed MAC service if volume/latency and provider capabilities prove suitable.

### N
[RFC 2104](https://www.rfc-editor.org/rfc/rfc2104)، [NIST SP 800-57](https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final)، [OWASP Key/Password guidance](https://cheatsheetseries.owasp.org/).

### O
**س: لماذا لا نخزن SHA256(secret) ثم نستخدمه لحساب HMAC؟**  
ج: That would create a different key, not the original secret, and verification with that derived value changes protocol semantics unless explicitly designed at both ends. A one-way verifier cannot recover required secret.

## 10. D-09 — Delivery, Retry, DLQ and Replay

### A. المشكلة
كل Destination مستقل؛ network failures/transient errors need finite retries and auditable manual recovery.

### B. الخلفية
State machine, attempts, timeout ambiguity, exponential backoff, jitter, Retry-After, terminal state.

### C. الآلية
Pending → InProgress → Succeeded / RetryScheduled / FailedFinal / DLQ. Retry due stored in PostgreSQL. DLQ terminal. Replay creates a new Delivery linked to original.

### D–F. Alternatives and rationale
Do not mutate DLQ back to Pending; preserve history. Do not make Event a single status that couples destinations. Do not promise exact ordering.

### G–I. Trade-offs
Gain independent destination state/history; cost more rows/state/reconciliation/policy decisions. Numeric attempts/delays and batch size remain pending GAP-010/011/012.

### J–L. Failure and validation
Unknown outcome after HTTP timeout; scheduler only selects due non-terminal Deliveries; exhaust retry; verify terminal DLQ; replay lineage and partial batch behavior.

### M. Reconsider
If product requires per-destination policy, ordered mode, per-tenant QoS or bulk orchestration.

### N
[RFC 9110 Retry-After](https://www.rfc-editor.org/rfc/rfc9110.html)، [BullMQ retries](https://docs.bullmq.io/guide/retrying-failing-jobs).

### O
**س: لماذا replay لا يعيد Delivery نفسها؟**  
ج: It would rewrite history and obscure the difference between failed original and manual reattempt. A new Delivery preserves INV-04/05 audit lineage.

## 11. D-10 — Event Ordering

### A–F
Problem: Consumers may expect order but concurrent Relay/Workers and retry reorder processing. Source PRD does not promise ordering. Proposal: no global/per-source ordering in MVP. Alternatives include single-threaded per-key FIFO or Kafka partition key. They reduce concurrency and require a stable ordering key, head-of-line blocking policy and timeout semantics.

### G–I
Gain concurrency and simpler recovery; sacrifice guaranteed sequence. Consumers should use timestamps/sequence IDs where their business contract supports it.

### J–L
Slow first event plus fast second event can invert completion order. Test explicitly and document no guarantee.

### M
Revisit only after Product approves GAP-005.

### N
[Lamport clocks paper](https://research.cs.wisc.edu/areas/os/Qual/papers/lamport-clocks.pdf).

### O
**س: هل ORDER BY created_at في Outbox يضمن order؟**  
ج: No. SKIP LOCKED, multiple relay/worker processes, network latency and retries can change publish/complete order.

## 12. D-11 — Retention, Privacy and Deletion

Problem: payloads may contain personal/sensitive data; long retention increases risk/cost. Learn data classification, minimization, redaction, legal hold, deletion, backup expiry and append-only audit.

Alternatives: indefinite retention vs fixed bounded policy vs configurable policy. Proposal: bounded class-specific policy, but GAP-008/GAP-017 pending. Keep Attempt metadata separately from raw payload if product/privacy approve. Validate deletion across primary DB, logs, traces, backups and archives.

Committee question: Does append-only Attempt mean payload must stay forever? No; preserve minimized evidence while applying approved data deletion policy.

## 13. D-12 — SSRF and Redirect Policy

Problem: platform initiates network traffic to tenant-controlled URL. Proposed strict policy: HTTPS, reject internal/reserved IPs, resolve at connection time, pin validated IP, preserve TLS hostname checking, disable redirects and apply egress firewall. Alternatives include allowlist-only targets or broad HTTP support. Security/Product approval pending GAP-014.

Committee question: Why DNS validation on every request? DNS can change after config save (rebinding); create-time check is not enough.

Resources: [OWASP SSRF](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html).

## 14. D-13 — Destination Configuration Snapshot and Key Rotation

Problem: retry/replay after config edit may send historical event to a different URL or use unexpected secret version. Proposal: snapshot effective non-secret URL/headers and config version at Delivery creation; secret key version explicit. Replay policy decides current or selected snapshot; GAP-019/020 open.

Trade-off: reproducibility/history versus storage/version lifecycle. Test editing Destination between attempts and replay; old Delivery remains immutable.

## 15. D-14 — API Contracts and Versioning

Problem: external Providers and Dashboard need stable contract. Proposal: versioned HTTP management API, source-defined ingestion path, consistent error envelope, cursor pagination, OpenAPI generated/validated from actual endpoints. Management paths in architecture are examples only.

Alternatives: RPC/GraphQL/event API. REST/HTTP matches existing webhook product boundary and tooling. Validate contract by integration tests and breaking change detection.

Resource: [OpenAPI](https://spec.openapis.org/oas/latest.html), [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html).

## 16. D-15 — Hosting, Deployment, Backup and Recovery

Problem: deploy API/Relay/Worker with private DB, safe egress, secrets, backups and shutdown. Proposal: small single-region managed PostgreSQL + separate process entrypoints; no Kubernetes/multi-region by default.

Alternatives: PaaS vs VM vs Kubernetes; managed DB vs self-host. Compare control/cost/backup/egress/KMS. RPO/RTO/provider/region pending.

Validation: staging deploy, migration once, smoke, restore drill, network access review.

## 17. D-16 — Observability

Problem: asynchronous event path crosses processes; how to trace one Event? Proposal: correlation IDs, structured logs, metrics, OpenTelemetry traces. Metrics use bounded labels, not event_id/raw URL. Vendor/backend not selected. Privacy redaction mandatory.

Validation: send synthetic event and follow request_id → event_id → outbox_id → delivery_id → attempt_id; simulate failure and verify alert.

Resource: [OpenTelemetry signals](https://opentelemetry.io/docs/concepts/signals/).

## 18. Decision review checklist — A to O

لكل candidate decision، أجب عن الأسئلة التالية قبل إنشاء ADR:
A. Problem and context.  
B. Prerequisite knowledge.  
C. Mechanism/internal behavior.  
D. Realistic options.  
E. Criteria and comparison.  
F. Project-specific rationale.  
G. Positive consequences.  
H. Negative consequences.  
I. Trade-off accepted.  
J. Failure scenarios.  
K. Implementation constraints.  
L. Validation evidence.  
M. Revisit triggers/exit path.  
N. Authoritative resources.  
O. Committee questions and defensible answers.

إذا لم تستطع ملء L (evidence) أو Approval metadata، فلا تدّع أن القرار accepted.

## 19. Practice: Defend one decision

اختر D-04 Queue backend. اكتب comparison لا يقل عن خمسة معايير: transaction relation, durability/recovery, operational cost, DB contention, compatibility. لا تستخدم numeric score دون scoring method. اكتب متى تفضّل BullMQ PG ومتى Redis ومتى RabbitMQ.

## 20. Related project docs

- [ADR Index](../adr/README.md)
- [Technology Selection](../architecture/14-technology-and-tooling-selection.md)
- [Architecture Overview](../architecture/02-architecture-overview.md)
- [Outbox](../architecture/07-transactional-outbox-and-relay.md)
- [Delivery lifecycle](../architecture/08-delivery-lifecycle-and-recovery.md)
- [Security](../architecture/11-security-and-privacy-architecture.md)
- [Risks/Open Questions](../architecture/19-architecture-risks-and-open-questions.md)
