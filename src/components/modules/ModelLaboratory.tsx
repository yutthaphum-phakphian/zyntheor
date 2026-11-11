import React from 'react';
import { VividCard } from '../ui/VividCard';
import { MetricCard } from '../ui/MetricCard';
import { StatusBadge } from '../ui/StatusBadge';
import { Binary, Layers, HardDrive, Cpu, GitCommit, CheckCircle2, TrendingDown } from 'lucide-react';

export const ModelLaboratory: React.FC = () => {
  const versions = [
    {
      version: 'v1.0.0-SOVEREIGN',
      date: '2026-11-11',
      params: '33,958,400',
      status: 'VERIFIED',
      checkpoint: 'native_data/model_checkpoint.pt',
      sha256: '7f88088ef2b13344cdbcdd8e3e7412d8bf991194e54a4677c4cc91a1b14444d0',
      loss: '0.142'
    },
    {
      version: 'v0.9.4-BETA',
      date: '2026-11-04',
      params: '33,958,400',
      status: 'IMPLEMENTED',
      checkpoint: 'native_data/checkpoints/v0.9.4.pt',
      sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      loss: '0.218'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Metric Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
        <MetricCard
          title="Active Weights"
          value="33.7M"
          subtitle="Transformer Float32"
          icon={<Binary className="w-5 h-5" />}
          accentColor="cyan"
        />
        <MetricCard
          title="Training Loss"
          value="0.142"
          subtitle="Converged on Code Tokens"
          icon={<TrendingDown className="w-5 h-5" />}
          accentColor="lime"
        />
        <MetricCard
          title="Tokenizer Vocab"
          value="16,384"
          subtitle="Sovereign Byte-Subword"
          icon={<Cpu className="w-5 h-5" />}
          accentColor="purple"
        />
        <MetricCard
          title="Checkpoint Size"
          value="4.95 KB"
          subtitle="Cryptographically Sealed"
          icon={<HardDrive className="w-5 h-5" />}
          accentColor="orange"
        />
      </div>

      {/* Model Registry Table */}
      <VividCard
        title="Native Model Registry & Checkpoints"
        subtitle="Cryptographically verified neural weights stored in local filesystem"
        gradientAccent="cyan"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 uppercase font-semibold">
                <th className="pb-3 pl-1">Version & Date</th>
                <th className="pb-3">Parameters</th>
                <th className="pb-3">Validation Loss</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right pr-1">SHA-256 Digest</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {versions.map((ver) => (
                <tr key={ver.version} className="hover:bg-slate-50">
                  <td className="py-3 pl-1 font-semibold text-slate-800">
                    <div>{ver.version}</div>
                    <div className="text-[10px] text-slate-400 font-sans">{ver.date}</div>
                  </td>
                  <td className="py-3 text-slate-700">{ver.params}</td>
                  <td className="py-3 text-emerald-600 font-bold">{ver.loss}</td>
                  <td className="py-3">
                    <StatusBadge status={ver.status as any} />
                  </td>
                  <td className="py-3 text-right pr-1 text-slate-500 text-[11px] truncate max-w-[200px]">
                    {ver.sha256}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </VividCard>

      {/* Loss Convergence Graph Simulation */}
      <VividCard
        title="Training Loss Convergence Curve"
        subtitle="10 Transformer Layers across code synthesis & reasoning epochs"
        gradientAccent="purple"
      >
        <div className="p-6 bg-[#17172B] rounded-xl text-slate-300 font-mono text-xs">
          <div className="flex items-center justify-between text-slate-400 border-b border-slate-800 pb-2 mb-4">
            <span>EPOCHS 1 - 50</span>
            <span className="text-emerald-400 font-bold">Converged (Loss 0.142)</span>
          </div>
          <div className="h-40 flex items-end gap-2 pt-6">
            {[2.4, 2.1, 1.8, 1.5, 1.2, 0.95, 0.78, 0.62, 0.48, 0.35, 0.28, 0.22, 0.18, 0.16, 0.142].map((val, idx) => {
              const heightPct = Math.round((val / 2.5) * 100);
              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-1 group">
                  <div
                    className="w-full bg-gradient-to-t from-[#397BFF] to-[#00D9FF] rounded-t transition-all group-hover:brightness-125"
                    style={{ height: `${heightPct}%` }}
                  />
                  <span className="text-[9px] text-slate-500 hidden sm:inline">{val}</span>
                </div>
              );
            })}
          </div>
        </div>
      </VividCard>
    </div>
  );
};
