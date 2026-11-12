import crypto from 'node:crypto';
import assert from 'node:assert/strict';

const salt = crypto.randomBytes(32);
const password = 'P0-Test-Only-Password-2026!';
const passwordHash = crypto.scryptSync(password, salt, 64);
process.env.ZYNTHEOR_USERS_JSON = JSON.stringify({
  'test-admin': { salt: salt.toString('hex'), passwordHash: passwordHash.toString('hex'), role: 'admin', tenantId: 'tenant-test', userId: 'test-admin-id' }
});
const { authenticateCredential, credentialConfigurationReady } = await import('../lib/AuthCredentials.ts');
assert.equal(credentialConfigurationReady(), true);
assert.equal(authenticateCredential('test-admin', password)?.role, 'admin');
assert.equal(authenticateCredential('test-admin', password)?.tenantId, 'tenant-test');
assert.equal(authenticateCredential('test-admin', 'wrong-password'), null);
assert.equal(authenticateCredential('unknown', password), null);
assert.equal(authenticateCredential('test-admin', ''), null);
console.log('Auth credential tests: 5/5 PASS');
