import React from 'react';
import { ModuleId } from '../types';
import { LayoutDashboard, MessageSquare, Cpu, Code2, MoreHorizontal } from 'lucide-react';

interface MobileNavProps {
  activeModule: ModuleId;
  onSelectModule: (module: ModuleId) => void;
  onOpenMore: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  activeModule,
  onSelectModule,
  onOpenMore
}) => {
  const quickItems: Array<{ id: ModuleId; label: string; icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }> }> = [
    { id: 'command_center', label: 'Command', icon: LayoutDashboard },
    { id: 'conversational_intelligence', label: 'Chat', icon: MessageSquare },
    { id: 'intelligence_core', label: 'Brain', icon: Cpu },
    { id: 'dev_studio', label: 'Studio', icon: Code2 }
  ];

  return (
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 backdrop-blur-md px-2 py-1.5 flex items-center justify-around lg:hidden transition-colors"
        aria-label="Primary mobile navigation"
      style={{
        backgroundColor: 'var(--app-surface)',
        borderTop: '1px solid var(--app-card-border)',
        color: 'var(--app-text-primary)'
      }}
    >
      {quickItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeModule === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onSelectModule(item.id)}
            type="button"
            className="mobile-nav-item flex min-w-[56px] min-h-[44px] flex-col items-center justify-center py-1 px-2 rounded-xl transition-colors cursor-pointer"
            aria-label={item.label}
            aria-current={isActive ? 'page' : undefined}
            style={{
              color: isActive ? 'var(--app-accent)' : 'var(--app-text-secondary)',
              fontWeight: isActive ? 700 : 500
            }}
          >
            <Icon className="w-5 h-5" style={{ color: isActive ? 'var(--app-accent)' : 'inherit' }} />
            <span className="text-[10px] mt-0.5">{item.label}</span>
          </button>
        );
      })}
      <button
        onClick={onOpenMore}
        type="button"
        className="mobile-nav-item flex min-w-[56px] min-h-[44px] flex-col items-center justify-center py-1 px-2 rounded-xl transition-colors cursor-pointer"
        aria-label="Open all modules"
        style={{ color: 'var(--app-text-secondary)' }}
      >
        <MoreHorizontal className="w-5 h-5" />
        <span className="text-[10px] mt-0.5">All 15</span>
      </button>
    </nav>
  );
};
