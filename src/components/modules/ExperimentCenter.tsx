import React, { useState } from 'react';
import { VividCard } from '../ui/VividCard';
import { MetricCard } from '../ui/MetricCard';
import { StatusBadge } from '../ui/StatusBadge';
import { EvolutionRecord } from '../../types';
import {
  Microscope,
  Play,
  TrendingUp,
  RefreshCw,
  CheckCircle2,
  Cpu,
  Brain,
  ShieldCheck,
  Zap,
  ArrowRight
} from 'lucide-react';

export const ExperimentCenter: React.FC = () => {
  const [isEvolving, setIsEvolving] = useState(false);
  const [currentEvolution, setCurrentEvolution] = useState<EvolutionRecord | null>(null);
  const [selectedDomain, setSelectedDomain] = useState('algorithm_resilience');

  const handleRunSelfEvolution = async () => {
    setIsEvolving(true);
    try {
      const res = await fetch('/api/self-evolve/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain: selectedDomain })
      });
      const data = await res.json();
      if (data.success) {
        setCurrentEvolution(data.evolution);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsEvolving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Self-Evolution Hero Card */}
      <VividCard
        gradientAccent="cyan"
        className="!p-8"
        headerAction={
          <div className="flex items-center gap-2">
            <select
              value={selectedDomain}
              onChange={(e) => setSelectedDomain(e.target.value)}
              className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-medium text-slate-700"
            >
              <option value="algorithm_resilience">Domain: Algorithm Resilience</option>
              <option value="token_optimization">Domain: Tokenizer Optimization</option>
              <option value="cache_concurrency">Domain: Concurrency & Cache Safety</option>
            </select>
            <button
              onClick={handleRunSelfEvolution}
              disabled={isEvolving}
              className="flex items-center gap-2 px-5 py-2 text-xs font-bold text-white vivid-gradient-brand rounded-xl shadow-md hover:opacity-95 transition-all cursor-pointer disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              {isEvolving ? 'Running 5-Stage Evolution...' : 'Trigger Self-Evolution Loop'}
            </button>
          </div>
        }
      >
        <div className="max-w-2xl">
          <div className="text-[11px] font-bold text-[var(--brand-cosmic-violet)] uppercase tracking-wider">
            ZYNTHEOR Q+ Autonomic Engine
          </div>
          <h2 className="text-xl md:text-2xl font-black text-slate-900 mt-1">
            Self-Evolving Native Intelligence Loop
          </h2>
          <p className="text-xs text-slate-600 mt-2 leading-relaxed">
            "Learn from the world. Improve one's own architecture, tokenizer, weights, and pipeline.
            Prove improvement with empirical before-and-after evidence. Never wait for human prompts alone."
          </p>
        </div>

        {/* 5-Stage Visualizer */}
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 mt-6">
          {[
            { step: '1. LEARN', desc: 'Harvests execution failures & logs', color: 'from-[var(--brand-electric-cyan)] to-[var(--brand-cosmic-violet)]' },
            { step: '2. ANALYZE', desc: 'Identifies cognitive bottlenecks', color: 'from-[var(--brand-cosmic-violet)] to-[var(--brand-cosmic-violet)]' },
            { step: '3. SELF-DEVELOP', desc: 'Synthesizes code & weight deltas', color: 'from-[var(--brand-cosmic-violet)] to-[var(--brand-cosmic-violet)]' },
            { step: '4. EVALUATE', desc: 'Executes before vs after benchmarks', color: 'from-[var(--brand-cosmic-violet)] to-[var(--brand-coral-bright)]' },
            { step: '5. IMPROVE', desc: 'Commits verified capability delta', color: 'from-[#A3E635] to-[var(--brand-electric-cyan)]' }
          ].map((s, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <div className={`text-xs font-black bg-gradient-to-r ${s.color} bg-clip-text text-transparent`}>
                {s.step}
              </div>
              <div className="text-[11px] text-slate-500 leading-tight">{s.desc}</div>
            </div>
          ))}
        </div>
      </VividCard>

      {/* Evolution Result Display */}
      {currentEvolution && (
        <VividCard
          title={`Evolution Record: ${currentEvolution.cycle_id}`}
          subtitle={`Empirical verification in domain '${currentEvolution.domain}'`}
          gradientAccent="energy"
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between p-4 bg-cyan-50 border border-cyan-200/60 rounded-xl">
              <div>
                <span className="text-xs font-semibold text-cyan-800">Capability Benchmark Delta</span>
                <div className="text-2xl font-black font-mono text-cyan-600">
                  +{currentEvolution.improvement_pct}% Improvement
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-500">Benchmark Score:</span>
                <div className="font-mono text-sm font-bold text-slate-700">
                  {currentEvolution.score_before}% → <span className="text-cyan-600">{currentEvolution.score_after}%</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              {currentEvolution.stages.map((st, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-slate-50 border border-slate-200/50 text-xs flex items-start gap-3">
                  <span className="font-mono font-bold text-[var(--brand-cosmic-violet)] shrink-0">{st.stage}</span>
                  <div className="flex-1">
                    <div className="text-slate-800">{st.action}</div>
                    {st.findings && <div className="text-slate-500 text-[11px] mt-0.5">{st.findings}</div>}
                    {st.evidence && <div className="text-cyan-700 font-bold text-[11px] mt-0.5">{st.evidence}</div>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </VividCard>
      )}
    </div>
  );
};
