# Repository and Architecture Audit

| Field | Value |
|---|---|
| Review date | 2026-12-20 |
| Target branch | dev |
| Reviewed commit | 6588c4809ace1419ac4b84b5d10d41bafac670e3 |
| Review type | Remote repository and source-document forensic review |
| Architecture status | Target design; not an implementation description |
| Approval status | Product baseline approval and T-002 closure remain pending |

## 1. Executive findings

The inspected dev tree is a documentation-only planning repository. It contains no application source code, package manifest, lockfile, migrations, database schema, API implementation, worker, queue configuration, test suite, Docker configuration, CI workflow, deployment manifest, or operational runbook. The repository README itself says the platform implementation is not complete.

Consequently, every runtime component and technology described in this package is a proposal unless explicitly identified as an existing repository artifact. There is no implementation evidence against which to claim conformance, performance, reliability, or security behavior.

The PRD v1.0 and Webhooks_Project_Task_Plan.md were discoverable in the user's Library and inspected as source inputs. They are not present in the inspected GitHub tree. This package records them as external source artifacts and does not silently copy or alter them.

## 2. Repository snapshot

~~~text
.
├── .gitignore
├── README.md
└── docs
    ├── product
    │   ├── project-charter.md
    │   ├── requirements-gaps.md
    │   └── mvp-scope.md
    └── project-management
        └── ENGINEERING_WORK_MANAGEMENT.md
~~~

The remote tree contains six tracked files. No nested architecture, ADR, source, test, migration, CI, container, or deployment directories existed at the reviewed commit.

Repository metadata: private repository; default branch main; target dev exists and is not protected at inspection time. This work targets dev only. No local working-tree state is observable through the GitHub connector; the audit therefore makes no claim about unpushed workstation changes.

## 3. Sources inspected and evidence quality

| Source | Location at review | Authority / condition | Audit disposition |
|---|---|---|---|
| README.md | Repository, dev | Repository guide; says implementation incomplete | Keep; append architecture entry point only |
| project-charter.md | Repository, dev | Source-aligned draft; Product Owner approval pending | Keep unchanged |
| requirements-gaps.md | Repository, dev | T-002 audit prepared; 20 gaps; T-002 not closed | Keep unchanged |
| mvp-scope.md | Repository, dev | Proposed scope baseline; approval pending | Keep unchanged |
| ENGINEERING_WORK_MANAGEMENT.md | Repository, dev | Approved governing reference v2.0; T-004 rollout pending | Keep unchanged |
| Project Requirements Document v1.0 | User Library, not repository | Draft for Development, Dec 2026 | Inspected as requirements source; not altered |
| Webhooks_Project_Task_Plan.md | User Library, not repository | 124 planned task cards; preliminary technology assumptions | Inspected; not treated as approval |
| Webhooks_Engineering_Execution_Plan.md | User Library, not repository | Engineering recommendations dated 2026-12-16 | Supporting input only; recommendations are not approvals |

The original PRD defines 26 FRs, 9 NFR domains, six user stories without source IDs, eight invariants, MVP scope, and Out of Scope. The six stories are assigned US-01–US-06 aliases in the existing audit for traceability; these aliases do not alter the PRD.

The Task Plan defines task IDs T-001 through T-124. The original PRD and Task Plan have not been committed to the repository, so a reviewer browsing GitHub alone cannot currently inspect those upstream source artifacts. Consider adding them through normal product-document change control.

## 4. Implementation inventory

| Concern | Evidence in repository | Status |
|---|---|---|
| Backend source / framework | None | Not implemented / not verifiable |
| Frontend / Dashboard | None | Not implemented / not verifiable |
| PostgreSQL schema / migrations | None | Not implemented / not verifiable |
| ORM / database driver | None | Not selected in repository |
| Transactional Outbox / Relay | Requirements only | Target design required |
| Queue / Worker | Planning references only | Not implemented / not selected by accepted ADR |
| Authentication / RBAC | Requirements only | Not implemented |
| HMAC / secret storage | Requirements and conflict audit | Not implemented; GAP-001 open |
| HTTP API / OpenAPI | Requirements only | No implementation or spec found |
| Tests / load tests | None | No test evidence |
| Docker / CI / deployment | None | No deployment evidence |
| Logging / metrics / tracing | Requirements only | No telemetry evidence |
| Backup / restore | Not present | No recovery evidence |

## 5. Existing architecture-document classification

