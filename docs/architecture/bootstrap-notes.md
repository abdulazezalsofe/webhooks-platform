# Bootstrap architecture

WP-050 is a restricted enablement exception. WP-015 and WP-016 retain their original gates. This scaffold does not approve any proposed ADR.

WP-051 hardens the scaffold after independent review. Development and production both execute tsc output with decorator metadata. The listener defaults to loopback and requires an explicit HOST for wider exposure. Neither task completes Phase 1 or Phase 2.

## Structure

src/main.ts starts the API process and enables shutdown hooks. src/bootstrap.ts creates the application after validating configuration. src/config/environment.ts is the single environment validation boundary. AppModule composes the minimal smoke controller.

## Future modules

Create a module when an authorized task establishes a business responsibility. Keep domain policies independent of Nest, application use cases dependent on ports, and infrastructure adapters at the edge. Export application contracts rather than ORM entities. Avoid circular imports and generic shared modules.

Additional Relay or Worker entrypoints may reuse the same codebase after their tasks and deployment decisions are approved. No worker entrypoint exists now.

## Testing

Unit tests live beside the code. HTTP smoke, injection and process lifecycle tests live in test/. Compile tests with TypeScript before running the Node test runner. Integration infrastructure is deferred to its authorized task.

## Deferred choices

PostgreSQL access, ORM, queue, KMS, telemetry SDKs and all product features remain deferred. NestJS, TypeScript, Node test runner and quality tools here are bootstrap choices under WP-050, subject to WP-016 review and formal ADR approval.
