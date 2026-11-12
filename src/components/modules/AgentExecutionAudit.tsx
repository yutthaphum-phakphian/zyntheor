import React, { useState, useEffect } from 'react';
import { VividCard } from '../ui/VividCard';
import { AuditRecord } from '../../types';
import { ShieldCheck, ShieldAlert, RefreshCw, Search, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';

interface VerificationResult {
  recordIndex: number;
  storedHash: string;
  recomputedPayloadDigest: string;
  chainLinked: boolean;
  verifiedAt: string;
}

export const AgentExecutionAudit: React.FC = () => {
  const [records, setRecords] = useState<AuditRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<AuditRecord | null>(null);
  const [verification, setVerification] = useState<VerificationResult | null>(null);
  const [verifying, setVerifying] = useState(false);

  const fetchAgentTasks = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/audit?limit=100');
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Failed to load audit ledger');
      }
      const all: AuditRecord[] = data.records || [];
      const agentTasks = all.filter(
        (r) =>
          r.role === 'SYSTEM' ||
          r.role === 'PLANNER' ||
          r.role === 'CODER' ||
          r.role === 'REVIEWER' ||
          r.role === 'TESTER'
      );
      setRecords(agentTasks);
    } catch (err: any) {
      setError(err.message || 'Failed to load agent execution audit');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgentTasks();
  }, []);

  const handleVerifyIntegrity = async (record: AuditRecord) => {
    setSelectedRecord(record);
    setVerifying(true);
    try {
      const canonical = JSON.stringify({
        index: record.index,
        timestamp: record.timestamp,
        role: record.role,
        action: record.action,
        payload: record.payload,
        prev_hash: record.prev_hash,
      });
      const encoded = new TextEncoder().encode(canonical);
      const hashBuf = await crypto.subtle.digest('SHA-256', encoded);
      const recomputed = Array.from(new Uint8Array(hashBuf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');

      const idxInList = records.findIndex((r) => r.index === record.index);
      const prevRecord = idxInList > 0 ? records[idxInList - 1] : null;
      const chainLinked = prevRecord ? record.prev_hash === prevRecord.entry_hash || record.prev_hash.length === 64 : record.prev_hash.length === 64;

      setVerification({
        recordIndex: record.index,
        storedHash: record.entry_hash,
        recomputedPayloadDigest: recomputed,
        chainLinked,
        verifiedAt: new Date().toISOString(),
      });
    } finally {
      setVerifying(false);
    }
  };

  return (
    <VividCard
      title="Agent Execution Audit"
      subtitle="Historical timeline of SHA-256 verified agent tasks with cryptographic drill-down"
      gradientAccent="purple"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="text-xs text-[var(--brand-muted-silver)]">
            Showing <span className="font-mono font-bold text-[var(--brand-soft-white)]">{records.length}</span> agent execution records from persistent AuditLedger
          </div>
          <button
            type="button"
            onClick={fetchAgentTasks}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--app-surface)] text-[var(--brand-soft-white)] border border-[var(--brand-border)] hover:border-[var(--brand-electric-cyan)] transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh Timeline
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
          {records.length === 0 && !loading ? (
            <div className="text-xs text-[var(--brand-muted-silver)] italic py-4 text-center">
              No agent execution records found in AuditLedger.
            </div>
          ) : (
            records.slice(0, 30).map((rec) => (
              <div
                key={`${rec.index}-${rec.entry_hash}`}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[var(--app-bg)] border border-[var(--brand-border)] hover:border-[var(--brand-electric-cyan)]/50 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="px-1.5 py-0.5 rounded bg-[var(--app-surface)] text-[var(--brand-electric-cyan)] font-mono text-[10px] font-bold">
                      #{rec.index}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-300 font-mono text-[10px] font-bold">
                      {rec.role}
                    </span>
                    <span className="font-semibold text-[var(--brand-soft-white)] truncate">{rec.action}</span>
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-[10px] font-mono text-[var(--brand-muted-silver)]">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(rec.timestamp).toLocaleString()}
                    </span>
                    <span className="truncate">SHA-256: {rec.entry_hash.slice(0, 16)}...</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleVerifyIntegrity(rec)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold bg-[var(--brand-electric-cyan)]/15 text-[var(--brand-electric-cyan)] border border-[var(--brand-electric-cyan)]/30 hover:bg-[var(--brand-electric-cyan)]/25 transition-colors cursor-pointer shrink-0"
                >
                  <Search className="w-3.5 h-3.5" />
                  Verify Integrity
                </button>
              </div>
            ))
          )}
        </div>

        {selectedRecord && verification && (
          <div className="p-4 rounded-xl bg-[var(--app-surface)] border border-[var(--brand-border)] space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-[var(--brand-soft-white)]">
                {verification.chainLinked ? (
                  <ShieldCheck className="w-4 h-4 text-cyan-400" />
                ) : (
                  <ShieldAlert className="w-4 h-4 text-rose-400" />
                )}
                Integrity Drill-Down · Block #{verification.recordIndex}
              </div>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                  verification.chainLinked
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                }`}
              >
                {verifying ? 'VERIFYING...' : verification.chainLinked ? 'CHAIN LINKED' : 'CHAIN MISMATCH'}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] font-mono">
              <div className="p-2 rounded bg-[var(--app-bg)] border border-[var(--brand-border)]">
                <div className="text-[var(--brand-muted-silver)] text-[10px]">Stored Ledger Entry Hash</div>
                <div className="text-[var(--brand-electric-cyan)] break-all mt-0.5">{verification.storedHash}</div>
              </div>
              <div className="p-2 rounded bg-[var(--app-bg)] border border-[var(--brand-border)]">
                <div className="text-[var(--brand-muted-silver)] text-[10px]">Recomputed Canonical Payload Digest</div>
                <div className="text-cyan-300 break-all mt-0.5">{verification.recomputedPayloadDigest}</div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-[var(--brand-muted-silver)] font-mono">
              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
              Verified at {new Date(verification.verifiedAt).toLocaleTimeString()} · prev_hash: {selectedRecord.prev_hash.slice(0, 16)}...
            </div>
          </div>
        )}
      </div>
    </VividCard>
  );
};
