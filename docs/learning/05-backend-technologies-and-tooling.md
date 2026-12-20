# 05 — تقنيات Backend وأدوات التطوير

**الأهمية:** High إلى Critical. **المستوى:** Beginner → Advanced. **الجهد:** 18–26 ساعة.

## 1. أول قاعدة: لا يوجد Stack مثبت بعد

وثيقة [Technology Selection](../architecture/14-technology-and-tooling-selection.md) تسجل TypeScript/Node/Nest/PostgreSQL/BullMQ candidates. لكن لا يوجد package.json أو lockfile في المستودع، ولا يوجد ADR Accepted. نتعلم آليات هذه التقنيات كخيارات للمشروع، ولا نصفها بأنها installed.

## 2. JavaScript and TypeScript

### JavaScript runtime model

- **Call Stack:** تنفيذ الدوال synchronous.
- **Event Loop:** تنسيق callbacks والمهام.
- **Microtask queues:** مثل Promise reactions.
- **libuv Worker Pool:** بعض الأعمال مثل filesystem/crypto/DNS APIs تستخدم workers؛ ليست كل async operation تنفذ في thread pool.
- **Kernel async I/O:** الشبكة غالباً تعتمد على OS mechanisms.
- **CPU-bound JS:** كود synchronous ثقيل يحجب Event Loop ويؤخر كل requests على نفس isolate.

**في Webhooks Platform:** parsing JSON كبير وHMAC computations وTLS وDNS وoutbound I/O لها تكاليف مختلفة. لا تخلط concurrency مع parallelism. زيادة async لا تجعل CPU work أسرع.

تعلم Promise, async/await, rejection propagation, cancellation, streams, buffers/raw bytes, ESM/CJS, timers and graceful shutdown.

