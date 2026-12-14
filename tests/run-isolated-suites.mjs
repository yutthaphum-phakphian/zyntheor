/**
 * ZYNTHEOR Isolated Test Runner
 * Executes test suites against an isolated disposable data directory (ZYNTHEOR_DATA_DIR),
 * ensuring production native_data remains completely untouched and immutable.
 */

import fs from 'fs';
import path from 'path';
import os from 'os';
import { spawn, spawnSync } from 'child_process';
import crypto from 'crypto';

const root = process.cwd();
const prodDataDir = path.resolve(root, 'native_data');

function computeDirDigest(dir) {
  const hashes = [];
  if (!fs.existsSync(dir)) return '';
  const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isFile()) {
      const content = fs.readFileSync(full);
      const hash = crypto.createHash('sha256').update(content).digest('hex');
      hashes.push(`${entry.name}:${hash}`);
    } else if (entry.isDirectory() && entry.name !== 'quick_log_seals') {
      hashes.push(`${entry.name}:${computeDirDigest(full)}`);
    }
  }
  return crypto.createHash('sha256').update(hashes.join('\n')).digest('hex');
}

console.log('========================================================');
console.log('  ZYNTHEOR CI / ISOLATED SUITE VERIFICATION');
console.log('========================================================\n');

// 1. Snapshot production baseline
const preHash = computeDirDigest(prodDataDir);
console.log(`[PRE-CHECK] Production native_data digest: ${preHash.slice(0, 16)}...`);

// 2. Provision isolated scratch environment
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'zyntheor-ci-data-'));
console.log(`[PROVISION] Scratch test data root: ${tempDir}`);

// Copy seed files to temp directory
fs.cpSync(prodDataDir, tempDir, { recursive: true });

const env = {
  ...process.env,
  ZYNTHEOR_DATA_DIR: tempDir,
  APP_PORT: '3100',
  SERVER_URL: 'http://127.0.0.1:3100'
};

let allPassed = true;
let server = null;

const suites = [
  { name: 'Identity & Trust', cmd: 'node', args: ['tests/identity-trust.run.mjs'] },
  { name: 'Knowledge Intelligence', cmd: 'node', args: ['tests/knowledge-intelligence.run.mjs'] },
  { name: 'Training Loss History', cmd: 'python3', args: ['tests/loss-history.test.py'] },
  { name: 'Security RBAC & Integrity', cmd: 'node', args: ['tests/security-rbac-integrity.run.mjs'] },
  { name: 'Knowledge E2E (Binary Parser)', cmd: 'node', args: ['--experimental-strip-types', 'tests/knowledge_e2e.test.ts'] },
  { name: 'Rate Limiter Unit Tests', cmd: 'npx', args: ['tsx', 'tests/rate-limit.test.ts'] },
  { name: 'Rate Limiter HTTP Live Tests', cmd: 'node', args: ['tests/rate-limit-http.run.mjs'] },
  { name: 'Execution Insights NLP Tests', cmd: 'npx', args: ['tsx', '--test', 'tests/execution-insights-nlp.test.ts'] },
  { name: 'Brand & Asset Tokens', cmd: 'node', args: ['tests/brand-assets.test.mjs'] },
  { name: 'Responsive & Accessibility', cmd: 'node', args: ['tests/responsive-a11y.test.mjs'] }
];

let totalSuites = 0;
let passedSuites = 0;

for (const suite of suites) {
  totalSuites++;
  console.log(`\n▶ Running [${suite.name}]...`);

  if (suite.name === 'Rate Limiter HTTP Live Tests' && !server) {
    let serverOutput = '';
    server = spawn(path.join(root, 'node_modules', '.bin', 'tsx'), ['server.ts'], {
      cwd: root,
      env,
      stdio: ['ignore', 'pipe', 'pipe']
    });
    server.stdout.on('data', chunk => { serverOutput += chunk.toString(); });
    server.stderr.on('data', chunk => { serverOutput += chunk.toString(); });

    let serverReady = false;
    for (let attempt = 0; attempt < 60; attempt++) {
      await new Promise(resolve => setTimeout(resolve, 250));
      try {
        const health = await fetch('http://127.0.0.1:3100/api/health');
        if (health.ok) {
          serverReady = true;
          break;
        }
      } catch {}
    }

    if (!serverReady) {
      allPassed = false;
      console.error('✖ [Test Server] FAILED to start');
      if (serverOutput.trim()) console.error(serverOutput.trim());
    }
  }

  const res = spawnSync(suite.cmd, suite.args, {
    cwd: root,
    env,
    encoding: 'utf8',
    stdio: 'inherit'
  });

  if (res.status === 0) {
    passedSuites++;
    console.log(`✔ [${suite.name}] PASSED`);
  } else {
    allPassed = false;
    console.error(`✖ [${suite.name}] FAILED (exitCode: ${res.status})`);
  }

}

if (server) server.kill('SIGTERM');

// 3. Cleanup scratch environment
try {
  fs.rmSync(tempDir, { recursive: true, force: true });
  console.log(`\n[CLEANUP] Scratch test data root removed.`);
} catch (e) {
  console.warn(`[WARN] Failed to delete tempDir: ${e.message}`);
}

// 4. Verify production integrity
const postHash = computeDirDigest(prodDataDir);
console.log(`[POST-CHECK] Production native_data digest: ${postHash.slice(0, 16)}...`);

console.log('\n--------------------------------------------------------');
if (allPassed && preHash === postHash) {
  console.log(`✔ ALL ${passedSuites}/${totalSuites} TEST SUITES PASSED CLEANLY.`);
  console.log(`✔ PRODUCTION DATA MUTATION ZERO-TOLERANCE CHECK: PASSED (Integrity Preserved)`);
  process.exit(0);
} else {
  if (preHash !== postHash) {
    console.error(`✖ WARNING: Production data was mutated during test run!`);
  }
  console.error(`✖ TEST SUITES FAILED: ${totalSuites - passedSuites} failed.`);
  process.exit(1);
}
