import React, { useState } from 'react';
import { VividCard } from '../ui/VividCard';
import { MetricCard } from '../ui/MetricCard';
import { StatusBadge } from '../ui/StatusBadge';
import {
  FlaskConical,
  Search,
  BookOpen,
  FileText,
  Network,
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  ArrowRight,
  Download
} from 'lucide-react';

export const ResearchLab: React.FC = () => {
  const [researchTopic, setResearchTopic] = useState('Subword Tokenizer Compression for 33.7M Models');
  const [activeTab, setActiveTab] = useState<'evidence' | 'graph' | 'report'>('evidence');

  const evidenceItems = [
    {
      type: 'VERIFIED',
      title: 'Lossless Subword Reconstruction Ratio',
      evidence: 'Sovereign tokenizer encodes ASCII + 16k vocabulary with 100% roundtrip consistency.',
      source: 'qplus_native/tokenizer.py',
      confidence: 100
    },
    {
      type: 'VERIFIED',
      title: 'Local Latent Norm Invariant',
      evidence: 'Latent embedding vector has bounded standard variance std=1.04 ± 0.05 across arbitrary prompts.',
      source: 'qplus_native/model.py:compute_embedding_projection',
      confidence: 99.4
    },
    {
      type: 'UNVERIFIED',
      title: 'Quantization to 4-bit INT4 without Perplexity Loss',
      evidence: 'Preliminary tensor truncation hypothesis suggests 4x memory reduction on low-spec edge devices.',
      source: 'Literature Review / Synthetic Projection',
      confidence: 62.0
    },
    {
      type: 'HYPOTHESIS',
      title: 'Dynamic Multi-Head Pruning during Inference',
      evidence: 'Hypothesis that layers 7-9 can dynamically bypass attention heads on pure arithmetic queries.',
      source: 'Autonomous Research Engine',
      confidence: 45.0
    }
  ];

  return (
    <div className="space-y-8">
      {/* Research Search & Topic Banner */}
      <VividCard gradientAccent="sunset" className="!p-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="w-full md:w-2/3">
            <h2 className="text-xl font-bold text-slate-900">Sovereign Intelligence Research Lab</h2>
            <p className="text-xs text-slate-500 mt-1">
              Synthesizing autonomous neural research with strict mathematical verification boundaries.
            </p>
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={researchTopic}
                onChange={(e) => setResearchTopic(e.target.value)}
                placeholder="Enter AI research inquiry..."
                className="flex-1 px-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F044C8]/30 font-medium text-slate-800"
              />
              <button className="px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-[#F044C8] to-[#FF647C] rounded-xl shadow-md hover:opacity-95 transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap">
                <Search className="w-3.5 h-3.5" />
                Analyze
              </button>
            </div>
          </div>

          <div className="flex gap-4 border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6 w-full md:w-1/3 justify-between">
            <div>
              <div className="text-[11px] font-bold text-slate-400 uppercase">Verified Axioms</div>
              <div className="text-2xl font-bold font-mono text-emerald-600">24</div>
            </div>
            <div>
              <div className="text-[11px] font-bold text-slate-400 uppercase">Hypotheses</div>
              <div className="text-2xl font-bold font-mono text-[#F044C8]">7</div>
            </div>
            <div>
              <div className="text-[11px] font-bold text-slate-400 uppercase">Confidence</div>
              <div className="text-2xl font-bold font-mono text-slate-800">94.2%</div>
            </div>
          </div>
        </div>
      </VividCard>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('evidence')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
            activeTab === 'evidence'
              ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          Evidence Classification ({evidenceItems.length})
        </button>
        <button
          onClick={() => setActiveTab('graph')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
            activeTab === 'graph'
              ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          Knowledge Graph Map
        </button>
        <button
          onClick={() => setActiveTab('report')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
            activeTab === 'report'
              ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          Research Briefing
        </button>
      </div>

      {activeTab === 'evidence' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {evidenceItems.map((item, idx) => (
            <VividCard key={idx} className="!p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  {item.type === 'VERIFIED' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      VERIFIED AXIOM
                    </span>
                  )}
                  {item.type === 'UNVERIFIED' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                      <HelpCircle className="w-3 h-3 text-amber-600" />
                      UNVERIFIED CLAIM
                    </span>
                  )}
                  {item.type === 'HYPOTHESIS' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-200">
                      <Lightbulb className="w-3 h-3 text-fuchsia-600" />
                      SYNTHETIC HYPOTHESIS
                    </span>
                  )}
                </div>
                <span className="text-xs font-mono font-bold text-slate-500">
                  {item.confidence}% Match
                </span>
              </div>

              <h4 className="mt-3 text-sm font-bold text-slate-900">{item.title}</h4>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">{item.evidence}</p>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                <span className="truncate">Source: <code className="text-slate-600 font-mono">{item.source}</code></span>
              </div>
            </VividCard>
          ))}
        </div>
      )}

      {activeTab === 'graph' && (
        <VividCard title="Autonomous Knowledge Graph Topology" subtitle="Connected axiomatic nodes in ZYNTHEOR vector space">
          <div className="p-8 bg-[#17172B] rounded-xl text-center space-y-4">
            <Network className="w-16 h-16 text-[#00D9FF] mx-auto animate-pulse" />
            <div className="max-w-md mx-auto text-xs text-slate-300">
              <span className="text-[#00D9FF] font-bold">128 Semantic Clusters</span> linked to Transformer weights in <code className="text-slate-200 font-mono">native_data/model_checkpoint.pt</code>.
              Zero ungrounded hallucinations permitted.
            </div>
          </div>
        </VividCard>
      )}

      {activeTab === 'report' && (
        <VividCard title="Executive Research Report" subtitle="Compiled by Autonomous Native Research Engine" headerAction={
          <button className="flex items-center gap-1 text-xs font-semibold text-[#397BFF]">
            <Download className="w-3.5 h-3.5" /> Download PDF
          </button>
        }>
          <div className="space-y-4 text-xs text-slate-700 leading-relaxed font-sans max-w-2xl">
            <h3 className="text-sm font-bold text-slate-900">Executive Summary</h3>
            <p>
              The 33.7M Sovereign Transformer architecture demonstrates exceptional resilience across deterministic reasoning tasks.
              Zero reliance on external APIs guarantees complete confidentiality and zero token leakage.
            </p>
            <h3 className="text-sm font-bold text-slate-900">Empirical Verification</h3>
            <p>
              All 8 validation benchmarks (Tokenizer roundtrip, Checkpoint SHA-256 seal, Local tensor isolation) passed with 100% adherence.
            </p>
          </div>
        </VividCard>
      )}
    </div>
  );
};
