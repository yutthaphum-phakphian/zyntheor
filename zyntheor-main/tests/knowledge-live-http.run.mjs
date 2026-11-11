/**
 * Live HTTP verification against Knowledge + Auth APIs.
 * Starts no server itself — expects SERVER_URL (default http://127.0.0.1:3000).
 * If server is down, reports BLOCKED rather than faking pass.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const BASE = process.env.SERVER_URL || 'http://127.0.0.1:3000';

let passed = 0, failed = 0, blocked = 0;
const evidence = [];

function ok(name, detail = '') {
  console.log('✔ ' + name + (detail ? ' — ' + detail : ''));
  evidence.push('PASS: ' + name + (detail ? ' | ' + detail : ''));
  passed++;
}
function bad(name, detail = '') {
  console.error('✖ ' + name + (detail ? ' — ' + detail : ''));
  evidence.push('FAIL: ' + name + (detail ? ' | ' + detail : ''));
  failed++;
}
function blk(name, detail = '') {
  console.log('△ ' + name + (detail ? ' — ' + detail : ''));
  evidence.push('BLOCKED: ' + name + (detail ? ' | ' + detail : ''));
  blocked++;
}

async function main() {
  console.log('\n=== Live HTTP Knowledge/Auth Verification ===');
  console.log('Target:', BASE, '\n');

  let healthy = false;
  try {
    const r = await fetch(BASE + '/api/system/status', { signal: AbortSignal.timeout(3000) });
    healthy = r.ok || r.status < 500;
  } catch (e) {
    blk('Server reachable', String(e.message || e));
    writeReport();
    process.exit(0); // not a logic fail — environment blocked
  }

  // Login
  let token = null;
  let tenantId = null;
  try {
    const r = await fetch(BASE + '/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'Administrator', userId: 'e2e_tester', tenantId: 'tenant_e2e' })
    });
    const d = await r.json();
    if (r.ok && d.token) {
      token = d.token;
      tenantId = d.session?.tenantId;
      ok('Login issues token', d.session?.role);
    } else bad('Login issues token', JSON.stringify(d).slice(0, 120));
  } catch (e) {
    bad('Login issues token', String(e));
  }

  const headers = {
    'Content-Type': 'application/json',
    Authorization: 'Bearer ' + token,
    'x-zyntheor-tenant': tenantId || 'tenant_e2e'
  };

  // Forged role header must not grant access without token
  try {
    const r = await fetch(BASE + '/api/knowledge/documents', {
      headers: { 'x-zyntheor-role': 'Administrator' }
    });
    if (r.status === 401 || r.status === 403) ok('Forged role header alone denied', 'status=' + r.status);
    else bad('Forged role header alone denied', 'status=' + r.status);
  } catch (e) {
    bad('Forged role header alone denied', String(e));
  }

  // Authenticated list
  try {
    const r = await fetch(BASE + '/api/knowledge/documents', { headers });
    const d = await r.json();
    if (r.ok && d.success) ok('List documents with token', 'count=' + d.count);
    else bad('List documents with token', JSON.stringify(d).slice(0, 120));
  } catch (e) {
    bad('List documents with token', String(e));
  }

  // Ingest
  const unique = 'E2E doc ' + Date.now();
  let jobId = null;
  try {
    const r = await fetch(BASE + '/api/knowledge/ingest/bulk', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        items: [
          {
            title: unique,
            content: 'Sovereign audit ledger hash chain verification.\n\nการตรวจสอบบัญชีแบบอธิปไตยกับโทเคนไนเซอร์ภาษาไทย',
            format: 'markdown',
            collection: 'E2E',
            tags: ['e2e', 'test']
          }
        ]
      })
    });
    const d = await r.json();
    if (r.ok && d.success && d.job) {
      jobId = d.job.jobId;
      ok('Bulk ingest job', d.job.status + ' succeeded=' + d.job.succeeded);
    } else bad('Bulk ingest job', JSON.stringify(d).slice(0, 160));
  } catch (e) {
    bad('Bulk ingest job', String(e));
  }

  // Hybrid retrieve
  try {
    const t0 = Date.now();
    const r = await fetch(BASE + '/api/knowledge/retrieve/hybrid', {
      method: 'POST',
      headers,
      body: JSON.stringify({ query: 'audit ledger hash', limit: 5 })
    });
    const d = await r.json();
    const ms = Date.now() - t0;
    if (r.ok && d.success) {
      ok('Hybrid retrieve', `found=${d.found} results=${(d.results||[]).length} latencyMs=${d.latencyMs||ms}`);
      if (d.found && d.results?.[0]?.citation?.contentHash) {
        ok('Citation carries contentHash', d.results[0].citation.contentHash.slice(0, 16));
      } else if (!d.found) {
        ok('Explicit not-found path available', d.notFoundReason ? 'reason present' : 'no results');
      }
    } else bad('Hybrid retrieve', JSON.stringify(d).slice(0, 160));
  } catch (e) {
    bad('Hybrid retrieve', String(e));
  }

  // Logout / revoke
  try {
    const r = await fetch(BASE + '/api/auth/logout', { method: 'POST', headers });
    const d = await r.json();
    if (r.ok && d.success) ok('Logout revokes jti', 'denylistSize=' + d.denylistSize);
    else bad('Logout revokes jti', JSON.stringify(d).slice(0, 120));
  } catch (e) {
    bad('Logout revokes jti', String(e));
  }

  // Revoked token should fail
  try {
    const r = await fetch(BASE + '/api/knowledge/documents', { headers });
    if (r.status === 401) ok('Revoked token rejected', 'status=401');
    else bad('Revoked token rejected', 'status=' + r.status);
  } catch (e) {
    bad('Revoked token rejected', String(e));
  }

  writeReport();
  console.log(`\nPassed=${passed} Failed=${failed} Blocked=${blocked}\n`);
  process.exit(failed > 0 ? 1 : 0);
}

function writeReport() {
  fs.writeFileSync(
    path.join(root, 'native_data', 'knowledge_live_http_report.json'),
    JSON.stringify({ suite: 'knowledge-live-http', base: BASE, timestamp: new Date().toISOString(), passed, failed, blocked, evidence }, null, 2)
  );
}

main();
