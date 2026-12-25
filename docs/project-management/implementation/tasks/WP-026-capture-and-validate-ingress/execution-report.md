# WP-026 — Execution report

Status DONE. The ingress capture middleware bounds headers to 8 KiB and bodies to 256 KiB, rejects duplicate headers, compressed or non-JSON content and malformed UTF-8/JSON, and preserves exact bytes and a server timestamp. Source resolution checks active source and project. No acceptance response is issued until durable persistence is implemented.

Verification: typecheck, lint and npm run test:e2e passed (7 tests). HTTP tests cover exact UTF-8 bytes, malformed JSON, oversized body and headers, duplicate headers and unsupported content encoding/type.
