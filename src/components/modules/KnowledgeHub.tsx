import React, { useState, useEffect } from 'react';
import { VividCard } from '../ui/VividCard';
import { MetricCard } from '../ui/MetricCard';
import { BookOpen, Database, Search, HardDrive, Key, FileCheck, Layers, RefreshCw } from 'lucide-react';
import { NativeMemoryController, EpisodicMemoryItem } from '../../services/NativeMemoryController';
import { useLanguage } from '../../context/LanguageContext';

export const KnowledgeHub: React.FC = () => {
  const { lang } = useLanguage();
  const [memoryData, setMemoryData] = useState<any>(null);
  const [episodicItems, setEpisodicItems] = useState<EpisodicMemoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchAllMemory = async () => {
    setIsLoading(true);
    try {
      const [memRes, episodic] = await Promise.all([
        fetch('/api/memory').then((r) => r.json()),
        NativeMemoryController.listAll()
      ]);
      if (memRes.success) {
        setMemoryData(memRes.memory);
      }
      setEpisodicItems(episodic);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllMemory();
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
            <div 
              key={key} 
              className="p-4 rounded-xl space-y-1 transition-colors"
              style={{
                backgroundColor: 'var(--app-input-bg)',
                border: '1px solid var(--app-card-border)'
              }}
            >
              <div className="text-[10px] uppercase font-bold font-mono tracking-wider" style={{ color: 'var(--app-accent)' }}>
                {key}
              </div>
              <div className="text-xs font-semibold" style={{ color: 'var(--app-text-primary)' }}>{String(val)}</div>
            </div>
          ))}
        </div>
      </VividCard>

      {/* Episodic Session Storage */}
      <VividCard
        title="Episodic Session Memories"
        subtitle="Memory states preserved across server reboots via NativeMemoryController"
        gradientAccent="purple"
        headerAction={
          <button
            onClick={fetchAllMemory}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--app-input-bg)',
              color: 'var(--app-text-primary)',
              border: '1px solid var(--app-card-border)'
            }}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} style={isLoading ? { color: 'var(--app-accent)' } : undefined} />
            <span>{lang === 'th' ? 'รีเฟรช' : 'Refresh'}</span>
          </button>
        }
      >
        {episodicItems.length === 0 && sessions.length === 0 ? (
          <div className="text-center py-8 text-xs italic" style={{ color: 'var(--app-text-secondary)' }}>
            Memory store is clean. Run tasks in Dev Studio or store memory in Governance & Security.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b uppercase font-semibold" style={{ borderColor: 'var(--app-card-border)', color: 'var(--app-text-secondary)' }}>
                  <th className="pb-3 pl-1">Memory Key</th>
                  <th className="pb-3">Category</th>
                  <th className="pb-3">Value / State Digest</th>
                  <th className="pb-3 text-right pr-1">Persistence Proof</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--app-card-border)' }}>
                {episodicItems.map((item) => (
                  <tr key={item.key} className="transition-colors hover:bg-slate-500/5">
                    <td className="py-2.5 pl-1 font-bold" style={{ color: 'var(--app-text-primary)' }}>{item.key}</td>
                    <td className="py-2.5">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold" style={{ backgroundColor: 'rgba(168, 85, 247, 0.15)', color: '#A855F7' }}>
                        {item.category}
                      </span>
                    </td>
                    <td className="py-2.5 max-w-xs truncate" style={{ color: 'var(--app-text-secondary)' }}>
                      {typeof item.value === 'object' ? JSON.stringify(item.value) : String(item.value)}
                    </td>
                    <td className="py-2.5 text-right pr-1 font-bold text-emerald-500">
                      SHA256:{item.contentDigest.slice(0, 8)}
                    </td>
                  </tr>
                ))}
                {sessions.map((sess: any, idx: number) => (
                  <tr key={`sess-${idx}`} className="transition-colors hover:bg-slate-500/5">
                    <td className="py-2.5 pl-1 font-bold" style={{ color: 'var(--app-text-primary)' }}>{sess.key}</td>
                    <td className="py-2.5">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold" style={{ backgroundColor: 'rgba(57, 123, 255, 0.15)', color: 'var(--app-accent)' }}>
                        session
                      </span>
                    </td>
                    <td className="py-2.5" style={{ color: 'var(--app-text-secondary)' }}>{sess.val}</td>
                    <td className="py-2.5 text-right pr-1 font-bold text-emerald-500">DISC_SYNCED</td>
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
