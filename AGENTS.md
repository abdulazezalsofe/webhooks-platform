# Repository instructions

- Read the [task index](docs/project-management/implementation/task-index.md) and task specification before changes. Follow the [execution standard](docs/project-management/implementation/task-execution-standard.md).
- Preserve user changes and existing documentation. Stop at the requested task boundary.
- Phase 1 approvals remain open. WP-050 and WP-051 cover only the restricted bootstrap and its hardening. WP-016 and its dependencies remain blocked until their original gate is satisfied.
- Follow [module boundaries](docs/architecture/05-module-and-domain-architecture.md). Keep domain code independent of Nest and infrastructure. Introduce modules only for real responsibilities.
- Use centralized configuration. Never log credentials, authorization headers or payloads. Do not add infrastructure or business features without an authorized task.
- Add relevant automated tests and run the documented checks. Record actual results in the task execution report.
- ADRs remain Proposed until an authorized owner records approval. Update traceability for real changes.
