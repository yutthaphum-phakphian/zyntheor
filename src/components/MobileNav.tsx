import React from 'react';
import { ModuleId } from '../types';
import { LayoutDashboard, Code2, Cpu, BarChart3, MoreHorizontal } from 'lucide-react';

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
  const quickItems: Array<{ id: ModuleId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'command_center', label: 'Command', icon: LayoutDashboard },
    { id: 'dev_studio', label: 'Studio', icon: Code2 },
    { id: 'intelligence_core', label: 'Brain', icon: Cpu },
    { id: 'analytics_bi', label: 'Analytics', icon: BarChart3 }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-2 py-1.5 flex items-center justify-around lg:hidden">
      {quickItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeModule === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onSelectModule(item.id)}
            className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-colors ${
              isActive ? 'text-[#397BFF] font-bold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Icon className={`w-5 h-5 ${isActive ? 'text-[#397BFF]' : 'text-slate-400'}`} />
            <span className="text-[10px] mt-0.5">{item.label}</span>
          </button>
        );
      })}
      <button
        onClick={onOpenMore}
        className="flex flex-col items-center justify-center py-1 px-3 rounded-xl text-slate-500 hover:text-slate-800 transition-colors"
      >
        <MoreHorizontal className="w-5 h-5 text-slate-400" />
        <span className="text-[10px] mt-0.5">All 15</span>
      </button>
    </nav>
  );
};
