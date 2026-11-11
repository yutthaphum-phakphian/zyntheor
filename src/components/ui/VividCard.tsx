import React from 'react';

interface VividCardProps {
  children: React.ReactNode;
  className?: string;
  headerAction?: React.ReactNode;
  title?: string;
  subtitle?: string;
  gradientAccent?: 'cyan' | 'purple' | 'sunset' | 'energy' | 'none';
  variant?: 'white' | 'navy';
}

export const VividCard: React.FC<VividCardProps> = ({
  children,
  className = '',
  headerAction,
  title,
  subtitle,
  gradientAccent = 'none',
  variant = 'white'
}) => {
  const getGradientLine = () => {
    switch (gradientAccent) {
      case 'cyan':
        return 'h-1 w-full bg-gradient-to-r from-[#00D9FF] via-[#397BFF] to-[#7957FF]';
      case 'purple':
        return 'h-1 w-full bg-gradient-to-r from-[#7957FF] via-[#A855F7] to-[#F044C8]';
      case 'sunset':
        return 'h-1 w-full bg-gradient-to-r from-[#F044C8] via-[#FF647C] to-[#FF9B42]';
      case 'energy':
        return 'h-1 w-full bg-gradient-to-r from-[#A3E635] via-[#00D9FF] to-[#397BFF]';
      default:
        return null;
    }
  };

  const isNavy = variant === 'navy';

  return (
    <div
      className={`rounded-2xl transition-all duration-200 overflow-hidden ${
        isNavy
          ? 'bg-[#17172B] text-slate-100 border border-slate-700/60 shadow-xl shadow-indigo-950/20'
          : 'bg-white text-slate-800 border border-slate-200/70 shadow-sm hover:shadow-md hover:shadow-indigo-100/50'
      } ${className}`}
    >
      {getGradientLine() && <div className={getGradientLine()!} />}
      {(title || headerAction) && (
        <div className={`px-6 py-4 flex items-center justify-between border-b ${isNavy ? 'border-slate-800' : 'border-slate-100'}`}>
          <div>
            {title && <h3 className={`font-semibold text-base tracking-tight ${isNavy ? 'text-white' : 'text-slate-900'}`}>{title}</h3>}
            {subtitle && <p className={`text-xs mt-0.5 ${isNavy ? 'text-slate-400' : 'text-slate-500'}`}>{subtitle}</p>}
          </div>
          {headerAction && <div className="shrink-0">{headerAction}</div>}
        </div>
      )}
      <div className="p-6">{children}</div>
    </div>
  );
};
