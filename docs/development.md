# Backend development

Use Node.js 24 and npm 11. The lockfile pins the dependency tree. From the repository root in PowerShell

```powershell
npm.cmd ci
Copy-Item .env.example .env
npm.cmd run dev
```

The bootstrap responds to GET / with `{"status":"ok"}`. Stop with Ctrl+C. Do not commit .env. Development compiles with tsc and watches the compiled output, using the same decorator metadata as production. Restart the watcher after deleting or renaming source files to remove stale outputs.

## Configuration

| Variable | Values | Default |
|---|---|---|
| NODE_ENV | development, test, production | development |
| PORT | Integer 1–65535 | 3000 |
| HOST | IP literal or localhost | 127.0.0.1 |
| LOG_LEVEL | fatal, error, warn, log, debug, verbose | log |

Production rejects debug and verbose. Startup diagnostics identify invalid configuration variables without printing their values. Development loads .env if present, with process variables taking precedence. Production receives environment variables from its runtime.

The default listener is loopback in every environment. Deployments that require network access must explicitly set HOST, for example `0.0.0.0` for IPv4 container ingress, and apply appropriate network controls. Tests use loopback and an isolated port.

## Verification

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run format:check
npm.cmd test
npm.cmd run test:e2e
npm.cmd run coverage
npm.cmd run build
npm.cmd start
```

Unit tests use Node's test runner. E2E tests include HTTP smoke, actual Nest injection and process lifecycle checks. Run `npm.cmd run test:watch` for continuous compilation and all compiled tests. Stop with Ctrl+C and restart after deleting or renaming test files. Future integration tests should use isolated infrastructure only when an authorized task introduces it.

Builds clean dist before compiling. Test compilation similarly cleans dist-test. A failed compilation does not emit new output.

See [bootstrap architecture](architecture/bootstrap-notes.md) for boundaries and deferred decisions.
