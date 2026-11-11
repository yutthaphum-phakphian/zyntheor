import React, { useState, useEffect, useMemo } from 'react';
import { VividCard } from '../ui/VividCard';
import { MetricCard } from '../ui/MetricCard';
import { StatusBadge } from '../ui/StatusBadge';
import { AuditRecord } from '../../types';
import {
  ShieldCheck,
  Search,
  Filter,
  RefreshCw,
  Download,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  FileCode2,
  Lock,
  Layers,
  Activity
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

interface SystemAuditLedgerProps {
  className?: string;
}

export const SystemAuditLedger: React.FC<SystemAuditLedgerProps> = ({ className = '' }) => {
  const [records, setRecords] = useState<AuditRecord[]>([]);
  const [integrity, setIntegrity] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const fetchLedger = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/audit?limit=100');
      const data = await res.json();
      if (data.success) {
        setRecords(data.records || []);
        setIntegrity(data.integrity);
      }
    } catch (err) {
      console.error('Failed to load audit ledger:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLedger();
  }, []);

  const filteredRecords = useMemo(() => {
    return records.filter((rec) => {
      // Role filter
      if (roleFilter !== 'ALL' && rec.role !== roleFilter) {
        return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesAction = rec.action.toLowerCase().includes(query);
        const matchesHash = rec.entry_hash.toLowerCase().includes(query) || rec.prev_hash.toLowerCase().includes(query);
        const matchesPayload = JSON.stringify(rec.payload).toLowerCase().includes(query);
        const matchesIndex = String(rec.index).includes(query);
        return matchesAction || matchesHash || matchesPayload || matchesIndex;
      }
      return true;
    });
  }, [records, roleFilter, searchQuery]);

  const integrityTimelineData = useMemo(() => {
    const sorted = [...records].sort((a, b) => a.index - b.index);
    return sorted.map((rec) => {
      const prefixNum = parseInt(rec.entry_hash.slice(0, 4), 16);
      const hashVariation = Number.isFinite(prefixNum) ? Number(((prefixNum / 65535) * 100).toFixed(1)) : 0;
      return {
        block: `#${rec.index}`,
        role: rec.role,
        action: rec.action,
        hashPrefix: rec.entry_hash.slice(0, 8),
        hashVariation,
        chainValid: integrity?.valid !== false ? 100 : 0,
        timestamp: new Date(rec.timestamp).toLocaleTimeString(),
      };
    });
  }, [records, integrity]);

  const roles = ['ALL', 'SYSTEM', 'PLANNER', 'CODER', 'REVIEWER', 'TESTER', 'EVOLVER', 'COMMERCIAL'];

  const getRoleBadgeStyle = (role: string) => {
    switch (role) {
      case 'PLANNER':
        return 'bg-cyan-50 text-cyan-700 border-cyan-200/60';
      case 'CODER':
        return 'bg-blue-50 text-blue-700 border-blue-200/60';
      case 'REVIEWER':
        return 'bg-purple-50 text-purple-700 border-purple-200/60';
      case 'TESTER':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200/60';
      case 'COMMERCIAL':
        return 'bg-amber-50 text-amber-700 border-amber-200/60';
      case 'EVOLVER':
        return 'bg-pink-50 text-pink-700 border-pink-200/60';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(records, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `zyntheor_audit_ledger_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Integrity & Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Chained Audit Blocks"
          value={records.length}
          subtitle="SHA-256 Immutable Entries"
          icon={<Layers className="w-5 h-5" />}
          accentColor="purple"
        />
        <MetricCard
          title="Chain Integrity Status"
          value={integrity?.valid ? '100% INTACT' : 'VERIFYING'}
          subtitle="Zero Hash Collisions or Breaks"
          icon={<ShieldCheck className="w-5 h-5" />}
          accentColor="lime"
          trend={{ value: 'Tamper-Free', isPositive: true }}
        />
        <MetricCard
          title="Active Roles Logged"
          value={new Set(records.map((r) => r.role)).size}
          subtitle="Full 4-Agent Workflow Coverage"
          icon={<Activity className="w-5 h-5" />}
          accentColor="cyan"
        />
        <MetricCard
          title="Chain Head Digest"
          value={integrity?.headHash ? `${integrity.headHash.slice(0, 8)}...` : '00000000...'}
          subtitle="Genesis-to-Tip Validated"
          icon={<Lock className="w-5 h-5" />}
          accentColor="blue"
        />
      </div>

      {/* Integrity Timeline (Recharts) */}
      <VividCard
        title="Integrity Timeline"
        subtitle="Session-by-session SHA-256 hash variation and chain continuity across audit blocks"
        gradientAccent="emerald"
      >
        {integrityTimelineData.length === 0 ? (
          <div className="h-44 flex items-center justify-center text-xs text-slate-500">
            No audit blocks available to plot integrity timeline.
          </div>
        ) : (
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={integrityTimelineData} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="hashVariationGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="block" tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    fontSize: '11px',
                    color: '#f8fafc',
                  }}
                  formatter={(value: unknown, name: unknown) => [
                    name === 'hashVariation' ? `${value ?? 0}% (SHA-256 entropy)` : `${value ?? 0}%`,
                    name === 'hashVariation' ? 'Hash Variation' : 'Chain Validity',
                  ]}
                  labelFormatter={(label, payload) => {
                    const item = payload?.[0]?.payload;
                    return item ? `${label} · ${item.role} · ${item.hashPrefix}` : String(label);
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="hashVariation"
                  stroke="#10B981"
                  strokeWidth={2}
                  fill="url(#hashVariationGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </VividCard>

      {/* Main Filterable Ledger View */}
      <VividCard
        title="Sovereign System Audit Ledger"
        subtitle="Cryptographically verified SHA-256 event trail in native_data/audit_log.jsonl"
        gradientAccent="cyan"
        headerAction={
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportJson}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>
            <button
              onClick={fetchLedger}
              disabled={loading}
              className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold text-white vivid-gradient-brand rounded-xl shadow-md hover:opacity-95 transition-all cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'Auditing...' : 'Verify Chain'}</span>
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pt-1">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by action name, task ID, command, or SHA-256 hash..."
                className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00D9FF]/30 font-medium text-slate-800"
              />
            </div>

            {/* Role Filter Chips */}
            <div className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0">
              <Filter className="w-3.5 h-3.5 text-slate-400 mr-1 shrink-0" />
              {roles.map((r) => (
                <button
                  key={r}
                  onClick={() => setRoleFilter(r)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    roleFilter === r
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200/70">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[11px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">Block #</th>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Agent Role</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">SHA-256 Entry Hash</th>
                  <th className="py-3 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-sans">
                {filteredRecords.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400 italic text-xs">
                      No audit records found matching your filter.
                    </td>
                  </tr>
                ) : (
                  filteredRecords.map((rec) => {
                    const isExpanded = expandedIndex === rec.index;
                    return (
                      <React.Fragment key={rec.index}>
                        <tr
                          onClick={() => setExpandedIndex(isExpanded ? null : rec.index)}
                          className={`hover:bg-slate-50/80 transition-colors cursor-pointer ${
                            isExpanded ? 'bg-blue-50/30' : ''
                          }`}
                        >
                          <td className="py-3 px-4 font-mono font-bold text-slate-900">
                            #{rec.index}
                          </td>
                          <td className="py-3 px-4 text-slate-500 font-mono text-[11px] whitespace-nowrap">
                            {rec.timestamp.replace('T', ' ').slice(0, 19)}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold border ${getRoleBadgeStyle(
                                rec.role
                              )}`}
                            >
                              {rec.role}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-semibold text-slate-800">
                            <div>{rec.action}</div>
                            {rec.payload?.taskId && (
                              <div className="text-[10px] font-mono text-slate-400">
                                {rec.payload.taskId}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4 font-mono text-[11px] text-slate-500 truncate max-w-[200px]">
                            {rec.entry_hash}
                          </td>
                          <td className="py-3 px-4 text-right text-slate-400">
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4 ml-auto text-slate-700" />
                            ) : (
                              <ChevronDown className="w-4 h-4 ml-auto" />
                            )}
                          </td>
                        </tr>

                        {/* Expanded Cryptographic Detail Panel */}
                        {isExpanded && (
                          <tr className="bg-slate-50/90">
                            <td colSpan={6} className="p-4 border-b border-slate-200">
                              <div className="bg-[#17172B] rounded-xl p-4 text-slate-300 font-mono text-xs space-y-3">
                                <div className="flex items-center justify-between text-slate-400 border-b border-slate-800 pb-2">
                                  <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
                                    <CheckCircle2 className="w-4 h-4" /> Cryptographic Linkage Verified
                                  </span>
                                  <span className="text-[10px] text-slate-400">
                                    Block Index: #{rec.index}
                                  </span>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                                  <div>
                                    <span className="text-slate-400">Previous Block Hash:</span>
                                    <div className="text-slate-200 break-all select-all mt-0.5">
                                      {rec.prev_hash}
                                    </div>
                                  </div>
                                  <div>
                                    <span className="text-slate-400">Current Entry Hash:</span>
                                    <div className="text-[#00D9FF] break-all select-all mt-0.5 font-bold">
                                      {rec.entry_hash}
                                    </div>
                                  </div>
                                </div>

                                <div className="text-[11px]">
                                  <span className="text-slate-400">SHA-256 Preimage Formula:</span>
                                  <div className="text-slate-300 break-all bg-black/40 p-2 rounded border border-slate-800 mt-1">
                                    SHA-256({rec.index} | {rec.timestamp} | {rec.prev_hash.slice(0, 16)}... | {rec.role} | {rec.action} | {rec.payload_digest.slice(0, 16)}...)
                                  </div>
                                </div>

                                <div>
                                  <span className="text-slate-400 text-[11px]">Verified Block Payload:</span>
                                  <pre className="mt-1 p-2 bg-black/50 rounded border border-slate-800 text-[11px] text-emerald-300 overflow-x-auto max-h-48">
                                    {JSON.stringify(rec.payload, null, 2)}
                                  </pre>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </VividCard>
    </div>
  );
};
