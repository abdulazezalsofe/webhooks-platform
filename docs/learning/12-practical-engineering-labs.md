# 12 — مختبرات هندسية عملية

**الهدف:** تحويل المعرفة إلى مهارة قابلة للإثبات.  
**قاعدة السلامة:** جميع التجارب محلية أو في بيئة تملكها. لا تختبر SSRF على أنظمة خارجية. لا تضع أسراراً حقيقية في المختبرات.

## Lab 01 — C4 Context and Container Architecture

- **Objective:** رسم حدود المنصة والعمليات بدقة.
- **Prerequisites:** 01 Foundations, C4.
- **Concepts:** actors, external systems, trust boundaries, logical container vs process.
- **Tools:** Mermaid, Git.
- **Setup:** اقرأ architecture docs 02–04 والرسومات 01–02.
- **Tasks:** ارسم Context يحدد Provider/User/Destination/DB/KMS؛ ارسم Container لـAPI/Relay/Worker؛ أضف وصفاً لكل arrow يميز sync/async.
- **Expected:** كل عنصر له مسؤولية وحدود ثقة ولا يوحي أن المقترح منفذ.
- **Failure cases:** تخلط Worker process مع Microservice؛ تنسى DNS أو KMS أو Customer Destination.
- **Verification:** diagram render + peer review + links.
- **Outcome:** C4 viewpoint fluency.
- **Related decisions:** D-01, D-15.
- **Docs/resources:** [C4](https://c4model.com/introduction), [Architecture overview](../architecture/02-architecture-overview.md).

## Lab 02 — Define Bounded Contexts and Module Contracts

- **Objective:** بناء modular monolith boundaries.
- **Prerequisites:** DDD basics, Lab 01.
- **Concepts:** bounded context, ownership, public contracts, dependency direction.
- **Tools:** Markdown/Mermaid; optional TypeScript proof of concept.
- **Tasks:** اكتب glossary؛ عرّف Identity/Organizations/Projects/Sources/Ingestion/Events/Outbox/Destinations/Routing/Delivery/Audit؛ حدد owned data وpublic API وforbidden dependencies؛ ارسم graph بلا cycles.
- **Expected:** كل Module يملك سلوك/بيانات واضحة.
- **Failure cases:** كل Module CRUD only؛ cross-module direct writes؛ shared module يصبح God module.
- **Verification:** لا cycles؛ كل dependency مبرر؛ reviewers يستطيعون تحديد صاحب invariant.
- **Outcome:** تستطيع شرح DDD boundaries.
- **Decisions:** D-01, D-07.
- **References:** [Implementing DDD](https://www.pearson.com/en-us/subject-catalog/p/implementing-domain-driven-design/P200000009616/9780321834577).

## Lab 03 — PostgreSQL Data Model and Constraints

- **Objective:** تحويل logical model إلى schema مصغر.
- **Prerequisites:** DB-01, DB-02.
- **Tools:** PostgreSQL local container, psql/GUI.
- **Tasks:** أنشئ Organization/Project/Source/Event/Outbox/Delivery/Attempt؛ أضف PK/FK/unique/check؛ أضف composite tenant FK؛ جرّب insert cross-tenant.
- **Expected:** DB نفسها ترفض cross-tenant reference.
- **Failure cases:** relying on UUID or API guard alone؛ FK ناقص؛ NULL circumvents composite rule.
- **Verification:** SQL test script يفشل عند invalid insert وينجح عند valid.
- **Outcome:** constraint-first thinking.
- **Decisions:** D-02,D-07.
- **Diagrams:** [ERD](../architecture/diagrams/17-proposed-erd.mmd), [Tenant isolation](../architecture/diagrams/19-tenant-isolation.mmd).
- **Reference:** [PostgreSQL constraints](https://www.postgresql.org/docs/current/ddl-constraints.html).

## Lab 04 — ACID and Transaction Rollback

- **Objective:** فهم boundary atomicity.
- **Prerequisites:** Lab 03, DB-02.
- **Tools:** PostgreSQL, two SQL sessions.
- **Tasks:** ابدأ transaction؛ insert Event؛ insert Outbox؛ نفذ rollback وتحقق من عدم وجود أي record؛ نفذ commit وتحقق من وجود الاثنين.
- **Expected:** atomic pair only.
- **Failure cases:** insert Event using one connection and Outbox using another؛ commit uncertainty ignored.
- **Verification:** automated DB integration test.
- **Outcome:** explain INV-01.
- **Decisions:** D-02,D-05.
- **Reference:** [PostgreSQL Transactions](https://www.postgresql.org/docs/current/tutorial-transactions.html).

## Lab 05 — MVCC and Concurrent State Updates

- **Objective:** مشاهدة concurrency behavior.
- **Prerequisites:** DB-02, DB-03.
- **Tools:** psql two sessions.
- **Tasks:** Session A begin/read; Session B update/commit; compare visibility under Read Committed and Repeatable Read؛ implement conditional update for Delivery claim.
- **Expected:** race cannot create two valid active claims.
- **Failure cases:** SELECT then UPDATE without condition; lock held while network call.
- **Verification:** concurrency test with independent connections.
- **Outcome:** distinguish snapshot from row lock.
- **Decision:** D-02,D-05,D-09.
- **Reference:** [MVCC](https://www.postgresql.org/docs/current/mvcc-intro.html).

## Lab 06 — SKIP LOCKED Relay Claims

- **Objective:** claim work concurrently.
- **Prerequisites:** Lab 05, DB-03, DIS-04.
- **Tools:** PostgreSQL.
- **Tasks:** insert 100 pending Outbox rows؛ run two Relay-like sessions claiming batches with SKIP LOCKED؛ assign lease owner/token; observe disjoint current claims.
- **Expected:** concurrently running sessions do not wait on already locked rows.
- **Failure cases:** holding locks during publish; stale process acknowledging newer lease; assuming ordering.
- **Verification:** no simultaneous active lease for same row; token mismatch blocks stale ack.
- **Outcome:** understand polling/lease semantics.
- **Decision:** D-05.
- **Diagram:** [Outbox Relay sequence](../architecture/diagrams/11-outbox-relay-sequence.mmd).

## Lab 07 — Demonstrate Dual-Write Failure

- **Objective:** reproduce lost dispatch.
- **Prerequisites:** DB-02, DIS-02, DIS-04.
- **Tools:** local PostgreSQL and simple in-memory/queue mock.
- **Tasks:** persist Event, then terminate process before enqueue; run queue-first then rollback DB; record both inconsistent outcomes.
- **Expected:** prove why ordinary retries cannot atomically fix independent writes.
- **Failure cases:** claiming Queue publication is included in SQL transaction when using a different connection.
- **Verification:** written failure timeline and test.
- **Outcome:** justify Outbox.
- **Decision:** D-05.
- **Reference:** [AWS Transactional Outbox](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html).

## Lab 08 — Build Minimal Outbox Relay and Idempotent Consumer

- **Objective:** implement safe publish/consume path outside production modules.
- **Prerequisites:** Labs 04,06,07.
- **Tools:** TypeScript/Node and local DB; queue adapter may be stubbed.
- **Tasks:** write Event+Outbox; polling Relay claims lease; publish stable Outbox ID; consumer records processed ID with unique constraint; acknowledge.
- **Expected:** duplicate publish does not duplicate logical processing.
- **Failure cases:** crash after publish before acknowledgement؛ expired lease؛ poison message.
- **Verification:** repeat same message many times and assert one logical processing record; preserve attempt counter.
- **Outcome:** understand Outbox end to end.
- **Decisions:** D-05,D-06.
- **Diagrams:** [Outbox](../architecture/diagrams/10-transactional-outbox-sequence.mmd), [Worker](../architecture/diagrams/12-queue-worker-sequence.mmd).

## Lab 09 — Retry, Backoff, DLQ and Replay

- **Objective:** implement finite delivery lifecycle in isolated sample.
- **Prerequisites:** DIS-03, PAT-14/15.
- **Tools:** TypeScript tests, fake clock, fake HTTP destination, PostgreSQL optional.
- **Tasks:** classify permanent/transient; compute jitter; persist next_attempt_at; exhaust budget to DLQ; implement replay new ID and parent link.
- **Expected:** DLQ terminal; Replay doesn't mutate original.
- **Failure cases:** retry all 4xx; ignore Retry-After; automatic DLQ requeue; replay same row.
- **Verification:** deterministic fake clock tests + append-only history check.
- **Outcome:** defend INV-03/04/05/08.
- **Decision:** D-09,D-10,D-13.
- **Diagram:** [Delivery state](../architecture/diagrams/13-delivery-lifecycle-state.mmd).

## Lab 10 — HMAC Verification and Protected Secret Storage

- **Objective:** understand signatures and credential protection.
- **Prerequisites:** NET-03, SEC-02.
- **Tools:** local TypeScript crypto APIs; test-only key.
- **Tasks:** compute/verify HMAC over exact raw bytes; mutate one byte; compare safely; store API key verifier hash; separately encrypt test HMAC secret under a test-only DEK; rotate version.
- **Expected:** hash-only verifier cannot reconstruct HMAC key; encrypted secret can be used through test adapter.
- **Failure cases:** reserialize JSON; log secret; reuse AEAD nonce; use constant-time compare incorrectly.
- **Verification:** positive/negative signature, ciphertext-at-rest and log scan tests.
- **Outcome:** articulate GAP-001.
- **Decision:** D-08,D-13.
- **References:** [RFC 2104](https://www.rfc-editor.org/rfc/rfc2104), [OWASP Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html).

## Lab 11 — SSRF and Tenant Isolation Test Harness

- **Objective:** safely validate two critical trust boundaries.
- **Prerequisites:** SEC-01, SEC-03.
- **Tools:** local DNS/test server/network namespace or mock resolver; test DB.
- **Tasks:** test private/loopback/link-local/IPv6/metadata addresses; simulate DNS answer change in controlled resolver; test redirect to internal IP; enumerate cross-tenant IDs for every route/use case.
- **Expected:** blocked before connect and denied cross-tenant.
- **Failure cases:** only validate URL syntax; follow redirect blindly; trust tenant_id from queue.
- **Verification:** adversarial automated test report.
- **Outcome:** security architecture skills.
- **Decision:** D-07,D-12.
- **Diagram:** [Threat boundaries](../architecture/diagrams/20-security-trust-boundaries.mmd).

## Lab 12 — Observability and End-to-End Trace

- **Objective:** follow one Event across asynchronous process boundaries.
- **Prerequisites:** OPS-04, DIS-04.
- **Tools:** structured JSON logger and OpenTelemetry SDK/test exporter.
- **Tasks:** generate request_id/event_id/outbox_id/delivery_id/attempt_id; create spans for ingest/commit/relay/worker/http; redact body and secrets; simulate timeout.
- **Expected:** one trace/correlation path with safe logs and useful metrics.
- **Failure cases:** use high-cardinality metric labels; log payload; drop correlation at queue boundary.
- **Verification:** find trace by event_id; no synthetic secret canary in telemetry.
- **Outcome:** operational diagnosability.
- **Decision:** D-16.
- **Reference:** [OpenTelemetry Signals](https://opentelemetry.io/docs/concepts/signals/).

## Lab 13 — CI/CD and Architecture Fitness

- **Objective:** automate quality and structure constraints.
- **Prerequisites:** TOOL-01/02, QA-02.
- **Tools:** GitHub Actions, linter/type checker/tests, Mermaid checker.
- **Tasks:** set up pipeline; fail on cycles/domain framework import; markdown link validation; migration test; dependency/secret scan; build immutable image.
- **Expected:** bad architecture/change causes failed CI with clear error.
- **Failure cases:** CI uses mocks only; token write permission broad; diagrams not checked.
- **Verification:** intentionally introduce each violation and ensure CI detects it.
- **Outcome:** make architecture governable.
- **Decision:** D-01,D-03,D-14,D-16.

## Lab 14 — Backup, Restore and Queue Reconciliation

- **Objective:** prove recovery, not merely backup creation.
- **Prerequisites:** DB-07, OPS-03.
- **Tools:** local PostgreSQL backup/PITR exercise; isolated restore.
- **Tasks:** backup; generate events/outbox/deliveries; restore to isolated DB; simulate missing queue jobs; run reconciliation; verify audit/history.
- **Expected:** restore integrity and regenerated due work.
- **Failure cases:** backup credentials available to app; queue state assumed aligned with DB; restore never tested.
- **Verification:** recovery log records tested RPO/RTO and row-level assertions.
- **Outcome:** explain disaster recovery limits.
- **Decision:** D-15.

## 15. Lab completion record

For every lab, add a short report with:
- date and commit;
- environment/version;
- what was tested;
- expected vs actual;
- failure injected;
- evidence (test output/diagram/log without secrets);
- what decision the result supports;
- unresolved question.

Do not merge experimental code into production modules unless a task and review explicitly authorize it.
