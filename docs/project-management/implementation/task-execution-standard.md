# Task execution standard

1. Resolve the display number or WP ID in [task index](task-index.md). State the ID and title. Never infer identity from memory.
2. Check Git status, status, dependencies, approvals and phase gate. Preserve unrelated work. If blocked, identify the exact missing evidence and stop.
3. Read task.md, test-plan.md and linked requirements, ADRs and relevant design. Confirm actual tooling for implementation.
4. State a short plan with scope, tests and risks. Execute only the authorized task.
5. For code, create meaningful automated tests alongside changes. Run focused then relevant broader checks. Discover package scripts; record exact commands and results.
6. Update affected contracts, diagrams only for approved changes, and traceability. Record an ADR for a meaningful decision.
7. Record execution report using the template. Move IMPLEMENTED to VERIFIED only after actual checks; DONE requires approvals and DoD.
8. Update index and dependency evidence. Stop at the task boundary.

Status values are DRAFT, PROPOSED, BLOCKED, READY, IN_PROGRESS, IMPLEMENTED, VERIFIED, DONE, DEFERRED and CANCELLED. Never mark a task DONE from code presence alone. For documentation tasks use review evidence instead of meaningless application tests.
