import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import process from 'node:process';
import { createInterface } from 'node:readline';

const mode = process.argv[2];
if (mode !== 'app' && mode !== 'test') {
  throw new Error('Expected app or test');
}

const require = createRequire(import.meta.url);
const compiler = require.resolve('typescript/bin/tsc');
const compilation = spawn(
  process.execPath,
  [
    compiler,
    '-p',
    mode === 'app' ? 'tsconfig.build.json' : 'tsconfig.test.json',
    '--watch',
    '--pretty',
    'false',
    '--preserveWatchOutput',
  ],
  { stdio: ['ignore', 'pipe', 'inherit'] },
);

let runner;
let pending = false;
let stopping = false;

function runAfterCompilation() {
  if (stopping) return;
  pending = true;
  if (runner) {
    if (mode === 'app') runner.kill();
    return;
  }
  pending = false;
  runner = spawn(
    process.execPath,
    mode === 'app' ? ['dist/main.js'] : ['--test', 'dist-test/**/*.test.js'],
    { stdio: 'inherit' },
  );
  runner.on('error', (error) => process.stderr.write(`${error.message}\n`));
  runner.on('close', () => {
    runner = undefined;
    if (pending) runAfterCompilation();
  });
}

const lines = createInterface({ input: compilation.stdout });
lines.on('line', (line) => {
  process.stdout.write(`${line}\n`);
  if (/Found 0 errors?\. Watching for file changes\./.test(line)) {
    runAfterCompilation();
  }
});

function stop(code) {
  if (stopping) return;
  stopping = true;
  pending = false;
  compilation.kill();
  runner?.kill();
  process.exitCode = code;
}

compilation.on('error', () => stop(1));
compilation.on('close', (code) => {
  if (!stopping) stop(code ?? 1);
});
process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));
