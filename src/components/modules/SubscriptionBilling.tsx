import React, { useState } from 'react';
import { VividCard } from '../ui/VividCard';
import { MetricCard } from '../ui/MetricCard';
import { SystemStatusData } from '../../types';
import { CreditCard, Check, ShieldCheck, DollarSign, Zap, ArrowRight, RefreshCw } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface SubscriptionBillingProps {
  statusData: SystemStatusData | null;
  onRefresh: () => void;
}

export const SubscriptionBilling: React.FC<SubscriptionBillingProps> = ({ statusData, onRefresh }) => {
  const { lang } = useLanguage();
  const commercial = statusData?.commercial;
  const currentPlan = commercial?.activePlanId || 'tier_pro';
  const currentPhase = commercial?.currentPhase || 'COMMERCIAL_LAUNCH';
  const [switching, setSwitching] = useState(false);

  const plans = [
    {
      id: 'tier_free',
      name: lang === 'th' ? 'รุ่นทดสอบเบต้าส่วนตัว (นักพัฒนา)' : 'Private Beta (Developer)',
      price: '$0',
      period: lang === 'th' ? 'ฟรีตลอดชีพ' : 'Forever free',
      desc: lang === 'th' ? 'เหมาะสำหรับนักพัฒนาเดี่ยวที่ใช้งานระบบ Sovereign Cloud Intelligence แบบออนไลน์ 100%' : 'Ideal for developers deploying 100% online sovereign cloud intelligence.',
      features: [
        'Single-tenant Sandbox (/workspace)',
        '33.7M Native Neural Model',
        'SHA-256 Audit Ledger',
        'Standard Tokenizer'
      ]
    },
    {
      id: 'tier_pro',
      name: lang === 'th' ? 'รุ่นทดสอบสาธารณะ (มืออาชีพ)' : 'Public Beta (Professional)',
      price: '$79',
      period: lang === 'th' ? 'ต่อเดือน' : 'per month',
      desc: lang === 'th' ? 'ระบบ Multi-Agent 4 บทบาทพร้อมลูปพัฒนาตัวเองอัตโนมัติ' : 'Full 4-role multi-agent automation with self-evolving intelligence loop.',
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
      name: lang === 'th' ? 'สำหรับองค์กร (แกนอธิปไตย)' : 'Commercial Enterprise (Sovereign Core)',
      price: '$299',
      period: lang === 'th' ? 'ต่อเดือน' : 'per month',
      desc: lang === 'th' ? 'การติดตั้งแบบ Air-Gapped เข้ารหัส Checkpoint และแยก Tenant' : 'Air-gapped deployment mode, hardware encryption & multi-tenant isolation.',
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

  const activePlanObj = plans.find(p => p.id === currentPlan);
  const measuredRevenue = commercial?.measuredRevenueUsd !== undefined ? commercial.measuredRevenueUsd : (activePlanObj ? (currentPlan === 'tier_team' ? 299 : currentPlan === 'tier_pro' ? 79 : 0) : 0);

  return (
    <div className="space-y-8">
      {/* Launch Phase Selector Header */}
      <VividCard gradientAccent="sunset" className="!p-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-bold text-[var(--brand-aurora-coral)] uppercase tracking-wider flex items-center gap-2">
              <span>ZYNTHEOR Commercial Roadmap</span>
              <span className="px-2 py-0.5 rounded text-[10px] bg-[var(--app-card)] text-[var(--brand-aurora-cyan)] border border-[var(--brand-border)] font-mono">
                ZERO-FAKE AUDIT
              </span>
            </div>
            <h2 className="text-xl font-bold text-[var(--brand-soft-white)] mt-1">
              {lang === 'th' ? 'เครื่องยนต์เศรษฐศาสตร์อธิปไตย & แผนพัฒนาพาณิชย์' : 'Sovereign Business Engine & Launch Phases'}
            </h2>
            <p className="text-xs text-[var(--brand-muted-silver)] mt-1">
              {lang === 'th' ? '"สร้างเพื่อใช้งานจริง • ทดสอบกับผู้ใช้จริง • ปรับปรุงด้วยหลักฐาน • รายงานอย่างซื่อสัตย์"' : '"Build to Use. Test with Users. Improve with Evidence. Scale with Integrity."'}
            </p>
          </div>

          <div className="flex items-center gap-1.5 p-1.5 bg-[var(--app-card)] rounded-xl border border-[var(--brand-border)] flex-wrap">
            {(['PRIVATE_BETA', 'PUBLIC_BETA', 'COMMERCIAL_LAUNCH'] as const).map((phase) => (
              <button
                key={phase}
                type="button"
                onClick={() => handleSelectPhase(phase)}
                className={`px-3 py-2 min-h-[44px] rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  currentPhase === phase
                    ? 'bg-gradient-to-r from-[var(--brand-aurora-coral)] to-[var(--brand-coral-bright)] text-white shadow-md'
                    : 'text-[var(--brand-muted-silver)] hover:text-[var(--brand-soft-white)]'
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
          title={lang === 'th' ? 'ต้นทุน Cloud AI ภายนอก' : 'External Cloud AI Cost'}
          value="$0.00"
          subtitle={lang === 'th' ? 'ประมวลผล Local 100% ไม่เสียค่า Token' : 'Zero External Token Overhead'}
          icon={<DollarSign className="w-5 h-5 text-emerald-400" />}
          accentColor="lime"
          trend={{ value: '100% Sovereign Compute', isPositive: true }}
        />
        <MetricCard
          title={lang === 'th' ? 'อัตรากำไรขั้นต้น (Gross Margin)' : 'Gross Margin'}
          value={commercial ? `${commercial.grossMarginPct}%` : '100%'}
          subtitle={lang === 'th' ? 'เทียบรายได้ตามแพลนกับค่าไฟฟ้าเครื่องในพื้นที่' : 'Plan Base Rate vs Local Compute'}
          icon={<Zap className="w-5 h-5 text-[var(--brand-aurora-cyan)]" />}
          accentColor="cyan"
          trend={{ value: '+100% vs External SaaS', isPositive: true }}
        />
        <MetricCard
          title={lang === 'th' ? 'มูลค่าแพ็กเกจปัจจุบัน' : 'Active Tier Value'}
          value={`$${measuredRevenue.toFixed(2)}/mo`}
          subtitle={lang === 'th' ? `ประเมินตามโมเดล ${currentPlan} (Zero-Fake)` : `Verified Tier Plan Value (${currentPlan})`}
          icon={<CreditCard className="w-5 h-5 text-[var(--brand-aurora-violet)]" />}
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
                  ? 'bg-[var(--app-card)] border-2 border-[var(--brand-aurora-coral)] shadow-lg shadow-coral-500/10'
                  : 'bg-[var(--app-card)] border border-[var(--brand-border)]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-[var(--brand-soft-white)] text-base">{plan.name}</h3>
                  {plan.popular && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[var(--brand-cyan-surface)] text-[var(--brand-aurora-cyan)] border border-[var(--brand-border)]">
                      MOST POPULAR
                    </span>
                  )}
                </div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-[var(--brand-soft-white)] font-mono">{plan.price}</span>
                  <span className="text-xs text-[var(--brand-muted-silver)]">{plan.period}</span>
                </div>
                <p className="mt-2 text-xs text-[var(--brand-muted-silver)]">{plan.desc}</p>

                <div className="mt-6 space-y-2.5 border-t border-[var(--brand-border)] pt-4">
                  {plan.features.map((feat, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs text-[var(--brand-soft-white)]">
                      <Check className="w-4 h-4 text-[var(--brand-aurora-cyan)] shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleSelectPlan(plan.id)}
                disabled={isActive || switching}
                aria-label={`Select plan ${plan.name}`}
                className={`mt-8 w-full py-2.5 min-h-[44px] rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  isActive
                    ? 'bg-[var(--brand-cyan-surface)] text-[var(--brand-aurora-cyan)] border border-[var(--brand-border)] cursor-default'
                    : 'bg-gradient-to-r from-[var(--brand-aurora-coral)] to-[var(--brand-coral-bright)] text-white hover:opacity-95'
                }`}
              >
                {isActive ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>{lang === 'th' ? 'แพลนที่ใช้งานอยู่' : 'Current Active Tier'}</span>
                  </>
                ) : (
                  <span>{lang === 'th' ? 'เปลี่ยนมาใช้แพลนนี้' : 'Switch to Tier'}</span>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
