import crypto from 'crypto';

export type CredentialRole = 'guest' | 'developer' | 'operator' | 'auditor' | 'admin';
export interface StoredCredential {
  salt: string;
  passwordHash: string;
  role: CredentialRole;
  tenantId: string;
  userId: string;
}

const VALID_ROLES = new Set<CredentialRole>(['guest', 'developer', 'operator', 'auditor', 'admin']);

function loadCredentialMap(): Record<string, StoredCredential> {
  const raw = process.env.ZYNTHEOR_USERS_JSON;
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const result: Record<string, StoredCredential> = {};
    for (const [username, value] of Object.entries(parsed)) {
      const v = value as Partial<StoredCredential>;
      if (!/^[a-f0-9]{32,128}$/i.test(v.salt || '') ||
          !/^[a-f0-9]{128}$/i.test(v.passwordHash || '') ||
          !VALID_ROLES.has(v.role as CredentialRole) ||
          typeof v.tenantId !== 'string' || !v.tenantId.trim() ||
          typeof v.userId !== 'string' || !v.userId.trim()) continue;
      result[username.toLowerCase()] = v as StoredCredential;
    }
    return result;
  } catch {
    return {};
  }
}

// Constant-cost dummy derivation makes unknown-user and wrong-password paths comparable.
const DUMMY_SALT = Buffer.from('7a796e7468656f722d64756d6d792d73616c742d30303030303030303030303030', 'hex');
const DUMMY_HASH = crypto.scryptSync('not-a-real-password', DUMMY_SALT, 64);

export function authenticateCredential(username: unknown, password: unknown): StoredCredential | null {
  if (typeof username !== 'string' || typeof password !== 'string' ||
      username.length < 1 || username.length > 128 || password.length < 1 || password.length > 1024) {
    crypto.scryptSync('invalid-input', DUMMY_SALT, 64);
    return null;
  }
  const record = loadCredentialMap()[username.trim().toLowerCase()];
  const salt = record ? Buffer.from(record.salt, 'hex') : DUMMY_SALT;
  const expected = record ? Buffer.from(record.passwordHash, 'hex') : DUMMY_HASH;
  const actual = crypto.scryptSync(password, salt, 64);
  const matches = actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
  return record && matches ? record : null;
}

export function credentialConfigurationReady(): boolean {
  return Object.keys(loadCredentialMap()).length > 0;
}
