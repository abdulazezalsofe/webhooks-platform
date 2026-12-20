# 04 — هندسة قواعد البيانات وPostgreSQL

**الأهمية:** Critical. **المستوى:** Beginner → Advanced. **الجهد:** 24–35 ساعة.

## 1. Relational Foundations

- **Relation/Table:** مجموعة rows لها schema.
- **Row/Tuple:** سجل.
- **Column/Attribute:** خاصية ذات type.
- **Primary Key:** هوية فريدة غير فارغة.
- **Foreign Key:** integrity relationship إلى صف آخر.
- **Unique Constraint:** منع التكرار وفق مجموعة columns.
- **Check Constraint:** فرض invariant عند DB boundary.
- **Normalization:** تنظيم يقلل duplication/update anomalies.
- **Denormalization:** تكرار مقصود لتحسين read path مقابل consistency cost.

في المنصة لا تعتمد على UUID وحده كحماية tenant. اربط (organization_id, project_id) و(organization_id, destination_id) بمفاتيح مركبة/FKs حتى لا يشير Delivery إلى Destination من Organization أخرى.

## 2. ACID and Transactions

- Atomicity: كل transaction تنجح كلها أو rollback.
- Consistency: constraints/invariants تبقى صحيحة.
- Isolation: transactions المتزامنة لا ترى حالات غير مسموحة وفق مستوى العزل.
- Durability: بعد commit مؤكد تبقى البيانات وفق إعدادات DB وstorage.

**المثال الأهم:** Event وOutbox message في transaction واحدة. إذا فشل insert Outbox لا يبقى Event مقبول بلا intent. إذا transaction commit نجح يمكن الرد 2xx. لا تضع Queue.add داخل transaction وتفترض أن اتصالاً مستقلاً أصبح ذرياً.

## 3. PostgreSQL Architecture

تعلم:
- PostgreSQL server يقبل client connections عبر backend processes.
- كل connection يملك backend process؛ لا تنشئ connection لكل job بلا pool.
- Shared Buffers تحفظ صفحات database المشتركة.
- WAL يسجل تغييرات قبل كتابة صفحات data files.
- Checkpoint يدفع dirty pages إلى storage ويحدد recovery progress.
- Background writer/checkpointer/autovacuum processes تساعد في الصيانة والاستعادة.
- pg driver ينشئ connections ويوفر Pool في Node.

افهم كيف يؤثر ذلك على latency, memory, pool saturation and recovery.

## 4. MVCC — Multi-Version Concurrency Control

PostgreSQL يستخدم MVCC لتوفير snapshots للقراءة والكتابة بدلاً من قفل كل صف لكل قراءة. قد يحتفظ الصف بإصدارات tuple مع transaction visibility metadata. UPDATE/DELETE ينتج dead tuples تبقى حتى vacuum يزيل المساحة القابلة لإعادة الاستخدام.

**مثال:** Session A تقرأ Delivery Pending. Session B تغيّر الحالة إلى InProgress وتعمل commit. ما الذي تراه A يعتمد على isolation level/snapshot. لذلك لا تعتمد على read-then-write لحماية state transition؛ استخدم conditional UPDATE أو lock/unique constraint.

**لا تخلط MVCC مع عدم وجود locks:** PostgreSQL ما زال يستخدم row/table locks وlocks على metadata/transactions.

## 5. WAL, Crash Recovery and Durability

WAL يسجل تغييرات قبل data page flush. بعد crash، PostgreSQL يعيد تشغيل WAL اللازم ليعيد قاعدة البيانات إلى حالة صحيحة. هذه mechanism تختلف عن logical Outbox. WAL ليس business event log وليس بديلاً عن Outbox.

Durability تعتمد أيضاً على synchronous_commit وfsync وstorage وreplication configuration. لا تخفض durability setting لتحسين benchmark قبل فهم خسارة آخر commits الممكنة وموافقة المتطلبات.

## 6. Vacuum and Autovacuum

UPDATE/DELETE ينتجان dead tuples. Vacuum يزيل tuples غير المرئية لأي transaction snapshot ويعيد استخدام المساحة، ويساعد في transaction ID wraparound safety. Autovacuum يراقب الجداول ويعمل وفق thresholds/cost settings.

