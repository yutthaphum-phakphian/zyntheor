import React from 'react';
import { ModuleId } from '../types';
import { useLanguage } from '../context/LanguageContext';
import {
  LayoutDashboard,
  Cpu,
  Code2,
  FlaskConical,
  Zap,
  BookOpen,
  Binary,
  Microscope,
  Terminal,
  ShoppingBag,
  CreditCard,
  BarChart3,
  ShieldCheck,
  Settings,
  Sliders,
  ChevronRight,
  Sparkles
} from 'lucide-react';

interface SidebarProps {
  activeModule: ModuleId;
  onSelectModule: (module: ModuleId) => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  id: ModuleId;
  labelKey: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  accentColor: string;
}

interface NavGroup {
  groupKey: string;
  items: NavItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  onSelectModule,
  isMobileOpen,
  onCloseMobile
}) => {
  const { t } = useLanguage();

  const groups: NavGroup[] = [
    {
      groupKey: 'group.operations',
      items: [
        { id: 'command_center', labelKey: 'nav.command_center', icon: LayoutDashboard, accentColor: '#10B981' },
        { id: 'conversational_intelligence', labelKey: 'nav.conversational_intelligence', icon: Sparkles, accentColor: '#F59E0B' },
        { id: 'intelligence_core', labelKey: 'nav.intelligence_core', icon: Cpu, accentColor: '#34D399' },
        { id: 'model_laboratory', labelKey: 'nav.model_laboratory', icon: Binary, accentColor: '#10B981' }
      ]
    },
    {
      groupKey: 'group.engineering',
      items: [
        { id: 'dev_studio', labelKey: 'nav.dev_studio', icon: Code2, accentColor: '#10B981' },
        { id: 'automation_center', labelKey: 'nav.automation_center', icon: Zap, accentColor: '#FFB454' },
        { id: 'api_platform', labelKey: 'nav.api_platform', icon: Terminal, accentColor: '#34D399' }
      ]
    },
    {
      groupKey: 'group.reasoning',
      items: [
        { id: 'research_lab', labelKey: 'nav.research_lab', icon: FlaskConical, accentColor: '#F59E0B' },
        { id: 'knowledge_hub', labelKey: 'nav.knowledge_hub', icon: BookOpen, accentColor: '#10B981' },
        { id: 'experiment_center', labelKey: 'nav.experiment_center', icon: Microscope, accentColor: '#FFB454' }
      ]
    },
    {
      groupKey: 'group.business',
      items: [
        { id: 'marketplace', labelKey: 'nav.marketplace', icon: ShoppingBag, accentColor: '#10B981' },
        { id: 'subscription_billing', labelKey: 'nav.subscription_billing', icon: CreditCard, accentColor: '#F59E0B' },
        { id: 'analytics_bi', labelKey: 'nav.analytics_bi', icon: BarChart3, accentColor: '#34D399' }
      ]
    },
    {
      groupKey: 'group.trust',
      items: [
        { id: 'governance_security', labelKey: 'nav.governance_security', icon: ShieldCheck, accentColor: '#10B981' },
        { id: 'admin_console', labelKey: 'nav.admin_console', icon: Sliders, accentColor: '#F59E0B' },
        { id: 'user_settings', labelKey: 'nav.user_settings', icon: Settings, accentColor: '#A7BDB2' }
      ]
    }
  ];

  const handleItemClick = (id: ModuleId) => {
    onSelectModule(id);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 flex flex-col justify-between transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{
          backgroundColor: 'var(--app-surface)',
          borderRight: '1px solid var(--app-card-border)',
          color: 'var(--app-text-primary)'
        }}
      >
        {/* Top Wordmark & Identity */}
        <div>
          <div 
            className="h-16 px-6 flex items-center justify-between"
            style={{ borderBottom: '1px solid var(--app-card-border)' }}
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl vivid-gradient-brand flex items-center justify-center text-white font-black text-lg shadow-md shadow-emerald-950/40 border border-emerald-400/30">
                Z
              </div>
              <div>
                <span className="font-extrabold text-base tracking-tight bg-gradient-to-r from-[#10B981] via-[#34D399] to-[#FFB454] bg-clip-text text-transparent">
                  ZYNTHEOR
                </span>
                <div className="text-[10px] font-bold tracking-widest text-[#F59E0B] uppercase">
                  Vivid Intelligence
                </div>
              </div>
            </div>
          </div>

          {/* Nav scroll area */}
          <div className="overflow-y-auto px-4 py-4 space-y-6 max-h-[calc(100vh-140px)]">
            {groups.map((group) => (
              <div key={group.groupKey} className="space-y-1">
                <div 
                  className="px-3 text-[11px] font-bold tracking-wider uppercase"
                  style={{ color: 'var(--app-text-secondary)' }}
                >
                  {t(group.groupKey)}
                </div>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeModule === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleItemClick(item.id)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all duration-150 text-left cursor-pointer"
                      style={{
                        backgroundColor: isActive ? 'var(--app-accent)' : 'transparent',
                        color: isActive ? '#FFFFFF' : 'var(--app-text-primary)',
                        opacity: isActive ? 1 : 0.85
                      }}
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <Icon
                          className="w-4 h-4 shrink-0 transition-colors"
                          style={{
                            color: isActive ? '#FFFFFF' : item.accentColor
                          }}
                        />
                        <span className="truncate">{t(item.labelKey)}</span>
                      </div>
                      {isActive ? (
                        <div className="w-1.5 h-1.5 rounded-full bg-white shadow-sm" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 opacity-40" />
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Footer Sovereign Trust marker */}
        <div 
          className="p-4"
          style={{ 
            borderTop: '1px solid var(--app-card-border)',
            backgroundColor: 'var(--app-card)'
          }}
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold" style={{ color: 'var(--app-text-primary)' }}>Native Neural 33.7M</span>
            <span className="text-[11px] font-mono font-bold" style={{ color: 'var(--status-verified)' }}>SOVEREIGN RUNTIME</span>
          </div>
          <div className="text-[10px] mt-0.5 truncate" style={{ color: 'var(--app-text-secondary)' }}>
            {t('footer.sovereign_desc')}
          </div>
        </div>
      </aside>
    </>
  );
};
