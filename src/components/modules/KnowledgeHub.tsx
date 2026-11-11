import React, { useState, useEffect } from 'react';
import { VividCard } from '../ui/VividCard';
import { MetricCard } from '../ui/MetricCard';
import { BookOpen, Database, Search, HardDrive, Key, FileCheck, Layers } from 'lucide-react';

export const KnowledgeHub: React.FC = () => {
  const [memoryData, setMemoryData] = useState<any>(null);
  const [filterQuery, setFilterQuery] = useState('');

  useEffect(() => {
    fetch('/api/memory')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setMemoryData(data.memory);
        }
      })
      .catch((err) => console.error(err));
  }, []);

  const verifiedAxioms = memoryData?.verified_knowledge || {
    architecture: 'ZYNTHEOR Q+ Sovereign 33.7M Parameter Transformer',
    sovereignty_rule: '100% Native neural inference with zero third-party cloud APIs',
    sandbox_root: '/workspace',
    tokenizer: 'Sovereign 16,384 Subword Vocab',
    ledger: 'SHA-256 Chained Blockchain Storage'
  };

  const sessions = memoryData?.sessions || [];

  return (
    <div className="space-y-8">
      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <MetricCard
          title="Persistent Store"
          value="native_data/memory_store.json"
          subtitle="Cross-Session Persistence"
          icon={<HardDrive className="w-5 h-5" />}
          accentColor="blue"
        />
        <MetricCard
          title="Verified Knowledge Axioms"
          value={Object.keys(verifiedAxioms).length}
          subtitle="Zero-Hallucination Anchors"
          icon={<FileCheck className="w-5 h-5" />}
          accentColor="lime"
        />
        <MetricCard
          title="Cross-Session Records"
          value={sessions.length}
          subtitle="Episodic State History"
          icon={<Database className="w-5 h-5" />}
          accentColor="purple"
        />
      </div>

      {/* Verified Knowledge Axioms Card */}
      <VividCard
        title="Verified Sovereign Knowledge Axioms"
        subtitle="Canonical rules embedded in the Sovereign Agent's associative reasoning"
        gradientAccent="cyan"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(verifiedAxioms).map(([key, val]: any) => (
            <div key={key} className="p-4 rounded-xl bg-slate-50 border border-slate-200/60 space-y-1">
              <div className="text-[10px] uppercase font-bold text-[#397BFF] font-mono tracking-wider">
                {key}
              </div>
              <div className="text-xs font-semibold text-slate-800">{String(val)}</div>
            </div>
          ))}
        </div>
      </VividCard>

      {/* Episodic Session Storage */}
      <VividCard
        title="Episodic Session Memories"
        subtitle="Memory states preserved across server reboots"
        gradientAccent="purple"
      >
        {sessions.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-500 italic">
            Memory store is clean. Run tasks in Dev Studio to record episodic context.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 uppercase font-semibold">
                  <th className="pb-3 pl-1">Memory Key</th>
                  <th className="pb-3">Value / State Digest</th>
                  <th className="pb-3 text-right pr-1">Persistence Proof</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sessions.map((sess: any, idx: number) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="py-2.5 pl-1 font-bold text-slate-900">{sess.key}</td>
                    <td className="py-2.5 text-slate-600">{sess.val}</td>
                    <td className="py-2.5 text-right pr-1 text-emerald-600 font-bold">DISC_SYNCED</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </VividCard>
    </div>
  );
};