في منصة webhooks:
- Outbox rows تتغير بكثافة.
- Delivery status transitions متكررة.
- Attempts append-only.
- Events قد تكون كبيرة.
كلها تؤثر على dead tuples, table/index bloat, vacuum cost. retention/deletion لا تنفذ دون فحص vacuum/partition strategy.

## 7. Indexes

| Index | آليته | الاستخدام المناسب |
|---|---|---|
| B-tree | ordered balanced search tree | primary/unique, range, sort, equality |
| Hash | equality lookup | لا تختاره افتراضياً؛ B-tree أكثر مرونة |
| GIN | inverted index على عناصر داخل value | JSONB containment/full-text/arrays عند حاجة queries |
| GiST | generalized search tree | spatial/range/specialized operators |
| BRIN | block-range summaries | جداول ضخمة مرتبة طبيعياً مثل append by time |
| Composite | أكثر من column بترتيب | (organization_id, received_at DESC, id) |
| Partial | index لجزء من rows | Outbox pending rows فقط |
| Covering/INCLUDE | يخزن columns إضافية | يقلل heap visits عندما يناسب planner |

ابدأ بـB-tree. لا تضف index لمجرد التوقع. Index يسرّع reads ويزيد writes/storage/maintenance. ترتيب أعمدة composite index مهم.

### Query Planner

Planner يختار scan/join plan اعتماداً على stats/cost. استخدم:

~~~sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, status
FROM deliveries
WHERE organization_id = $1
  AND status = 'RETRY_SCHEDULED'
  AND next_attempt_at <= now();
~~~

تحقق من rows estimate مقابل actual, loops, buffers, sort, index scan. EXPLAIN ANALYZE ينفذ query فعلياً؛ احذر side effects.

## 8. Isolation and Locking

| Isolation | الفكرة العملية |
|---|---|
| Read Uncommitted | PostgreSQL يعاملها فعلياً مثل Read Committed |
| Read Committed | كل statement يرى snapshot حديثاً؛ default |
| Repeatable Read | transaction ترى snapshot ثابتاً؛ بعض anomalies غير Serializable قد تبقى |
| Serializable | يرفض بعض interleavings عبر serialization failures؛ التطبيق قد يعيد transaction |

لا ترفع كل النظام إلى SERIALIZABLE بلا داع. ابدأ بـconstraints وconditional writes وshort locks ثم اختبر concurrency.

### SELECT FOR UPDATE SKIP LOCKED

مناسب لqueue workers التي تأخذ صفوفاً مستقلة:

~~~sql
BEGIN;
SELECT id
FROM outbox_messages
WHERE published_at IS NULL
  AND available_at <= now()
  AND (lease_expires_at IS NULL OR lease_expires_at < now())
ORDER BY created_at, id
FOR UPDATE SKIP LOCKED
LIMIT 50;
-- update selected rows with lease token
COMMIT;
~~~

هذا مثال تعليمي؛ physical schema الحالي مقترح فقط. SKIP LOCKED لا يعطي ترتيباً عاماً ولا يمنع duplicate publish عند crash بعد network send.

### Deadlocks

Session A تقفل row X ثم تريد Y؛ Session B تقفل Y ثم تريد X. PostgreSQL يكتشف deadlock ويقتل transaction واحدة. قلل ذلك بترتيب قفل ثابت، transactions قصيرة، indexes، ومعالجة/retry للerror المناسب.

## 9. Schema and Data Modeling

راجع logical entities في [Data Architecture](../architecture/09-data-architecture.md): User, Organization, Membership, Project, Source, Destination, Event, OutboxMessage, RoutingRule, Delivery, AttemptEvidence, ReplayRequest, AuditRecord.

قرارات مطلوبة قبل physical schema:
- Delivery unique key بعد GAP-007.
- Event dedup scope بعد GAP-006.
- organization composite FK strategy.
- Destination config version snapshots/key version.
- payload retention/encryption.
- Attempt append-only representation.
- Replay item batch state.

## 10. Connection Pooling

لا تجعل عدد DB connections مساوياً لعدد jobs. Pool يحدد concurrent DB operations. إجمالي connections:

~~~text
API replicas × API pool
+ Relay replicas × Relay pool
+ Worker replicas × Worker pool
+ BullMQ PG pools + dedicated LISTEN connections
+ migrations / monitoring / admin reserve
~~~

BullMQ PostgreSQL backend قد يضيف pool + LISTEN connection لكل backend instance. لذلك worker concurrency وPool sizing قرار معماري وليس مجرد config.

