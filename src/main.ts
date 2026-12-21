import { createApplication } from './bootstrap.js';
import { ConfigurationError, loadConfiguration } from './config/environment.js';

async function main(): Promise<void> {
  const config = loadConfiguration(process.env);
  const app = await createApplication(process.env);
  app.enableShutdownHooks();
  await app.listen(config.port, config.host);
}

main().catch((error: unknown) => {
  const message =
    error instanceof ConfigurationError
      ? `Application startup failed. ${error.message}.\n`
      : 'Application startup failed.\n';
  process.stderr.write(message);
  process.exitCode = 1;
});
