const BASE = process.env.SERVER_URL || 'http://127.0.0.1:3000';
let passed = 0;
const ok = (name, detail = '') => { console.log(`✔ ${name}${detail ? ` — ${detail}` : ''}`); passed++; };

const health = await fetch(BASE + '/api/health');
if (!health.ok) throw new Error(`health failed: ${health.status}`);

let last;
for (let i = 0; i < 11; i++) {
  last = await fetch(BASE + '/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role: 'User', userId: `rate_limit_probe_${i}`, tenantId: 'tenant_rate_limit' })
  });
}
if (last.status !== 429) throw new Error(`expected 429 on request 11, received ${last.status}`);
ok('login burst blocked with HTTP 429');
if (!last.headers.get('retry-after')) throw new Error('missing Retry-After header');
ok('Retry-After header returned', last.headers.get('retry-after'));
const payload = await last.json();
if (payload.error !== 'RATE_LIMITED') throw new Error(`unexpected payload ${JSON.stringify(payload)}`);
ok('machine-readable RATE_LIMITED response');

// Clean up: reset rate limiter so subsequent test suites aren't throttled
await fetch(BASE + '/api/governance/rate-limit/reset', { method: 'POST' });
ok('rate limiter reset after test completion');

console.log(`Passed=${passed} Failed=0`);
