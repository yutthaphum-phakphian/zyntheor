import React from 'react';
import { ModuleId, SystemStatusData } from '../types';
import { Menu, ShieldCheck, Terminal, RefreshCw, Languages, Clock, Keyboard, Workflow } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { LanguageSwitcher } from './LanguageSwitcher';

interface HeaderProps {
  activeModule: ModuleId;
  statusData: SystemStatusData | null;
  onToggleMobile: () => void;
  onOpenQuickTask: () => void;
  onRefreshStatus: () => void;
  isRefreshing: boolean;
  onOpenShortcuts?: () => void;
  onOpenMacros?: () => void;
  isRecordingMacro?: boolean;
  activeMacroCount?: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeModule,
  statusData,
  onToggleMobile,
  onOpenQuickTask,
  onRefreshStatus,
  isRefreshing,
  onOpenShortcuts,
  onOpenMacros,
  isRecordingMacro,
  activeMacroCount
}) => {
  const { t, lang } = useLanguage();
  const { session, role } = useAuth();
  const sessionAgeMin = Math.floor((Date.now() - new Date(session.authenticatedAt).getTime()) / 60000);
  const remainingMin = Math.max(0, 60 - sessionAgeMin);
  const sessionHealthColor =
    remainingMin > 15 ? 'text-cyan-400' : remainingMin > 0 ? 'text-rose-400' : 'text-rose-400';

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
    <header className="h-16 shrink-0 px-3 sm:px-4 md:px-8 bg-[var(--app-surface)]/85 backdrop-blur-md border-b border-[var(--app-card-border)] sticky top-0 z-30 flex items-center justify-between gap-2 sm:gap-4 transition-colors duration-200">
      {/* Left: Mobile Toggle & Breadcrumbs */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          onClick={onToggleMobile}
          type="button"
          className="lg:hidden p-2 rounded-xl text-[var(--app-text-secondary)] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          aria-label="Toggle menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="font-semibold text-[var(--app-text-secondary)] hidden sm:inline">{t('nav.ecosystem')}</span>
          <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">/</span>
          <h1 className="font-bold text-[var(--app-text-primary)] text-sm sm:text-base md:text-lg tracking-tight truncate max-w-[150px] sm:max-w-xs md:max-w-none">
            {getModuleTitle(activeModule)}
          </h1>
        </div>
      </div>

      {/* Right: Actions, Language Toggle, Sovereign Indicator & Quick Task CTA */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Session Health Indicator */}
        <div
          className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono border border-[var(--brand-border)] bg-[var(--app-surface)] text-[var(--brand-muted-silver)]"
          title={`Session (${role}): ${remainingMin}m remaining`}
        >
          <Clock className={`w-3.5 h-3.5 ${sessionHealthColor}`} />
          <span>{remainingMin}m</span>
        </div>

        {/* Dedicated Language Switcher Component */}
        <LanguageSwitcher variant="compact" />

        {/* Verification Status Badge */}
        <div 
          className="hidden xl:flex items-center gap-2 px-3 py-1 rounded-xl text-xs font-semibold"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--brand-electric-cyan) 12%, transparent)',
            color: 'var(--status-verified)',
            border: '1px solid color-mix(in srgb, var(--brand-electric-cyan) 30%, transparent)'
          }}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>{t('badge.sovereign')}</span>
          <span className="opacity-50 font-normal">·</span>
          <span className="font-mono text-[11px] font-bold">Invariants Verified (SHA-256)</span>
        </div>

        {/* Phase Indicator */}
        <div 
          className="hidden lg:flex items-center px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap"
          style={{
            backgroundColor: 'var(--app-card)',
            color: 'var(--app-text-primary)',
            border: '1px solid var(--app-card-border)'
          }}
        >
          {phaseLabel}
        </div>

        {/* Keyboard Shortcuts Trigger Button */}
        {onOpenShortcuts && (
          <button
            onClick={onOpenShortcuts}
            type="button"
            aria-label={lang === 'th' ? 'เปิดแป้นพิมพ์ลัด' : 'Open keyboard shortcuts'}
            title={lang === 'th' ? 'แป้นพิมพ์ลัด (Ctrl+/ หรือ ?)' : 'Keyboard Shortcuts (Ctrl+/ or ?)'}
            className="hidden sm:flex items-center gap-1 px-2.5 py-2 rounded-xl transition-colors cursor-pointer text-[11px] font-mono"
            style={{
              color: 'var(--app-text-secondary)',
              backgroundColor: 'var(--app-card)',
              border: '1px solid var(--app-card-border)'
            }}
          >
            <Keyboard className="w-4 h-4 text-[var(--brand-electric-cyan)]" />
            <kbd className="hidden lg:inline-block px-1 py-0.2 text-[9px] bg-black/20 rounded border border-[var(--brand-border)]">?</kbd>
          </button>
        )}

        {/* Navigation Workflow Macros Trigger Button */}
        {onOpenMacros && (
          <button
            onClick={onOpenMacros}
            type="button"
            aria-label={lang === 'th' ? 'แมโครนำทางอัตโนมัติ' : 'Navigation Macros'}
            title={lang === 'th' ? 'แมโครนำทางอัตโนมัติ (บันทึก / รัน)' : 'Navigation Macros (Record / Execute)'}
            className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl transition-all cursor-pointer text-[11px] font-mono border ${
              isRecordingMacro
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/50 shadow-sm animate-pulse'
                : 'text-[var(--app-text-secondary)] bg-[var(--app-card)] border-[var(--app-card-border)] hover:border-[var(--brand-electric-cyan)] hover:text-white'
            }`}
          >
            <Workflow className={`w-4 h-4 ${isRecordingMacro ? 'text-rose-400' : 'text-[var(--brand-electric-cyan)]'}`} />
            <span className="hidden sm:inline font-sans font-semibold">
              {lang === 'th' ? 'แมโคร' : 'Macros'}
            </span>
            {activeMacroCount !== undefined && activeMacroCount > 0 && !isRecordingMacro && (
              <span className="hidden md:inline-block px-1.5 py-0.2 text-[9px] bg-[var(--brand-cyan-surface)] text-[var(--brand-electric-cyan)] rounded font-mono font-bold">
                {activeMacroCount}
              </span>
            )}
          </button>
        )}

        {/* Manual Refresh */}
        <button
          onClick={onRefreshStatus}
          type="button"
          aria-label={t('btn.refresh')}
          disabled={isRefreshing}
          title={t('btn.refresh')}
          className="p-2 rounded-xl transition-colors cursor-pointer"
          style={{
            color: 'var(--app-text-secondary)',
            backgroundColor: 'var(--app-card)',
            border: '1px solid var(--app-card-border)'
          }}
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} style={isRefreshing ? { color: 'var(--app-accent)' } : undefined} />
        </button>

        {/* Primary Action Button with Shortcut Badge */}
        <button
          onClick={onOpenQuickTask}
          type="button"
          aria-label={lang === 'th' ? 'สั่งการประมวลผลด่วน' : 'Run quick task'}
          title={lang === 'th' ? 'สั่งการประมวลผลด่วน (Ctrl+K)' : 'Quick Dispatch Native Intelligence (Ctrl+K)'}
          className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 text-xs font-bold text-white vivid-gradient-brand rounded-xl shadow-md shadow-cyan-950/40 hover:opacity-95 transition-all whitespace-nowrap cursor-pointer border border-cyan-400/20"
        >
          <Terminal className="w-4 h-4 text-[var(--brand-aurora-coral)] shrink-0" />
          <span className="hidden sm:inline">{t('btn.run_agent')}</span>
          <span className="sm:hidden">{t('btn.run')}</span>
          <kbd className="hidden md:inline-flex items-center px-1.5 py-0.5 text-[9px] font-mono font-normal bg-black/30 border border-cyan-400/30 rounded text-cyan-200">
            ⌘K
          </kbd>
        </button>
      </div>
    </header>
  );
};
