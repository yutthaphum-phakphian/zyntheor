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
  accentColor?: 'cyan' | 'blue' | 'purple' | 'violet' | 'magenta' | 'coral' | 'orange' | 'lime';
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  trend,
  accentColor = 'blue'
}) => {
  const getIconContainerStyle = () => {
    switch (accentColor) {
      case 'cyan':
        return 'bg-cyan-50 text-[#00D9FF] border-cyan-100';
      case 'blue':
        return 'bg-blue-50 text-[#397BFF] border-blue-100';
      case 'purple':
        return 'bg-purple-50 text-[#7957FF] border-purple-100';
      case 'violet':
        return 'bg-fuchsia-50 text-[#A855F7] border-fuchsia-100';
      case 'magenta':
        return 'bg-pink-50 text-[#F044C8] border-pink-100';
      case 'coral':
        return 'bg-rose-50 text-[#FF647C] border-rose-100';
      case 'orange':
        return 'bg-amber-50 text-[#FF9B42] border-amber-100';
      case 'lime':
        return 'bg-lime-50 text-[#65A30D] border-lime-100';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-100';
    }
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm hover:shadow-md hover:shadow-indigo-50/60 transition-all duration-200 flex flex-col justify-between">
      <div className="flex items-start justify-between">
        <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">{title}</span>
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center border shrink-0 ${getIconContainerStyle()}`}>
          {icon}
        </div>
      </div>
      <div className="mt-3">
        <div className="text-2xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
          {value}
        </div>
        <div className="flex items-center justify-between mt-1 text-xs">
          {subtitle && <span className="text-slate-500 truncate">{subtitle}</span>}
          {trend && (
            <span
              className={`font-semibold ml-auto shrink-0 ${
                trend.isPositive ? 'text-emerald-600' : 'text-rose-600'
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