مصادر: [Node.js Event Loop](https://nodejs.org/learn/asynchronous-work/event-loop-timers-and-nexttick) و[Don't block Event Loop](https://nodejs.org/learn/asynchronous-work/dont-block-the-event-loop).

### TypeScript

TypeScript static type checker فوق JavaScript، وtypes تُحذف عادة وقت runtime. لا تعتبر type validation بديلاً عن runtime validation:
- استخدم unknown قبل trust.
- استخدم narrowing/discriminated unions لنتائج Failure.
- Generics لواجهات Repository وQueue.
- strict mode لتقليل null/implicit any.
- type-only imports/module settings حسب ESM/CJS.
- DTO validation عند boundary؛ لا تعتمد على TypeScript لإثبات incoming JSON.
- Type assertion لا تتحقق من البيانات.

تعلم Handbook: Basics, Everyday Types, Narrowing, Functions, Object Types, Generics, Type Manipulation, Modules. [TypeScript docs](https://www.typescriptlang.org/docs/handbook/).

## 3. Node.js runtime and deployment

افهم:
- process lifecycle/signals;
- memory heap and garbage collection;
- buffers/streams/raw-body;
- connection pools;
- uncaught exceptions/unhandled rejections;
- Worker Threads vs child processes;
- environment/ESM;
- graceful shutdown on SIGTERM.

Node.js 26 LTS مرشح في architecture research، لكن يجب التحقق من جدول release ومتطلبات Nest CLI/companion packages. اختر runtime مدعوماً من framework dependencies، لا لمجرد أنه الأحدث.

## 4. NestJS Framework

NestJS يضيف conventions حول modules/providers/DI/controllers/lifecycle. هذه الأدوات لا تقرر domain boundaries نيابة عنك.

### Request lifecycle مبسط

~~~text
Incoming request
  → middleware
  → guards
  → interceptors (before)
  → pipes
  → controller
  → application service / use case
  → domain + ports
  → infrastructure adapter
  → interceptors (after)
  → response / exception filters
~~~

تحقق من التفاصيل version-specific في Nest docs ولا تفترض أن كل مرحلة تنفذ بالطريقة ذاتها لكل adapter.

### أهم المفاهيم

| Construct | وظيفته | التطبيق |
|---|---|---|
| Module | تجميع providers/controllers واعتماديات | IdentityModule, DeliveryModule |
| Controller | HTTP boundary | IngestionController |
| Provider | dependency injectable | use cases, adapters |
| DI | بناء dependency graph | QueuePort/RepositoryPort |
| Guard | authn/authz decision | role/tenant policy |
| Pipe | validation/transformation | DTO validation |
| Interceptor | wrapping request/response | correlation/metrics |
| Middleware | low-level request preprocessing | request context/body limits |
| Exception Filter | تحويل exceptions إلى HTTP contract | safe error envelope |
| Lifecycle hooks | startup/shutdown integration | pool close/worker lifecycle |
| Application Context | تشغيل Nest providers دون HTTP server | Relay/Worker process |
| Testing utilities | إنشاء isolated test modules | module integration tests |

**مهم:** Guard يمكن أن يرفض user request لكنه لا يغني عن repository tenant scope. Worker لا يملك browser session؛ يجب أن يقرأ tenant/resource ownership من DB.

المصادر: [Nest techniques](https://docs.nestjs.com/techniques)، [queues](https://docs.nestjs.com/techniques/queues)، [version compatibility](https://docs.nestjs.com/faq/versions)، [Transactional Outbox](https://docs.nestjs.com/reliability/outbox).

### NestJS Outbox subtlety

الدليل الرسمي يذكر أن Queue.add يستخدم connection pool مستقلاً/autocommit ولا يدخل business transaction. لذلك BullMQ PostgreSQL لا يحل Application Outbox. ادرس ذلك قبل تصميم providers/transaction.

## 5. Data Access: ORM / Query Builder / SQL

| الخيار | ماذا يقدم؟ | المخاطر |
|---|---|---|
| TypeORM | Entities, DataSource, Repository, migrations, query builder | mapping/relations قد تخفي SQL؛ version compatibility |
| Prisma | generated client/schema and typed queries | يجب اختبار locking/transactions fit |
| node-postgres (pg) | تحكم مباشر في SQL/transactions | mapping/repository code أكثر يدوية |
| Query Builder | SQL composition with typing | المطور مسؤول عن transaction semantics |

لا تختَر ORM قبل spike. Query SKIP LOCKED والـconditional Delivery updates قد تحتاج SQL واضحاً حتى مع ORM. كل العمليات ضمن transaction تستخدم نفس transactional EntityManager/connection. راجع [TypeORM Transactions](https://typeorm.io/docs/transactions/).

## 6. Background Processes

API server ليس المكان الوحيد لتشغيل Nest:
- API process يقدم HTTP.
- Relay application context يسحب outbox ثم ينشر.
- Worker process يسجل queue consumer ويعالج job.

كلها نسخة كود مشتركة لكن process isolation مختلفة. Worker lifecycle يجب أن يغلق استقبال jobs ثم ينهي/يسجل العملية الجارية أو يترك lease تنتهي. لا تغلق DB pool قبل إكمال work.

## 7. Developer Toolchain

| Tool | الوظيفة | متى تحتاجه؟ | تحقق/بديل |
|---|---|---|---|
| npm/pnpm | package manager | reproducible install | اختر واحداً وcommit lockfile |
| TypeScript compiler | type check/transpile | CI fail on type errors | tsc |
| ESLint / oxlint | static lint | كشف أخطاء/قواعد | تجنب تكرار linters |
| Prettier | formatting | diff consistent | formatter واحد canonical |
| Vitest/Jest | unit/component tests | domain policy/use cases | real DB integration separate |
| Supertest | HTTP integration test | API contract | REST client/manual |
| Docker | image/container runtime | تشغيل API/Relay/Worker بصورة موحدة | PaaS builder عند التكافؤ |
| Docker Compose | local multi-service setup | PostgreSQL/queue topology | Compose أبسط |
| Git | version control | history/branch/review | أساسي |
| GitHub PRs | review/traceability | approvals and change control | ليست merge تلقائي |
| GitHub Actions | CI automation | lint/test/build/scans | بدائل CI عند الحاجة |
| OpenAPI/Swagger | API contract | discovery/client generation | validate hand-authored spec |
| Dependency scanning | vulnerable packages | CI updates | manual review غير كاف |
| Secret scanning | keys in history | prevent leaks | إذا انكشف secret rotate immediately |
| Mermaid | diagrams as code | docs review | PlantUML/draw.io alternatives |

### Git workflow

- Branch من latest dev.
- PR صغير بتغيير واحد coherent.
- راجع diff وCI status والrequirement.
- لا ترفع .env.
- اجعل migrations وAPI contract changes قابلة للمراجعة.
- اربط commit/PR مع ADR/GAP عند الحاجة.

### GitHub Actions

Workflows عبارة عن YAML-defined event/job/step graphs. امنح GITHUB_TOKEN أقل permissions. استخدم protected environments لإنتاج secrets/approval. ثبت actions الخارجية بإصدارات/SHAs حسب سياسة الأمن. لا تستخدم pull_request_target بلا فهم مخاطر forks. [Official workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax).

## 8. Technology Compatibility Discipline

في 2026-12-20:
- صفحة NestJS compatibility تقول Nest 12.x يحتاج Node >=20.19 أو >=22.12 على خط 22، وأُصدر في Aug 2026؛ generator CLI قد يتطلب runtime أحدث. افحص peerDependencies لكل companion package.
- TypeORM docs الحالية تعرض 1.0 release؛ افتراضات TypeORM 0.3 من خطة قديمة ليست بالضرورة الاختيار الأنسب لمشروع جديد.
- PostgreSQL 19 أصبح الإصدار current في 2026-11-19؛ Architecture تذكر PostgreSQL 18.x كمرشح محافظ.
- BullMQ 6 PostgreSQL backend يحتاج spike للـadapter/migrations/pools.
- لا يوجد lockfile، لذا لا يمكن ادعاء exact compatibility.

مصادر:
- [Nest version compatibility](https://docs.nestjs.com/faq/versions)
- [TypeORM releases/docs](https://typeorm.io/docs/)
- [PostgreSQL supported versions](https://www.postgresql.org/support/versioning/)
- [Node release schedule](https://github.com/nodejs/Release)
- [BullMQ docs](https://docs.bullmq.io/)

## 9. Labs

1. أنشئ Node process يقيس Event Loop delay تحت CPU-bound JSON transformation.
2. نفذ typed DeliveryState union وعالج كل transitions exhaustively.
3. شغّل Nest API context وWorker context من نفس module set.
4. أضف Guard ثم tenant scoped repository.
5. قارن TypeORM transaction callback مع direct pg transaction.
6. أنشئ CI: lint, type-check, unit, PostgreSQL integration, migration.
7. أوقف Worker بـSIGTERM واختبر in-flight handling.

### معيار الإتقان

تشرح أن Nest modules لا تساوي bounded contexts تلقائياً، وأن TS types لا validate request bodies، وأن async I/O ليس CPU parallelism، وأن Queue adapter لا يسرّب BullMQ types إلى Domain.

## 10. موارد

- [Node.js Learn](https://nodejs.org/learn/)
- [Node Event Loop](https://nodejs.org/learn/asynchronous-work/event-loop-timers-and-nexttick)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/)
- [NestJS Documentation](https://docs.nestjs.com/techniques)
- [NestJS Queues](https://docs.nestjs.com/techniques/queues)
- [NestJS Version Compatibility](https://docs.nestjs.com/faq/versions)
- [TypeORM transactions](https://typeorm.io/docs/transactions/)
- [GitHub Actions workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax)
- [Docker Compose](https://docs.docker.com/compose/)
