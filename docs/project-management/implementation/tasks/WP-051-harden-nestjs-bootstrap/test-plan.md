# WP-051 — Test plan

| Case | Finding | Verification |
|---|---|---|
| TC1 | M-01 | Compare tsx and tsc metadata and real Nest provider injection; compiled test passes. |
| TC2 | M-01, L-01 | Development uses tsc output; test watcher discovers unit and e2e tests. |
| TC3 | M-02, L-02 | Spawn the compiled application with invalid synthetic configuration; assert nonzero exit and no supplied value in output. |
| TC4 | M-02, M-04 | Spawn with a loopback host and isolated port, request GET /, terminate and verify shutdown. |
| TC5 | M-03 | Seed an obsolete dist file, run build and verify it is absent. |
| TC6 | M-04 | Test host validation and defaults without binding to external interfaces. |
| TC7 | L-03 | Review documentation and Git diff for restricted scope and unchanged gates. |
| TC8 | All | Run typecheck, lint, formatting, unit, e2e, coverage and build. |

Use synthetic values and loopback networking. Record actual results and platform limitations in the execution report.
