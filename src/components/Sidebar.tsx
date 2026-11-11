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
  icon: React.ComponentType<{ className?: string }>;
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
        { id: 'command_center', labelKey: 'nav.command_center', icon: LayoutDashboard, accentColor: '#00D9FF' },
        { id: 'conversational_intelligence', labelKey: 'nav.conversational_intelligence', icon: Sparkles, accentColor: '#A855F7' },
        { id: 'intelligence_core', labelKey: 'nav.intelligence_core', icon: Cpu, accentColor: '#397BFF' },
        { id: 'model_laboratory', labelKey: 'nav.model_laboratory', icon: Binary, accentColor: '#7957FF' }
      ]
    },
    {
      groupKey: 'group.engineering',
      items: [
        { id: 'dev_studio', labelKey: 'nav.dev_studio', icon: Code2, accentColor: '#00D9FF' },
        { id: 'automation_center', labelKey: 'nav.automation_center', icon: Zap, accentColor: '#FF9B42' },
        { id: 'api_platform', labelKey: 'nav.api_platform', icon: Terminal, accentColor: '#A3E635' }
      ]
    },
    {
      groupKey: 'group.reasoning',
      items: [
        { id: 'research_lab', labelKey: 'nav.research_lab', icon: FlaskConical, accentColor: '#F044C8' },
        { id: 'knowledge_hub', labelKey: 'nav.knowledge_hub', icon: BookOpen, accentColor: '#397BFF' },
        { id: 'experiment_center', labelKey: 'nav.experiment_center', icon: Microscope, accentColor: '#A855F7' }
      ]
    },
    {
      groupKey: 'group.business',
      items: [
        { id: 'marketplace', labelKey: 'nav.marketplace', icon: ShoppingBag, accentColor: '#FF647C' },
        { id: 'subscription_billing', labelKey: 'nav.subscription_billing', icon: CreditCard, accentColor: '#FF9B42' },
        { id: 'analytics_bi', labelKey: 'nav.analytics_bi', icon: BarChart3, accentColor: '#00D9FF' }
      ]
    },
    {
      groupKey: 'group.trust',
      items: [
        { id: 'governance_security', labelKey: 'nav.governance_security', icon: ShieldCheck, accentColor: '#A3E635' },
        { id: 'admin_console', labelKey: 'nav.admin_console', icon: Sliders, accentColor: '#7957FF' },
        { id: 'user_settings', labelKey: 'nav.user_settings', icon: Settings, accentColor: '#64748B' }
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
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-white border-r border-slate-200/80 flex flex-col justify-between transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top Wordmark & Identity */}
        <div>
          <div className="h-16 px-6 flex items-center justify-between border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl vivid-gradient-brand flex items-center justify-center text-white font-black text-lg shadow-md shadow-blue-500/20">
                Z
              </div>
              <div>
                <span className="font-extrabold text-base tracking-tight bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-900 bg-clip-text text-transparent">
                  ZYNTHEOR
                </span>
                <div className="text-[10px] font-bold tracking-widest text-[#7957FF] uppercase">
                  Vivid Intelligence
                </div>
              </div>
            </div>
          </div>

          {/* Nav scroll area */}
          <div className="overflow-y-auto px-4 py-4 space-y-6 max-h-[calc(100vh-140px)]">
            {groups.map((group) => (
              <div key={group.groupKey} className="space-y-1">
                <div className="px-3 text-[11px] font-bold text-slate-400 tracking-wider uppercase">
                  {t(group.groupKey)}
                </div>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeModule === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleItemClick(item.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all duration-150 text-left cursor-pointer ${
                        isActive
                          ? 'bg-slate-900 text-white shadow-sm shadow-slate-900/10'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <Icon
                          className={`w-4 h-4 shrink-0 transition-colors ${
                            isActive ? 'text-[#00D9FF]' : 'text-slate-400'
                          }`}
                        />
                        <span className="truncate">{t(item.labelKey)}</span>
                      </div>
                      {isActive ? (
                        <div className="w-1.5 h-1.5 rounded-full bg-[#00D9FF]" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 text-slate-300 opacity-0 group-hover:opacity-100" />
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Footer Sovereign Trust marker */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/60">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-semibold text-slate-700">Native Neural 33.7M</span>
            <span className="text-[11px] font-mono text-emerald-600 font-bold">100% SOVEREIGN</span>
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5 truncate">
            {t('footer.sovereign_desc')}
          </div>
        </div>
      </aside>
    </>
  );
};