## 11. ORM vs SQL

ORM يساعد mapping/entities/relations/migrations لكنه لا يعفيك من فهم SQL/transactions/locks.
- TypeORM مرشح في architecture notes وليس ADR Accepted.
- TypeORM docs الحالية تعرض 1.0 release؛ لا تنقل versions قديمة من خطة قديمة إلى مشروع جديد دون compatibility test.
- داخل transaction يجب استخدام transactional EntityManager الممرر في callback، وليس global manager.
- Raw SQL مناسب لبعض claims/locking/reporting عندما تحتاج تحكماً دقيقاً.
- ORM abstraction قد يخفي N+1 أو queries غير فعالة أو concurrency assumptions.

اقرأ [TypeORM transactions](https://typeorm.io/docs/transactions/) و[migrations](https://typeorm.io/docs/migrations/).

## 12. Migrations, Backup, Restore

**Migrations:** SQL/DDL version history. طبقها كخطوة release واحدة لا من كل API/Worker boot. استخدم Expand → Deploy compatible code → Backfill → Contract. تجنب destructive migration أثناء rolling deployment.

**Backup:** نسخة البيانات ليست إثباتاً أن التطبيق يمكن استعادته.
- RPO: مقدار البيانات المقبول فقدها زمنياً.
- RTO: أقصى وقت مقبول للعودة للخدمة.
- PITR: استعادة إلى لحظة باستخدام base backup + WAL archives.
- Restore drill: استعادة إلى بيئة معزولة والتحقق من البيانات ثم reconciliation للqueue.

GAP-008 retention policy وRPO/RTO غير محسومين.

## 13. أحدث نسخة أم الأنسب؟

في 2026-12-20 صفحة PostgreSQL الرسمية تسجل PostgreSQL 19 بتاريخ 19 نوفمبر 2026، وتعرض 19 و18 و17 و16 و15 ضمن supported versions. Architecture proposal تذكر PostgreSQL 18.x كمرشح محافظ. لا يعني ذلك أن 19 سيئ؛ يعني أن الاختيار يحتاج provider/ORM/queue compatibility, extension support, backup tooling and team experience. افحص [PostgreSQL 19 docs](https://www.postgresql.org/docs/19/) و[18 docs](https://www.postgresql.org/docs/18/) قبل تثبيت major version.

## 14. Labs

1. أنشئ users/projects/sources/destinations/events/deliveries schema مصغراً مع composite FK.
2. قارن EXPLAIN ANALYZE قبل/بعد index مركب.
3. افتح جلستين PostgreSQL ونفذ race على Delivery status.
4. اجعل Relay A وB يستخدمان SKIP LOCKED.
5. أنشئ Deadlock في DB محلية ثم افهم log/error.
6. نفذ transaction rollback بين Event وOutbox.
7. افحص pg_stat_activity وpg_locks وpg_stat_user_tables وautovacuum.
8. نفذ backup وrestore إلى local test DB.

### معيار الإتقان

تفسر MVCC وWAL وVacuum والـlocks وindices وisolation؛ وتعرف لماذا ORM وحده لا يضمن invariant؛ وتكتب transaction boundaries وquery plan tests.

## 15. موارد

- [PostgreSQL 19 manual](https://www.postgresql.org/docs/19/) / [PostgreSQL 18 manual](https://www.postgresql.org/docs/18/).
- [MVCC Introduction](https://www.postgresql.org/docs/current/mvcc-intro.html)
- [WAL](https://www.postgresql.org/docs/current/wal-intro.html)
- [Vacuum](https://www.postgresql.org/docs/current/routine-vacuuming.html)
- [Explicit Locking](https://www.postgresql.org/docs/current/explicit-locking.html)
- [SELECT and SKIP LOCKED](https://www.postgresql.org/docs/current/sql-select.html)
- [CMU 15-445/645 Database Systems — Fall 2026](https://15445.courses.cs.cmu.edu/fall2026/) — محتوى تعليمي جامعي عام؛ مستوى university، وموضوعاته indexes/transactions/concurrency/recovery/query optimization؛ برمجة مكثفة.
- [Designing Data-Intensive Applications, 2nd ed.](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/) — Martin Kleppmann وChris Riccomini، O'Reilly، Feb 2026؛ مدفوع/اشتراك؛ مرجع للـtransactions والأنظمة الموزعة.
