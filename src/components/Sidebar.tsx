import React, { useMemo } from 'react';
import { ModuleId } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useAuth, AuthRole } from '../context/AuthContext';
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
  Sparkles,
  X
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
  /** Minimum role required to see this item. Undefined = all roles. */
  minRole?: AuthRole;
}

interface NavGroup {
  groupKey: string;
  items: NavItem[];
}

const ROLE_RANK: Record<AuthRole, number> = {
  User: 0,
  Developer: 1,
  Administrator: 2
};

function roleAllows(userRole: AuthRole, minRole?: AuthRole): boolean {
  if (!minRole) return true;
  return ROLE_RANK[userRole] >= ROLE_RANK[minRole];
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  onSelectModule,
  isMobileOpen,
  onCloseMobile
}) => {
  const { t } = useLanguage();
  const { role } = useAuth();

  const allGroups: NavGroup[] = [
    {
      groupKey: 'group.operations',
      items: [
        { id: 'command_center', labelKey: 'nav.command_center', icon: LayoutDashboard, accentColor: 'var(--brand-electric-cyan)' },
        { id: 'conversational_intelligence', labelKey: 'nav.conversational_intelligence', icon: Sparkles, accentColor: 'var(--brand-aurora-coral)' },
        { id: 'intelligence_core', labelKey: 'nav.intelligence_core', icon: Cpu, accentColor: 'var(--brand-cosmic-violet)' },
        { id: 'model_laboratory', labelKey: 'nav.model_laboratory', icon: Binary, accentColor: 'var(--brand-electric-cyan)', minRole: 'Developer' }
      ]
    },
    {
      groupKey: 'group.engineering',
      items: [
        { id: 'dev_studio', labelKey: 'nav.dev_studio', icon: Code2, accentColor: 'var(--brand-electric-cyan)', minRole: 'Developer' },
        { id: 'automation_center', labelKey: 'nav.automation_center', icon: Zap, accentColor: 'var(--brand-aurora-coral)' },
        { id: 'api_platform', labelKey: 'nav.api_platform', icon: Terminal, accentColor: 'var(--brand-cosmic-violet)', minRole: 'Developer' }
      ]
    },
    {
      groupKey: 'group.reasoning',
      items: [
        { id: 'research_lab', labelKey: 'nav.research_lab', icon: FlaskConical, accentColor: 'var(--brand-aurora-coral)' },
        { id: 'knowledge_hub', labelKey: 'nav.knowledge_hub', icon: BookOpen, accentColor: 'var(--brand-electric-cyan)' },
        { id: 'experiment_center', labelKey: 'nav.experiment_center', icon: Microscope, accentColor: 'var(--brand-aurora-coral)', minRole: 'Developer' }
      ]
    },
    {
      groupKey: 'group.business',
      items: [
        { id: 'marketplace', labelKey: 'nav.marketplace', icon: ShoppingBag, accentColor: 'var(--brand-electric-cyan)' },
        { id: 'subscription_billing', labelKey: 'nav.subscription_billing', icon: CreditCard, accentColor: 'var(--brand-aurora-coral)' },
        { id: 'analytics_bi', labelKey: 'nav.analytics_bi', icon: BarChart3, accentColor: 'var(--brand-cosmic-violet)' }
      ]
    },
    {
      groupKey: 'group.trust',
      items: [
        { id: 'governance_security', labelKey: 'nav.governance_security', icon: ShieldCheck, accentColor: 'var(--brand-electric-cyan)', minRole: 'Developer' },
        { id: 'admin_console', labelKey: 'nav.admin_console', icon: Sliders, accentColor: 'var(--brand-aurora-coral)', minRole: 'Administrator' },
        { id: 'user_settings', labelKey: 'nav.user_settings', icon: Settings, accentColor: 'var(--brand-muted-silver)' }
      ]
    }
  ];

  // Physically remove items the current role cannot access (no client-side discovery).
  const groups = useMemo(() => {
    return allGroups
      .map((g) => ({
        ...g,
        items: g.items.filter((item) => roleAllows(role, item.minRole))
      }))
      .filter((g) => g.items.length > 0);
  }, [role]);

  const handleItemClick = (id: ModuleId) => {
    onSelectModule(id);
    onCloseMobile();
  };

  return (
    <>
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden
        />
      )}

      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-50 w-64 flex flex-col
          transform transition-transform duration-200 ease-out
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
        style={{
          backgroundColor: 'var(--app-sidebar)',
          borderRight: '1px solid var(--app-card-border)'
        }}
      >
        <div className="sidebar-brand justify-between">
          <div className="flex items-center gap-2.5">
            <div className="sidebar-brand-mark"><img src="/assets/zyntheor-icon.svg" alt="ZYNTHEOR" /></div>
            <div><strong>ZYNTHEOR</strong><small>INTELLIGENCE FIRST</small></div>
          </div>
          <button
            onClick={onCloseMobile}
            type="button"
            className="lg:hidden p-1.5 rounded-xl text-[var(--app-text-secondary)] hover:text-[var(--app-text-primary)] hover:bg-[var(--app-surface-elevated)] transition-colors cursor-pointer"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-5">
          {groups.map((group) => (
            <div key={group.groupKey}>
              <div
                className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-wider"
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
                    type="button"
                    className="w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all duration-150 text-left cursor-pointer"
                    aria-current={isActive ? 'page' : undefined}
                    style={{
                      backgroundColor: isActive ? 'var(--app-accent)' : 'transparent',
                      color: isActive ? 'var(--app-on-accent)' : 'var(--app-text-primary)',
                      opacity: isActive ? 1 : 0.85
                    }}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <Icon
                        className="w-4 h-4 shrink-0 transition-colors"
                        style={{
                          color: isActive ? 'var(--app-on-accent)' : item.accentColor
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

        <div
          className="p-4 shrink-0"
          style={{
            borderTop: '1px solid var(--app-card-border)',
            backgroundColor: 'var(--app-card)'
          }}
        >
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold flex items-center gap-1.5" style={{ color: 'var(--app-text-primary)' }}>
              <span className="opacity-75">Role:</span>
              <span className="font-bold">{role}</span>
            </span>
            <span
              className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border"
              style={{
                color: 'var(--status-verified)',
                borderColor: 'color-mix(in srgb, var(--status-verified) 30%, transparent)',
                backgroundColor: 'color-mix(in srgb, var(--status-verified) 12%, transparent)'
              }}
            >
              SOVEREIGN
            </span>
          </div>
          <div className="text-[10px] mt-1.5 line-clamp-2 leading-relaxed" style={{ color: 'var(--app-text-secondary)' }}>
            {t('footer.sovereign_desc')}
          </div>
        </div>
      </aside>
    </>
  );
};
