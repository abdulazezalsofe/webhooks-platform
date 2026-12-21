# Webhooks Platform

## Backend development

The restricted NestJS bootstrap is tracked under WP-050. See the [development guide](docs/development.md) for prerequisites, installation, environment setup, tests and build commands, and [bootstrap architecture](docs/architecture/bootstrap-notes.md) for boundaries. Phase 2 remains gated.

A multi-tenant SaaS platform for reliable webhook ingestion, routing, delivery, retries, replay, and operational visibility.

This repository currently contains the product-planning baseline and requirements audit. It does not claim that the platform implementation is complete.

## Project status

| Task | Artifact status | Closure status |
|---|---|---|
| **T-001 — Project Charter** | Prepared | Approval by the Product Owner is pending. |
| **T-002 — Requirements Audit** | Audit prepared | **Not closed.** The audit records 20 gaps: 9 Critical, 9 High, and 2 Medium. The 9 Critical gaps remain unresolved. |

The documents preserve the distinction between source requirements, assumptions, open questions, and proposed recommendations. A recommendation marked Proposed is not an approved product or architecture decision.

## Repository structure

~~~text
.
├── README.md
├── .gitignore
└── docs/
    ├── product/
    ├── project-management/
    ├── architecture/
    │   ├── README.md
    │   └── diagrams/
    └── adr/
        └── README.md
~~~

## Document guide

| Document | Purpose |
|---|---|
| [Project Charter](docs/product/project-charter.md) | Defines the product problem, target customer groups, value proposition, business and learning goals, MVP boundaries, and constraints. |
| [Requirements Gaps Audit](docs/product/requirements-gaps.md) | Tracks inconsistencies, missing decisions, evidence, severity, and proposed dispositions across the requirements baseline. |
| [MVP Scope](docs/product/mvp-scope.md) | Defines in-scope, deferred and out-of-scope capabilities. |
| [Engineering Work Management](docs/project-management/ENGINEERING_WORK_MANAGEMENT.md) | Governing process for tasks, approvals, decisions and change control. |
| [Architecture Documentation](docs/architecture/README.md) | Proposed architecture, diagrams, technology evaluation, security, reliability, testing and committee review. |
| [ADR Index](docs/adr/README.md) | Architecture decision backlog and approved-decision record rules. |

## Source of truth and change control

The documents were prepared against:
1. **Project Requirements Document v1.0 — December 2026**, which defines the product requirements baseline.
2. **Webhooks_Project_Task_Plan.md**, which defines task scope, dependencies, and closure criteria.

These inputs remain authoritative over the derived Charter and Audit. The documents are not both committed in this repository at present; see the architecture audit for evidence and limitations. The repository documents must not silently change the baseline. When a conflict is resolved, record the explicit decision, its owner, rationale, and date, then update the affected artifacts.

Do not treat any Proposed recommendation as accepted until the responsible stakeholder explicitly approves it. Preserve requirement, User Story, and invariant identifiers when editing the audit.

## Current working branch

Project work is organized on **dev**. Keep the product-planning changes on that branch; do not commit these documents directly to main.

## Next planning gate

T-002 is not complete for task-closure purposes while its Critical gaps remain unresolved. Resolve those gaps through explicit stakeholder decisions before declaring the audit closed or proceeding on the assumption that the affected requirements are settled.


## Architecture learning resources

The [Architecture Learning Portal](docs/learning/README.md) provides a structured, project-specific study system covering the architecture decisions, technologies, patterns, failure modes, security controls, practical labs and committee-defense preparation. It distinguishes proposed decisions from accepted decisions and links every major topic back to the architecture documentation.
