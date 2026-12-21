import { rm } from 'node:fs/promises';
import process from 'node:process';
import { fileURLToPath, URL } from 'node:url';

const output = process.argv[2];
if (output !== 'dist' && output !== 'dist-test') {
  throw new Error('Expected dist or dist-test');
}

await rm(fileURLToPath(new URL(`../${output}/`, import.meta.url)), {
  recursive: true,
  force: true,
});
