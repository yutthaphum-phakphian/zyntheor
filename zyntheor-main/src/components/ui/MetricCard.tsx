import React from 'react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  accentColor?: 'emerald' | 'amber' | 'cyan' | 'blue' | 'purple' | 'violet' | 'magenta' | 'coral' | 'orange' | 'lime';
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  trend,
  accentColor = 'emerald'
}) => {
  const getIconContainerStyle = () => {
    switch (accentColor) {
      case 'emerald':
        return 'bg-emerald-500/15 text-[#10B981] border-emerald-500/30';
      case 'amber':
        return 'bg-amber-500/15 text-[#F59E0B] border-amber-500/30';
      case 'cyan':
      case 'blue':
        return 'bg-emerald-500/15 text-[#10B981] border-emerald-500/30';
      case 'purple':
      case 'violet':
        return 'bg-emerald-500/15 text-[#34D399] border-emerald-500/30';
      case 'magenta':
      case 'coral':
        return 'bg-amber-500/15 text-[#FFB454] border-amber-500/30';
      case 'orange':
        return 'bg-amber-500/15 text-[#F59E0B] border-amber-500/30';
      case 'lime':
        return 'bg-emerald-500/15 text-[#10B981] border-emerald-500/30';
      default:
        return 'bg-emerald-500/15 text-[#10B981] border-emerald-500/30';
    }
  };

  return (
    <div 
      className="rounded-2xl p-5 border shadow-sm transition-all duration-200 flex flex-col justify-between"
      style={{
        backgroundColor: 'var(--app-card)',
        borderColor: 'var(--app-card-border)',
        color: 'var(--app-text-primary)'
      }}
    >
      <div className="flex items-start justify-between">
        <span 
          className="text-xs font-medium uppercase tracking-wider"
          style={{ color: 'var(--app-text-secondary)' }}
        >
          {title}
        </span>
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center border shrink-0 ${getIconContainerStyle()}`}>
          {icon}
        </div>
      </div>
      <div className="mt-3">
        <div 
          className="text-2xl font-bold tracking-tight font-mono tabular-nums"
          style={{ color: 'var(--app-text-primary)' }}
        >
          {value}
        </div>
        <div className="flex items-center justify-between mt-1 text-xs">
          {subtitle && (
            <span 
              className="truncate"
              style={{ color: 'var(--app-text-secondary)' }}
            >
              {subtitle}
            </span>
          )}
          {trend && (
            <span
              className={`font-semibold ml-auto shrink-0 ${
                trend.isPositive ? 'text-emerald-500' : 'text-rose-500'
              }`}
            >
              {trend.value}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
