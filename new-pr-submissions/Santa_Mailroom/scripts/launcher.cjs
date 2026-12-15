// Cross-platform npm entry point for the existing local Python server.
const { spawn, spawnSync } = require('node:child_process');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const mode = process.argv[2];
const args = process.argv.slice(3);
const candidates = process.platform === 'win32'
  ? [['py', '-3'], ['python'], ['python3']]
  : [['python3'], ['python'], ['py', '-3']];
const versionCheck = 'import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)';
const python = candidates.find(([command, ...prefix]) => {
  const result = spawnSync(command, [...prefix, '-c', versionCheck], {
    cwd: root, stdio: 'ignore', timeout: 5000, windowsHide: true
  });
  return result.status === 0;
});
if (!python) {
  console.error('Python 3.10+ is required. Install Python from python.org, enable Add Python to PATH on Windows, and reopen your terminal.');
  process.exit(1);
}
let commandArgs;
if (mode === 'test') {
  commandArgs = ['-m', 'unittest', 'discover', '-v', ...args];
} else {
  let port = '5174';
  if (args.length === 1) port = args[0];
  else if (args.length === 2 && args[0] === '--port') port = args[1];
  else if (args.length !== 0) port = '';
  if (!/^\d+$/.test(port) || Number(port) < 1 || Number(port) > 65535) {
    console.error('Usage: npm run dev -- --port 5175 (port must be 1–65535)');
    process.exit(1);
  }
  commandArgs = ['-u', 'server.py', port];
}
const [command, ...prefix] = python;
const child = spawn(command, [...prefix, ...commandArgs], { cwd: root, stdio: 'inherit', windowsHide: true });
let stopping = false;
function stop() {
  if (stopping) return;
  stopping = true;
  if (child.exitCode === null && child.signalCode === null) child.kill();
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
child.on('error', error => { console.error('Could not start Python:', error.message); process.exitCode = 1; });
child.on('close', (code, signal) => { process.exitCode = stopping ? 0 : (code ?? (signal ? 1 : 0)); });