No architecture documents existed at the reviewed commit, so there are no pre-existing architecture artifacts to label Keep, Improve, Rewrite, Merge, or Remove. This package creates the first architecture documentation set rather than replacing existing architecture docs.

| Existing artifact | Classification | Reason |
|---|---|---|
| README.md | Keep / Improve narrowly | Existing repository guide is accurate; add only a link to the architecture index |
| project-charter.md | Keep | Source-aligned draft and product boundary |
| requirements-gaps.md | Keep | Critical audit baseline; do not rewrite as architecture |
| mvp-scope.md | Keep | Scope baseline and engineering gap proposals |
| ENGINEERING_WORK_MANAGEMENT.md | Keep | Approved governance and ADR rules |
| .gitignore | Keep | No architecture reason to modify |

## 6. Contradictions and design hazards identified

1. **HMAC secret storage:** INV-07 says Hash only for API keys and webhook secrets; HMAC requires the original key or a protected MAC operation. A one-way hash cannot reproduce the HMAC key. GAP-001 remains Critical and pending.
2. **Batch Replay scope:** the original PRD explicitly contains FR-RPL-02, and the MVP requirements table lists Event Replay. A later Engineering Execution Plan suggested deferring T-085 until PRD confirmation. That recommendation conflicts with the actual PRD inspected here. The design retains Batch Replay as a source requirement while leaving limits, authorization and partial-failure policy unresolved.
3. **Technology assumptions:** TypeScript, NestJS, PostgreSQL, Redis, BullMQ and Docker Compose are preliminary planning assumptions. They are not accepted decisions and there is no package manifest to prove their use.
4. **Queue durability:** a committed Event without a durable dispatch intent can become stranded. Ingestion requires Event + Outbox in one database transaction. Delivery fan-out and retry scheduling also need durable dispatch intent.
5. **BullMQ/PostgreSQL transactional boundary:** the current NestJS documentation explains that BullMQ Queue.add uses its own connection pool in autocommit mode and cannot join the business transaction. A PostgreSQL-backed BullMQ backend therefore does not replace the application Outbox.
6. **Event ordering:** the problem statement discusses late events, but no source requirement promises ordered delivery. Do not introduce ordering guarantees by implication.
7. **Retention, limits and retries:** numerical bounds and policy values are missing. They must be approved and tested, not invented in architecture prose.
8. **Approval status:** Charter and MVP scope remain drafts/proposals. T-002 is not closed. Architecture recommendations must not imply product approval.

## 7. Requirements and governance inventory

- 26 Functional Requirements: FR-ING-01–06, FR-ROU-01–03, FR-DEL-01–04, FR-RET-01–04, FR-RPL-01–03, FR-IAM-01–03, FR-DSH-01–03.
- 9 NFR domains: Reliability, Delivery Guarantee, Idempotency, Scalability, Security, Tenant Isolation, Observability, Recovery and Rate Limiting.
- 6 user stories: US-01–US-06 audit aliases only.
- 8 invariants: INV-01–INV-08.
- 20 gaps: GAP-001–GAP-020; severities recorded in the product audit.
- Task plan range: T-001–T-124.
- Existing ADRs: none found.

## 8. Decisions requiring stakeholder approval

The architecture can propose safe boundaries, but the following remain stakeholder decisions: HMAC key storage amendment; role/action matrix; Project ownership and resource scope; deduplication contract; fan-out semantics; ordering guarantee; retention/deletion; payload and rate limits; failure classification and retry parameters; replay permissions and configuration snapshot; SSRF/redirect policy; dashboard metrics; destination secret lifecycle; and technology/hosting choices.

Owners must be assigned by role as required in the product gaps register. No approver or approval date is fabricated here.

## 9. Audit conclusion

The repository has a useful product-planning baseline and governance policy, but it does not yet contain enough engineering artifacts to implement or operate the platform. The target architecture in this package is a proposed design grounded in the inspected PRD, Charter, Scope, Gaps Audit, Task Plan and documented engineering recommendations.

No existing product or governance document is removed or modified by this architecture package. The first implementation step remains the closure or explicit acceptance of the relevant Critical product gaps before coding against unresolved contracts.

## 10. Related documents

- [Architecture index](README.md)
- [Requirements and architecture drivers](01-requirements-and-architecture-drivers.md)
- [Architecture overview](02-architecture-overview.md)
- [Risks and open questions](19-architecture-risks-and-open-questions.md)
- [Committee defense](20-architecture-review-and-committee-defense.md)
