/**
 * ZYNTHEOR Sovereign Audit Ledger
 * Immutable append-only audit trail with SHA-256 cryptographic hash chaining.
 * Stored at native_data/audit_log.jsonl
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

export interface AuditRecord {
  index: number;
  timestamp: string;
  prev_hash: string;
  role: 'SYSTEM' | 'PLANNER' | 'CODER' | 'REVIEWER' | 'TESTER' | 'EVOLVER' | 'COMMERCIAL' | 'GOVERNANCE';
  action: string;
  payload_digest: string;
  payload: Record<string, any>;
  entry_hash: string;
}

export class AuditLedger {
  private static filePath = path.resolve(process.cwd(), 'native_data', 'audit_log.jsonl');
  private static genesisHash = '0'.repeat(64);
  private static recoveryFilePath = path.resolve(process.cwd(), 'native_data', 'audit_recovery.jsonl');

  private static ensureFile(): void {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, '', 'utf8');
      // Create Genesis block
      this.append(
        'SYSTEM',
        'GENESIS_INITIALIZATION',
        {
          engine: 'ZYNTHEOR Q+ Sovereign AI Engine',
          architecture: 'Transformer-33.7M',
          sovereignty_rule: '100% First-party neural execution with zero external APIs',
          init_timestamp: new Date().toISOString()
        }
      );
    }
  }

  private static getLastRecord(): AuditRecord | null {
    this.ensureFile();
    const content = fs.readFileSync(this.filePath, 'utf8').trim();
    if (!content) return null;
    const lines = content.split('\n');
    const lastLine = lines[lines.length - 1];
    try {
      return JSON.parse(lastLine) as AuditRecord;
    } catch {
      return null;
    }
  }

  public static append(
    role: AuditRecord['role'],
    action: string,
    payload: Record<string, any>
  ): AuditRecord {
    this.ensureFile();
    const primaryStatus = this.verifyIntegrity();
    if (!primaryStatus.valid) {
      return this.appendRecovery(role, action, payload, primaryStatus);
    }
    const lastRecord = this.getLastRecord();
    const index = lastRecord ? lastRecord.index + 1 : 0;
    const prev_hash = lastRecord ? lastRecord.entry_hash : this.genesisHash;
    const timestamp = new Date().toISOString();

    const payloadStr = JSON.stringify(payload);
    const payload_digest = crypto.createHash('sha256').update(payloadStr).digest('hex');

    // SHA-256(index + timestamp + prev_hash + role + action + payload_digest)
    const preimage = `${index}|${timestamp}|${prev_hash}|${role}|${action}|${payload_digest}`;
    const entry_hash = crypto.createHash('sha256').update(preimage).digest('hex');

    const record: AuditRecord = {
      index,
      timestamp,
      prev_hash,
      role,
      action,
      payload_digest,
      payload,
      entry_hash
    };

    fs.appendFileSync(this.filePath, JSON.stringify(record) + '\n', 'utf8');
    return record;
  }

  /**
   * Preserve the damaged primary ledger byte-for-byte. New events are written to a
   * separate append-only recovery segment whose genesis is anchored to the exact
   * SHA-256 of the original ledger. This does NOT repair or re-seal the primary chain.
   */
  private static appendRecovery(
    role: AuditRecord['role'], action: string, payload: Record<string, any>,
    primaryStatus: ReturnType<typeof AuditLedger.verifyIntegrity>
  ): AuditRecord {
    const sourceBytes = fs.readFileSync(this.filePath);
    const sourceHash = crypto.createHash('sha256').update(sourceBytes).digest('hex');
    const recoveryExists = fs.existsSync(this.recoveryFilePath);
    let previous: AuditRecord | null = null;
    let index = 0;
    if (recoveryExists) {
      const recoveryStatus = this.verifyRecoveryIntegrity();
      if (!recoveryStatus.valid) throw new Error(`AUDIT_RECOVERY_CHAIN_INVALID: ${recoveryStatus.error || 'unknown'}`);
      const lines = fs.readFileSync(this.recoveryFilePath, 'utf8').split(/\r?\n/).filter(Boolean);
      if (lines.length) {
        const last = JSON.parse(lines[lines.length - 1]) as AuditRecord;
        previous = last;
        index = last.index + 1;
      }
    }
    const anchor = previous ? previous.entry_hash : sourceHash;
    const eventPayload = index === 0 ? {
      sourceLedgerSha256: sourceHash,
      sourceRecordCount: primaryStatus.totalRecords,
      sourceBrokenIndex: primaryStatus.brokenIndex ?? null,
      sourceIntegrityError: primaryStatus.error ?? 'unknown',
      originalLedgerPreserved: true,
      event: payload
    } : payload;
    const timestamp = new Date().toISOString();
    const payload_digest = crypto.createHash('sha256').update(JSON.stringify(eventPayload)).digest('hex');
    const prev_hash = previous ? previous.entry_hash : anchor;
    const preimage = `${index}|${timestamp}|${prev_hash}|${role}|${index === 0 ? 'AUDIT_RECOVERY_SEGMENT_STARTED' : action}|${payload_digest}`;
    const entry_hash = crypto.createHash('sha256').update(preimage).digest('hex');
    const record: AuditRecord = {
      index, timestamp, prev_hash, role,
      action: index === 0 ? 'AUDIT_RECOVERY_SEGMENT_STARTED' : action,
      payload_digest, payload: eventPayload, entry_hash
    };
    fs.mkdirSync(path.dirname(this.recoveryFilePath), { recursive: true });
    fs.appendFileSync(this.recoveryFilePath, JSON.stringify(record) + '\n', { encoding: 'utf8', mode: 0o600 });
    return record;
  }

  public static getRecoveryRecent(limit: number = 50): AuditRecord[] {
    if (!fs.existsSync(this.recoveryFilePath)) return [];
    const lines = fs.readFileSync(this.recoveryFilePath, 'utf8').split(/\r?\n/).filter(Boolean);
    const start = Math.max(0, lines.length - Math.max(1, Math.min(limit, 200)));
    const records: AuditRecord[] = [];
    for (let i = lines.length - 1; i >= start; i--) {
      try { records.push(JSON.parse(lines[i]) as AuditRecord); } catch { /* integrity endpoint reports malformed records */ }
    }
    return records;
  }

  public static verifyRecoveryIntegrity(): { valid: boolean; totalRecords: number; headHash: string; anchorHash?: string; error?: string } {
    if (!fs.existsSync(this.recoveryFilePath)) return { valid: true, totalRecords: 0, headHash: '' };
    const lines = fs.readFileSync(this.recoveryFilePath, 'utf8').split(/\r?\n/).filter(Boolean);
    let expectedPrev = crypto.createHash('sha256').update(fs.readFileSync(this.filePath)).digest('hex');
    let anchorHash = expectedPrev;
    for (let i = 0; i < lines.length; i++) {
      try {
        const record = JSON.parse(lines[i]) as AuditRecord;
        if (record.index !== i || record.prev_hash !== expectedPrev) return { valid: false, totalRecords: lines.length, headHash: '', anchorHash, error: `Recovery chain link mismatch at ${i}` };
        const digest = crypto.createHash('sha256').update(JSON.stringify(record.payload)).digest('hex');
        if (digest !== record.payload_digest) return { valid: false, totalRecords: lines.length, headHash: '', anchorHash, error: `Recovery payload mismatch at ${i}` };
        const preimage = `${record.index}|${record.timestamp}|${record.prev_hash}|${record.role}|${record.action}|${record.payload_digest}`;
        const hash = crypto.createHash('sha256').update(preimage).digest('hex');
        if (hash !== record.entry_hash) return { valid: false, totalRecords: lines.length, headHash: '', anchorHash, error: `Recovery entry hash mismatch at ${i}` };
        expectedPrev = record.entry_hash;
      } catch (error: any) {
        return { valid: false, totalRecords: lines.length, headHash: '', anchorHash, error: error.message };
      }
    }
    return { valid: true, totalRecords: lines.length, headHash: expectedPrev, anchorHash };
  }

  public static getRecent(limit: number = 50): AuditRecord[] {
    this.ensureFile();
    const content = fs.readFileSync(this.filePath, 'utf8').trim();
    if (!content) return [];
    const lines = content.split('\n');
    const records: AuditRecord[] = [];
    const start = Math.max(0, lines.length - limit);
    for (let i = lines.length - 1; i >= start; i--) {
      try {
        records.push(JSON.parse(lines[i]));
      } catch {
        // ignore malformed lines
      }
    }
    return records;
  }

  public static verifyIntegrity(): {
    valid: boolean;
    totalRecords: number;
    headHash: string;
    brokenIndex?: number;
    error?: string;
  } {
    this.ensureFile();
    const content = fs.readFileSync(this.filePath, 'utf8').trim();
    if (!content) return { valid: true, totalRecords: 0, headHash: this.genesisHash };
    const lines = content.split('\n');

    let expectedPrevHash = this.genesisHash;
    for (let i = 0; i < lines.length; i++) {
      try {
        const record = JSON.parse(lines[i]) as AuditRecord;
        if (record.index !== i) {
          return { valid: false, totalRecords: lines.length, headHash: '', brokenIndex: i, error: `Index mismatch at ${i}` };
        }
        if (record.prev_hash !== expectedPrevHash) {
          return { valid: false, totalRecords: lines.length, headHash: '', brokenIndex: i, error: `Hash break at record ${i}` };
        }

        const payloadStr = JSON.stringify(record.payload);
        const calcPayloadDigest = crypto.createHash('sha256').update(payloadStr).digest('hex');
        if (calcPayloadDigest !== record.payload_digest) {
          return { valid: false, totalRecords: lines.length, headHash: '', brokenIndex: i, error: `Payload tampering at record ${i}` };
        }

        const preimage = `${record.index}|${record.timestamp}|${record.prev_hash}|${record.role}|${record.action}|${record.payload_digest}`;
        const calcEntryHash = crypto.createHash('sha256').update(preimage).digest('hex');
        if (calcEntryHash !== record.entry_hash) {
          return { valid: false, totalRecords: lines.length, headHash: '', brokenIndex: i, error: `Entry hash invalid at record ${i}` };
        }

        expectedPrevHash = record.entry_hash;
      } catch (err: any) {
        return { valid: false, totalRecords: lines.length, headHash: '', brokenIndex: i, error: err.message };
      }
    }

    const last = JSON.parse(lines[lines.length - 1]) as AuditRecord;
    return {
      valid: true,
      totalRecords: lines.length,
      headHash: last.entry_hash
    };
  }
}
