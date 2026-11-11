import React from 'react';
import { ModuleId, SystemStatusData } from '../types';
import { Menu, ShieldCheck, Terminal, RefreshCw, Languages } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface HeaderProps {
  activeModule: ModuleId;
  statusData: SystemStatusData | null;
  onToggleMobile: () => void;
  onOpenQuickTask: () => void;
  onRefreshStatus: () => void;
  isRefreshing: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeModule,
  statusData,
  onToggleMobile,
  onOpenQuickTask,
  onRefreshStatus,
  isRefreshing
}) => {
  const { t, lang, setLang } = useLanguage();

  const getModuleTitle = (mod: ModuleId): string => {
    switch (mod) {
      case 'command_center': return t('nav.command_center');
      case 'conversational_intelligence': return t('nav.conversational_intelligence');
      case 'intelligence_core': return t('nav.intelligence_core');
      case 'dev_studio': return t('nav.dev_studio');
      case 'research_lab': return t('nav.research_lab');
      case 'automation_center': return t('nav.automation_center');
      case 'knowledge_hub': return t('nav.knowledge_hub');
      case 'model_laboratory': return t('nav.model_laboratory');
      case 'experiment_center': return t('nav.experiment_center');
      case 'api_platform': return t('nav.api_platform');
      case 'marketplace': return t('nav.marketplace');
      case 'subscription_billing': return t('nav.subscription_billing');
      case 'analytics_bi': return t('nav.analytics_bi');
      case 'governance_security': return t('nav.governance_security');
      case 'user_settings': return t('nav.user_settings');
      case 'admin_console': return t('nav.admin_console');
      default: return 'ZYNTHEOR';
    }
  };

  const phase = statusData?.commercial?.currentPhase || 'COMMERCIAL_LAUNCH';
  const phaseLabel =
    phase === 'COMMERCIAL_LAUNCH'
      ? t('badge.commercial_launch')
      : phase === 'PUBLIC_BETA'
      ? t('badge.public_beta')
      : t('badge.private_beta');

  return (
    <header className="h-16 px-4 md:px-8 bg-white/80 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-30 flex items-center justify-between gap-4">
      {/* Left: Mobile Toggle & Breadcrumbs */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobile}
          className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
          aria-label="Toggle menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-sm">
          <span className="font-semibold text-slate-400 hidden sm:inline">{t('nav.ecosystem')}</span>
          <span className="text-slate-300 hidden sm:inline">/</span>
          <h1 className="font-bold text-slate-900 text-base md:text-lg tracking-tight whitespace-nowrap">
            {getModuleTitle(activeModule)}
          </h1>
        </div>
      </div>

      {/* Right: Actions, Language Toggle, Sovereign Indicator & Quick Task CTA */}
      <div className="flex items-center gap-3">
        {/* Multilingual Selector Toggle (TH / EN) */}
        <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200/80 text-xs font-bold">
          <button
            onClick={() => setLang('th')}
            className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
              lang === 'th'
                ? 'bg-white text-[#397BFF] shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            TH
          </button>
          <button
            onClick={() => setLang('en')}
            className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
              lang === 'en'
                ? 'bg-white text-[#397BFF] shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            EN
          </button>
        </div>

        {/* Verification Status Badge */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-xl bg-emerald-50 border border-emerald-200/60 text-xs font-semibold text-emerald-700">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>{t('badge.sovereign')}</span>
          <span className="text-emerald-400 font-normal">·</span>
          <span className="font-mono text-[11px] text-emerald-800">8/8 Verified</span>
        </div>

        {/* Phase Indicator */}
        <div className="hidden sm:flex items-center px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium border border-slate-200/80 whitespace-nowrap">
          {phaseLabel}
        </div>

        {/* Manual Refresh */}
        <button
          onClick={onRefreshStatus}
          disabled={isRefreshing}
          title={t('btn.refresh')}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors border border-slate-200/70"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#397BFF]' : ''}`} />
        </button>

        {/* Primary Action Button */}
        <button
          onClick={onOpenQuickTask}
          className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-white vivid-gradient-brand rounded-xl shadow-md shadow-blue-500/20 hover:opacity-95 transition-all whitespace-nowrap cursor-pointer"
        >
          <Terminal className="w-4 h-4" />
          <span className="hidden sm:inline">{t('btn.run_agent')}</span>
          <span className="sm:hidden">{t('btn.run')}</span>
        </button>
      </div>
    </header>
  );
};
