#!/usr/bin/env node
import crypto from 'node:crypto';

const username = (process.env.ZYNTHEOR_NEW_USER_USERNAME || '').trim().toLowerCase();
const userId = (process.env.ZYNTHEOR_NEW_USER_ID || '').trim();
const tenantId = (process.env.ZYNTHEOR_NEW_USER_TENANT || '').trim();
const role = (process.env.ZYNTHEOR_NEW_USER_ROLE || '').trim();
const password = process.env.ZYNTHEOR_NEW_USER_PASSWORD || '';

if (!/^[a-z0-9._-]{3,64}$/.test(username) || !userId || !tenantId ||
    !['guest', 'developer', 'operator', 'auditor', 'admin'].includes(role) || password.length < 12) {
  process.stderr.write('Set ZYNTHEOR_NEW_USER_USERNAME, _ID, _TENANT, _ROLE and _PASSWORD. Password must be at least 12 characters.\n');
  process.exit(2);
}

const salt = crypto.randomBytes(32);
const passwordHash = crypto.scryptSync(password, salt, 64);
process.stdout.write(JSON.stringify({ [username]: {
  salt: salt.toString('hex'),
  passwordHash: passwordHash.toString('hex'),
  role,
  tenantId,
  userId
}}, null, 2) + '\n');
