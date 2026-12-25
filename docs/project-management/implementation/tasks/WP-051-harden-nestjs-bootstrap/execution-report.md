# WP-051 — Execution report

Status — DONE. All seven review findings were addressed and the checks below passed. Owner acceptance is recorded below. This task does not authorize Phase 2 or approve an ADR.

## Owner acceptance

The user accepted WP-051 in the conversation. Status is now DONE.

## Review finding evidence

| Finding | Resolution | Verification |
|---|---|---|
| M-01 | Development now compiles with tsc and starts the same output as production. Removed tsx after the comparison. The compiler watcher starts or restarts the runner after a successful compile. | Before removal, a real Nest TestingModule using the source through tsx returned `paramtypes: null, injected: false`. The compiled fixture returned `paramtypes: ["Dependency"], injected: true`. The permanent injection test checks both. |
| M-02 | Added child-process tests of invalid startup, HTTP success and server closure on shutdown. | Both process tests passed. On Windows the test emits SIGTERM inside the child via IPC because child.kill cannot deliver a catchable SIGTERM there. On POSIX the test sends SIGTERM directly. Only Windows was exercised here. A test preload observes the HTTP close callback. |
| M-03 | Build cleans the explicitly allowlisted dist directory before tsc. Test compilation similarly cleans dist-test. | Created dist/obsolete-review-probe.js, ran npm run build and verified the file was absent. |
| M-04 | HOST accepts IP literals or localhost and defaults to 127.0.0.1 in all environments. Deployments must explicitly select a wider bind and provide network controls. | Host validation and defaults passed unit tests. Process and HTTP tests bound to loopback. |
| L-01 | test:watch compiles and discovers all compiled test files. | Ran npm run test:watch on Windows and observed 8 passing tests after compilation. The first watcher design restarted during compilation; it was replaced with compilation-gated execution. |
| L-02 | Configuration errors expose only a fixed variable name; unexpected startup errors use a generic message. | The invalid PORT process test checks exit code 1, the name and absence of the synthetic secret. |
| L-03 | Updated architecture overview, module and technology documents and bootstrap notes to describe the restricted scaffold. | Reviewed documentation and diff. Proposed decisions and WP-015/WP-016 gates remain unchanged. |

## Commands and results

| Check | Result |
|---|---|
| Task registry inspection | 51 rows and 51 directories after addition, no duplicate IDs. WP-051 was the next unused ID. |
| npm ci | Passed outside the sandbox, 193 packages installed. The sandboxed attempt failed with npm's “Exit handler never called” message. |
| npm run typecheck | Passed |
| npm run lint | Passed |
| npm run format:check | Passed |
| npm run build | Passed, including stale-output check |
| npm test | 4 passed |
| npm run test:e2e | 4 passed |
| npm run coverage | 8 passed, 98.32% lines, 78.72% branches, 100% functions across reported compiled source |
| npm ls --all --omit=optional --depth=0 | Passed |
| npm run dev | Compiler completed and Nest started. A separate shell HTTP probe failed; the same-process child HTTP test passed. |
| npm run test:watch | Compiled and ran all 8 tests, then stopped with Ctrl+C |

Coverage includes main.js through the child process. Its branch coverage is 75%. Compiled decorator helpers account for some uncovered lines and branches in app.controller.js and app.module.js. The tests do not establish production readiness.

## Scope and remaining limitations

No business features, infrastructure integrations or new dependencies were added. WP-050 remains DONE. WP-001 evidence and the WP-015/WP-016 dependencies were preserved. The Windows shutdown test exercises the Nest signal handler with an in-process signal, while real POSIX signal delivery remains unverified on this host. Restart watchers after deleting or renaming source files. No commit or push was performed.
