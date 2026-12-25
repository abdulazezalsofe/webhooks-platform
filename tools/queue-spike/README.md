# Isolated queue compatibility experiment

This is a synthetic, disposable experiment, separate from the application. Never point it at a shared or production database. The scripts create tables and schemas and intentionally terminate a child process. The password is a local synthetic fixture only.

Use Node 24 and `npm ci` in this directory. Start a disposable PostgreSQL 18.7 container bound to loopback with an isolated database. Set `SPIKE_PG_PORT` to its published port. Run each script once against a fresh database in this order.

```powershell
npm ci
node spike.mjs
node recovery.mjs
node transport-loss.mjs
node schema-and-load.mjs
node upgrade.mjs
node retry-ownership.mjs
```

Restart only the disposable container, resolve its potentially changed published port, set `SPIKE_PG_PORT` again, and run `node verify-restart.mjs`. Stop the disposable container when finished. See the [recorded results](../../docs/project-management/implementation/queue-compatibility-results.md) for limitations.

The optional `outage.mjs` pauses and unpauses the named disposable container. Set `SPIKE_DISPOSABLE_CONTAINER=codex-webhooks-queue-spike` only when that exact container is dedicated to this experiment. `SPIKE_PG_DATABASE` can select a fresh isolated database for factory, load and upgrade checks.
