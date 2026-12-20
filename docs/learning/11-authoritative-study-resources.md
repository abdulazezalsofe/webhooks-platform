# 11 — فهرس مصادر الدراسة الموثوقة

**تاريخ التحقق:** 2026-12-20. هذا فهرس منتخب، وليس تجميع روابط عشوائية.  
**قاعدة التحقق:** تم فحص نتائج البحث الرسمية وفتح صفحات كثيرة مباشرة. إذا أُشير إلى أن صفحة تعذر فتحها عبر أداة التصفح، فهذا لا يعني أنها غير موجودة؛ بل لا أعرضها كتحقق كامل للمحتوى.

## 1. Official Documentation — المصادر الأساسية

| المجال | المصدر المباشر | ما الذي تدرسه منه؟ | نوع المصدر / الإتاحة / نتيجة التحقق |
|---|---|---|---|
| PostgreSQL | [PostgreSQL 19 manual](https://www.postgresql.org/docs/19/) و[18 manual](https://www.postgresql.org/docs/18/) | SQL, transactions, indexes, MVCC, WAL, vacuum, locking, backup | رسمي، مجاني، الصفحتان مفتوحتان |
| PostgreSQL MVCC | [MVCC Introduction](https://www.postgresql.org/docs/current/mvcc-intro.html) | snapshots/visibility | رسمي، مجاني، مفتوح |
| PostgreSQL WAL | [WAL Introduction](https://www.postgresql.org/docs/current/wal-intro.html) | WAL and recovery | رسمي، مجاني، مفتوح |
| PostgreSQL Vacuum | [Routine Vacuuming](https://www.postgresql.org/docs/current/routine-vacuuming.html) | dead tuples/autovacuum | رسمي، مجاني، مفتوح |
| PostgreSQL Locking | [Explicit Locking](https://www.postgresql.org/docs/current/explicit-locking.html) | row/table locks/deadlocks | رسمي، مجاني، مفتوح |
| PostgreSQL SKIP LOCKED | [SELECT](https://www.postgresql.org/docs/current/sql-select.html) | locking clause and SKIP LOCKED | رسمي، مجاني، مفتوح |
| Node.js | [Node Learn](https://nodejs.org/learn/) | runtime, async I/O, modules and production | رسمي، مجاني |
| Node Event Loop | [Event Loop, timers and nextTick](https://nodejs.org/learn/asynchronous-work/event-loop-timers-and-nexttick) | call stack, phases, callbacks | رسمي، مجاني، مفتوح |
| Node CPU safety | [Don't block the Event Loop](https://nodejs.org/learn/asynchronous-work/dont-block-the-event-loop) | worker pool and CPU blocking | رسمي، مجاني |
| Node release cycle | [Node.js Release Working Group](https://github.com/nodejs/Release) | Current/LTS schedule | مشروع رسمي، مجاني، مفتوح |
| TypeScript | [Handbook](https://www.typescriptlang.org/docs/handbook/) | types, narrowing, generics, modules | رسمي، مجاني، مفتوح |
| TypeScript advanced | [Creating Types from Types](https://www.typescriptlang.org/docs/handbook/2/types-from-types.html) | mapped/conditional/utility type concepts | رسمي، مجاني، مفتوح |
| NestJS | [Techniques](https://docs.nestjs.com/techniques) | Modules, DI, middleware, guards, pipes, interceptors | رسمي، مجاني، مفتوح |
| NestJS Queues | [Queues](https://docs.nestjs.com/techniques/queues) | BullMQ integration and worker model | رسمي، مجاني، مفتوح |
| NestJS compatibility | [Version compatibility](https://docs.nestjs.com/faq/versions) | Node/RxJS support matrix and companion packages | رسمي، مجاني، مفتوح |
| NestJS Outbox | [Transactional Outbox](https://docs.nestjs.com/reliability/outbox) | atomic application message persistence; Queue.add transaction boundary | رسمي، مجاني؛ صفحة ظهرت في البحث الرسمي لكن لم تُفتح مباشرة في المتصفح وقت التحقق |
| TypeORM | [Transactions](https://typeorm.io/docs/transactions/) | use transaction-bound EntityManager | رسمي، مجاني، مفتوح |
| TypeORM | [Migrations](https://typeorm.io/docs/migrations/) | schema lifecycle | رسمي، مجاني |
| BullMQ | [Introduction](https://docs.bullmq.io/guide/introduction) | Queue/Worker/jobs and delivery model | رسمي، مجاني |
| BullMQ | [Architecture](https://docs.bullmq.io/guide/architecture) | datastore abstraction and state transitions | رسمي، مجاني |
| BullMQ PostgreSQL | [PostgreSQL backend](https://docs.bullmq.io/guide/postgresql) | SQL functions, LISTEN/NOTIFY, pools, limitations | رسمي، مجاني، مفتوح |
| BullMQ Workers | [Workers](https://docs.bullmq.io/guide/workers) | concurrency, process behavior, stalled jobs | رسمي، مجاني، مفتوح |
| BullMQ Retry | [Retrying failing jobs](https://docs.bullmq.io/guide/retrying-failing-jobs) | attempt/backoff policy | رسمي، مجاني، مفتوح |
| BullMQ Rate Limit | [Rate limiting](https://docs.bullmq.io/guide/rate-limiting) | throttling | رسمي، مجاني، مفتوح |
| BullMQ Dedup | [Deduplication](https://docs.bullmq.io/guide/jobs/deduplication) | job-level dedup semantics | رسمي، مجاني، مفتوح |
| Debezium | [PostgreSQL Connector](https://debezium.io/documentation/reference/stable/connectors/postgresql.html) | snapshots, logical decoding, replication slot, WAL | رسمي، مجاني، مفتوح |
| RabbitMQ | [Consumer Acknowledgements and Publisher Confirms](https://www.rabbitmq.com/docs/confirms) | delivery/ack boundaries | رسمي، مجاني، مفتوح |
| Kafka | [Documentation](https://kafka.apache.org/documentation/) | producer/consumer, partitions, semantics, operations | رسمي، مجاني، صفحة documentation accessible |
| Docker | [Docker Compose](https://docs.docker.com/compose/) | services, networks, volumes, env | رسمي، مجاني، مفتوح |
| GitHub Actions | [Workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax) | jobs, permissions, environments | رسمي، مجاني، مفتوح |
| Mermaid | [Quickstart](https://mermaid.js.org/intro/) | syntax and diagram types | رسمي، مجاني، version 13 docs opened |
| OpenTelemetry | [Signals](https://opentelemetry.io/docs/concepts/signals/) | traces/metrics/logs/baggage | رسمي، مجاني، مفتوح |
| OpenTelemetry | [Traces](https://opentelemetry.io/docs/concepts/signals/traces/) | spans/parent context | رسمي، مجاني، مفتوح |
| OpenTelemetry | [Metrics](https://opentelemetry.io/docs/concepts/signals/metrics/) | instruments and measurement | رسمي، مجاني |
| OpenTelemetry | [Logs](https://opentelemetry.io/docs/concepts/signals/logs/) | structured logs and correlation | رسمي، مجاني |
| OpenTelemetry | [Context propagation](https://opentelemetry.io/docs/concepts/context-propagation/) | propagation across process/network | رسمي، مجاني |
| k6 | [Thresholds](https://grafana.com/docs/k6/latest/using-k6/thresholds/) | pass/fail performance criteria | وثائق Grafana الرسمية، مجانية |
| OWASP | [API Security Top 10](https://api-security.owasp.org/) | BOLA/auth/resource consumption/SSRF risks | مشروع أمني معروف، مجاني؛ الصفحة أعادت التوجيه إلى api-security.owasp.org |
| OWASP | [SSRF Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html) | DNS/IP/redirect/egress defense | رسمي، مجاني، مفتوح |
| OWASP | [Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) | Argon2id and password verification | رسمي، مجاني، مفتوح |
| OWASP | [Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) | least privilege/object-level access | رسمي، مجاني |
| OWASP | [Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) | redaction and safe audit logging | رسمي، مجاني |
| NIST | [SP 800-57 Part 1 Rev. 5](https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final) | key lifecycle/key management | رسمي، مجاني |
| IETF | [RFC 2104 — HMAC](https://www.rfc-editor.org/rfc/rfc2104) | HMAC construction and security context | معيار رسمي، مجاني، صفحة مفتوحة مع redirect canonical |
| IETF | [RFC 9110 — HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html) | method semantics/status/Retry-After | معيار رسمي، مجاني، مفتوح |
| IETF | [RFC 8446 — TLS 1.3](https://www.rfc-editor.org/rfc/rfc8446) | handshake and channel security | معيار رسمي، مجاني، مفتوح |
| IETF | [RFC 9293 — TCP](https://www.rfc-editor.org/rfc/rfc9293) | TCP behavior | معيار رسمي، مجاني، مفتوح |
| IETF | [RFC 1034 — DNS](https://www.rfc-editor.org/rfc/rfc1034) | DNS concepts | RFC رسمي، مجاني، مفتوح |
| OpenAPI | [Specification](https://spec.openapis.org/oas/latest.html) | API description format | معيار مفتوح، مجاني |

### إصدار PostgreSQL — نقطة تحقق مهمة

في 2026-12-20 توضح الصفحة الرسمية أن PostgreSQL 19 أُطلق في 19 نوفمبر 2026 وأن الإصدارات 19/18/17/16/15 مدعومة. Architecture proposal يشير إلى 18.x كمرشح محافظ، لا على أنه أحدث major. لا تثبّت major version دون التحقق من provider, ORM, BullMQ backend, extensions, backups and CI. اقرأ 18 و19 manuals وجرّب compatibility.

### NestJS / Node / TypeORM

صفحة NestJS الحالية تعرض Nest 12.x وتذكر Node 20.19+ أو 22.12+ في compatibility table؛ بعض generator/companion packages قد تفرض متطلبات أحدث. TypeORM docs الحالية تعلن 1.0؛ خطط المشروع القديمة قد تشير إلى 0.3. لا تستنتج أن الإصدارات متوافقة من رقم major فقط. T-049 spike مطلوب، ولا lockfile موجود.

## 2. Architecture Documentation and Patterns

| المرجع | ما تتعلمه | الوصول |
|---|---|---|
| [C4 Model](https://c4model.com/) | Context/Container/Component/Code; Dynamic/Deployment diagrams | مجاني؛ المصدر الرسمي للمبتكر Simon Brown |
| [arc42 overview](https://arc42.org/overview/) | 12 sections and when to use them | مجاني ومفتوح للاستخدام التجاري |
| [arc42 docs](https://arc42.org/documentation/) | Purpose/content/tips/examples لكل section | مجاني |
| [Michael Nygard ADR article](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions) | صيغة ADR الأصلية: Context/Decision/Consequences | مقالة مجانية؛ تحقق الرابط مطلوب قبل إعادة التوصية |
| [AWS Transactional Outbox](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html) | dual write and implementation variants | وثيقة vendor رسمية؛ free; نتيجة البحث الرسمية مؤكدة |
| [C4 introduction](https://c4model.com/introduction) | abstraction levels and diagram purpose | رسمي؛ search result verified، direct browser open تعذر في هذه الجلسة |

## 3. Books — الكتب الأساسية

### 3.1 Fundamentals of Software Architecture, 2nd Edition
- **Authors:** Mark Richards, Neal Ford.
- **Publisher:** O'Reilly Media.
- **Published:** March 2025; 546 pages; ISBN 9781098175504.
- **Official page:** [O'Reilly](https://www.oreilly.com/library/view/fundamentals-of-software/9781098175504/).
- **Study focus:** architectural thinking/trade-offs, architectural characteristics, styles, components, diagramming, governance, data and architecture evolution. استخدمه كأساس تفكير، وليس كتاب API specific.
- **Project relevance:** D-01, architecture drivers, Module boundaries, C4, fitness functions.
- **Access:** paid book / O'Reilly subscription; no piracy. Official publisher page was opened.
  
### 3.2 Software Architecture: The Hard Parts
- **Authors:** Neal Ford, Mark Richards, Pramod Sadalage, Zhamak Dehghani.
- **Publisher:** O'Reilly Media.
- **Published:** October 2021; 462 pages; ISBN 9781492086888.
- **Official page:** [O'Reilly](https://www.oreilly.com/library/view/software-architecture-the/9781492086888/).
- **Study focus:** trade-off analysis, service granularity, distributed data, workflow/transactions and architecture fitness functions. Publisher listing explicitly includes decisions/fitness functions in its description.
- **Project relevance:** modular monolith vs microservices, outbox/queue, database boundaries.
- **Access:** paid/subscription; official publisher page verified.

### 3.3 Designing Data-Intensive Applications, 2nd Edition
- **Authors:** Martin Kleppmann, Chris Riccomini.
- **Publisher:** O'Reilly Media.
- **Published:** February 2026; 672 pages; ISBN 9781098119058.
- **Official page:** [O'Reilly](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/).
- **Study focus:** data systems trade-offs, transactions, distributed systems, consistency, reliability, scalability, data storage and system-of-record boundaries. Use chapter titles from the edition's actual ToC; don't carry first-edition chapter numbering to second edition.
- **Project relevance:** PostgreSQL transactions/MVCC, Outbox, delivery guarantees, queue state vs system of record.
- **Access:** paid/subscription; official publisher page verified.

### 3.4 Domain-Driven Design: Tackling Complexity in the Heart of Software
- **Author:** Eric Evans.
- **Publisher:** Addison-Wesley Professional.
- **Edition/year:** 1st edition, published 2003 (copyright 2004); ISBN 9780321125217.
- **Official page:** [Pearson](https://www.pearson.com/en-gb/subject-catalog/p/domain-driven-design-tackling-complexity-in-the-heart-of-software/P200000009375).
- **Study focus:** ubiquitous language, bounded contexts, strategic design and domain modeling. Study the concepts in sequence; verify the book ToC for exact chapter choices.
- **Project relevance:** Source/Event/Delivery terminology and bounded contexts.
- **Access:** paid print/eBook; publisher page verified.

### 3.5 Implementing Domain-Driven Design
- **Author:** Vaughn Vernon.
- **Publisher:** Addison-Wesley Professional.
- **Edition/year:** 1st edition, 2013; ISBN 9780321834577; Pearson listing gives 656 pages.
- **Official page:** [Pearson](https://www.pearson.com/en-us/subject-catalog/p/implementing-domain-driven-design/P200000009616/9780321834577).
- **Priority chapters confirmed by publisher ToC:** Ch. 1 Getting Started; Ch. 2 Domains/Subdomains/Bounded Contexts; Ch. 3 Context Maps; Ch. 4 Architecture; Ch. 5 Entities; Ch. 6 Value Objects; Ch. 7 Services; Ch. 8 Domain Events; Ch. 9 Modules; Ch. 10 Aggregates; Ch. 11 Factories; Ch. 12 Repositories; Ch. 13 Integrating Contexts; Ch. 14 Application.
- **Project relevance:** modules/aggregates/Repository boundaries.
- **Access:** paid; official publisher page verified.

### 3.6 Enterprise Integration Patterns
- **Authors:** Gregor Hohpe, Bobby Woolf.
- **Publisher:** Addison-Wesley Professional.
- **Edition/year:** 1st edition, 2003; 736 pages; ISBN 9780321200686.
- **Official page:** [O'Reilly](https://www.oreilly.com/library/view/enterprise-integration-patterns/0321200683/), [Pearson](https://www.pearson.com/en-us/subject-catalog/p/enterprise-integration-patterns-designing-building-and-deploying-messaging-solutions/P200000009198/9780321200686).
- **Study chapters confirmed in O'Reilly ToC:** Integration Styles, Messaging Systems, Messaging Channels, Message Construction, Message Routing, Message Transformation, Messaging Endpoints, System Management.
- **Project relevance:** Outbox/Relay, routing, message endpoints, retry/management.
- **Access:** paid; official O'Reilly/Pearson pages verified.

### 3.7 Release It! Second Edition
- **Author:** Michael T. Nygard.
- **Publisher:** Pragmatic Bookshelf.
- **Published:** January 2018; 376 pages; ISBN 9781680502398.
- **Official page:** [Pragmatic Bookshelf](https://www.pragmatic.co/titles/mnee2/).
- **Study focus:** stability patterns, failure modes, circuit breakers, timeouts, production operations and resilient design.
- **Project relevance:** Destination failures, retry storms, timeouts, bulkheads.
- **Access:** paid; official publisher page verified.

## 4. Free online books and course material

### Google Site Reliability Engineering Book
- [Online book/Table of Contents](https://sre.google/sre-book/table-of-contents/).
- **Institution:** Google SRE.
- **Access:** free to read online; print/other editions may be paid.
- **Priority sections verified:** Service Level Objectives, Monitoring Distributed Systems, Release Engineering, Incident Response, Postmortem Culture, Managing Critical State.
- **Project relevance:** SLI/SLO/alerting/recovery/runbooks.

### MIT 6.5840 Distributed Systems — Spring 2026
- [Course site](https://pdos.csail.mit.edu/6.5840/).
- **Institution:** MIT, graduate-level subject.
- **Content:** lectures, readings, programming labs, optional project and exams; fault tolerance, replication, consistency.
- **Prerequisites:** substantial systems/programming background; official course page lists prerequisite subjects.
- **Access:** public course materials; registration/credit are not implied by public access.
- **Project relevance:** partial failure, replication/consistency mental models. Study lectures selectively; do not need all labs before MVP.
- **Verification:** course page opened; term shown Spring 2026.

### CMU 15-445/645 Intro to Database Systems — Fall 2026
- [Course site](https://15445.courses.cs.cmu.edu/fall2026/) and [CMU Database Group Courses](https://db.cs.cmu.edu/courses/).
- **Institution:** Carnegie Mellon University.
- **Content:** database internals, storage models, indexes, ACID, concurrency control, recovery, query processing/optimization and parallel/distributed architectures.
- **Access:** public course materials according to course page; enrollment/credit may be restricted.
- **Project relevance:** deepen MVCC, indexes, transaction processing, recovery; particularly useful for PostgreSQL reasoning.
- **Verification:** official search result surfaced the 2026 course and CMU course catalog; direct page open was not available through the web reader at verification time.

## 5. Academic / foundational research

### Leslie Lamport — Time, Clocks, and the Ordering of Events in a Distributed System
- [Free PDF](https://research.cs.wisc.edu/areas/os/Qual/papers/lamport-clocks.pdf)
- **Contribution:** defines happened-before partial ordering and logical clocks for distributed events.
- **Why relevant:** wall-clock timestamps are not proof of causality; a no-ordering delivery design must distinguish event time from causal order.
- **Access:** free academic paper; title/abstract surfaced in search.
- **Study level:** intermediate; understand happens-before and Lamport clock algorithm, not necessary to implement in MVP.

## 6. Courses and online training

1. **MIT 6.5840** — distributed systems; public materials; advanced prerequisites; no self-study certificate claim.
2. **CMU 15-445/645** — database systems; public materials; systems programming intensive; no self-study course-credit claim.
3. **Google SRE Book** — free online reading rather than a formal course; follow SLO/monitoring/incident response sections.
4. **Official vendor docs** — NestJS, PostgreSQL, BullMQ, Docker, OpenTelemetry are the best version-specific practice references; most are free.

I have not labelled paid vendor training or a MOOC as free without a verified price/access page. Course pricing can change; check enrollment page before purchasing.

## 7. Resource selection by study objective

| Objective | Primary resource | Supporting resource |
|---|---|---|
| Architecture thinking | Fundamentals of Software Architecture 2e | Software Architecture: The Hard Parts |
| DDD | Implementing DDD | Domain-Driven Design |
| Distributed data | DDIA 2e | MIT 6.5840 |
| Messaging/outbox | AWS Outbox + BullMQ docs | Enterprise Integration Patterns |
| Database internals | CMU 15-445/645 | PostgreSQL manual |
| Resilience | Release It! 2e | Google SRE Book |
| C4/documentation | C4 + arc42 | Mermaid docs |
| Security | OWASP + RFC/NIST | project STRIDE model |
| Backend runtime | Node/Nest/TypeScript official docs | actual compatibility spike |

## 8. Link and source verification log

Verification date: **2026-12-20**. Page availability may change later.

- Directly opened successfully: PostgreSQL 18/19 manuals and selected MVCC/WAL/Vacuum/Lock docs; Node Event Loop; TypeScript Handbook; Nest queues/version compatibility; TypeORM transactions; BullMQ PostgreSQL/workers/retries/rate limit/dedup; Debezium connector; RabbitMQ confirms; Docker Compose; GitHub Actions; Mermaid; OpenTelemetry signals; OWASP SSRF/password pages; RFC 2104/9110/8446/9293/1034; O'Reilly book pages; Pearson book pages; Google SRE TOC; MIT course.
- Confirmed by official search/catalog but direct reader open limited: NestJS Outbox page; CMU 15-445/645 Fall 2026; AWS Outbox; C4 introduction.
- Where a page did not open, it is labelled and not presented as a full-content inspection.
- Books and courses are linked only to official publisher/institution pages; no pirated links are included.
