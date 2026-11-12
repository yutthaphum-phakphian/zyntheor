import React, { useState } from 'react';
import { VividCard } from '../ui/VividCard';
import { MetricCard } from '../ui/MetricCard';
import { SystemStatusData } from '../../types';
import { CreditCard, Check, ShieldCheck, DollarSign, Zap, ArrowRight } from 'lucide-react';

interface SubscriptionBillingProps {
  statusData: SystemStatusData | null;
  onRefresh: () => void;
}

export const SubscriptionBilling: React.FC<SubscriptionBillingProps> = ({ statusData, onRefresh }) => {
  const commercial = statusData?.commercial;
  const currentPlan = commercial?.activePlanId || 'tier_pro';
  const currentPhase = commercial?.currentPhase || 'COMMERCIAL_LAUNCH';
  const [switching, setSwitching] = useState(false);

  const plans = [
    {
      id: 'tier_free',
      name: 'Private Beta (Developer)',
      price: '$0',
      period: 'Forever free',
      desc: 'Ideal for single developers exploring sovereign offline intelligence.',
      features: [
        'Single-tenant Sandbox (/workspace)',
        '33.7M Native Neural Model',
        'SHA-256 Audit Ledger',
        'Standard Tokenizer'
      ]
    },
    {
      id: 'tier_pro',
      name: 'Public Beta (Professional)',
      price: '$79',
      period: 'per month',
      desc: 'Full 4-role multi-agent automation with self-evolving intelligence loop.',
      popular: true,
      features: [
        '4-Role Multi-Agent Automation',
        'Self-Evolving Loop (Automated Evaluator)',
        'Unlimited File Inspect & Execution',
        'Persistent Cross-Session Memory',
        'Priority Local Execution Gateway'
      ]
    },
    {
      id: 'tier_team',
      name: 'Commercial Enterprise (Sovereign Core)',
      price: '$299',
      period: 'per month',
      desc: 'Air-gapped deployment mode, hardware encryption & multi-tenant isolation.',
      features: [
        'Multi-tenant Virtual Isolation',
        'Hardware Checkpoint Encryption',
        'Custom Architecture Fine-Tuning Delta',
        'Air-Gapped Sovereign Deployment Mode',
        'Cryptographic Proof Audit Verification'
      ]
    }
  ];

  const handleSelectPlan = async (planId: string) => {
    setSwitching(true);
    try {
      await fetch('/api/commercial/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId })
      });
      onRefresh();
    } catch (err) {
      console.error(err);
    } finally {
      setSwitching(false);
    }
  };

  const handleSelectPhase = async (phase: string) => {
    try {
      await fetch('/api/commercial/phase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phase })
      });
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      {/* Launch Phase Selector Header */}
      <VividCard gradientAccent="sunset" className="!p-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-bold text-[#FF9B42] uppercase tracking-wider">
              ZYNTHEOR Commercial Roadmap
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-1">
              Sovereign Business Engine & Launch Phases
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              "Build to Use. Test with Users. Improve with Evidence. Scale for Revenue."
            </p>
          </div>

          <div className="flex items-center gap-1.5 p-1.5 bg-slate-100 rounded-xl">
            {(['PRIVATE_BETA', 'PUBLIC_BETA', 'COMMERCIAL_LAUNCH'] as const).map((phase) => (
              <button
                key={phase}
                onClick={() => handleSelectPhase(phase)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  currentPhase === phase
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {phase === 'PRIVATE_BETA' ? '1. Private Beta' : phase === 'PUBLIC_BETA' ? '2. Public Beta' : '3. Commercial Launch'}
              </button>
            ))}
          </div>
        </div>
      </VividCard>

      {/* Economics Breakdown Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <MetricCard
          title="Cloud API Dependency"
          value="$0.00"
          subtitle="Zero External Token Cost"
          icon={<DollarSign className="w-5 h-5" />}
          accentColor="lime"
          trend={{ value: '100% Margin Retention', isPositive: true }}
        />
        <MetricCard
          title="Gross Margin"
          value={commercial ? `${commercial.grossMarginPct}%` : '99.2%'}
          subtitle="Revenue minus Local Compute"
          icon={<Zap className="w-5 h-5" />}
          accentColor="cyan"
          trend={{ value: '+1.4% vs Cloud AI', isPositive: true }}
        />
        <MetricCard
          title="Monthly Recurring Revenue"
          value={`$${commercial?.simulatedRevenueUsd.toFixed(2) || '4,990.00'}`}
          subtitle="Active Enterprise Pilot Cohort"
          icon={<CreditCard className="w-5 h-5" />}
          accentColor="purple"
        />
      </div>

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => {
          const isActive = currentPlan === plan.id;
          return (
            <div
              key={plan.id}
              className={`rounded-2xl p-6 transition-all duration-200 flex flex-col justify-between ${
                isActive
                  ? 'bg-white border-2 border-[#397BFF] shadow-lg shadow-blue-500/10'
                  : 'bg-white border border-slate-200/80 shadow-sm'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 text-base">{plan.name}</h3>
                  {plan.popular && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-[#397BFF]">
                      MOST POPULAR
                    </span>
                  )}
                </div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-slate-900 font-mono">{plan.price}</span>
                  <span className="text-xs text-slate-500">{plan.period}</span>
                </div>
                <p className="mt-2 text-xs text-slate-500">{plan.desc}</p>

                <div className="mt-6 space-y-2.5 border-t border-slate-100 pt-4">
                  {plan.features.map((feat, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs text-slate-700">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => handleSelectPlan(plan.id)}
                disabled={isActive || switching}
                className={`mt-8 w-full py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-slate-100 text-slate-500 cursor-default'
                    : 'bg-slate-900 hover:bg-slate-800 text-white'
                }`}
              >
                {isActive ? 'Current Active Tier' : 'Switch to Tier'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
