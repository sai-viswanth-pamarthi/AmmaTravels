import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

function startNodeScript(name, scriptPath, args = [], extraEnv = {}) {
  const proc = spawn(process.execPath, [scriptPath, ...args], {
    cwd: rootDir,
    stdio: 'inherit',
    shell: false,
    env: {
      ...process.env,
      ...extraEnv,
    },
  });

  proc.on('error', (err) => {
    console.error(`[${name}] Failed to start:`, err.message);
  });

  return proc;
}

console.log('[AmmaTravels Dev] Starting Express API (port 5000) & Vite Frontend (port 3000)...');

const apiProc = startNodeScript(
  'API',
  path.join(rootDir, 'server', 'index.js'),
  [],
  { PORT: process.env.PORT || '5000' }
);

const viteProc = startNodeScript(
  'Vite',
  path.join(rootDir, 'node_modules', 'vite', 'bin', 'vite.js'),
  ['--host']
);

function shutdown(signal) {
  console.log(`\n[AmmaTravels Dev] Shutting down (${signal})...`);
  if (!apiProc.killed) apiProc.kill();
  if (!viteProc.killed) viteProc.kill();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

apiProc.on('exit', (code) => {
  if (code !== 0 && code !== null) {
    console.error(`[API] Exited with code ${code}`);
  }
});

viteProc.on('exit', (code) => {
  if (!apiProc.killed) apiProc.kill();
  process.exit(code ?? 0);
});
