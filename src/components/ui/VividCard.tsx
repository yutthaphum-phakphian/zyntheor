import React from 'react';

interface VividCardProps {
  children: React.ReactNode;
  className?: string;
  headerAction?: React.ReactNode;
  title?: string;
  subtitle?: string;
  gradientAccent?: 'emerald' | 'amber' | 'emerald-amber' | 'cyan' | 'purple' | 'sunset' | 'energy' | 'none';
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
      case 'emerald':
        return 'h-1 w-full bg-gradient-to-r from-[#10B981] via-[#047857] to-[#10B981]';
      case 'amber':
        return 'h-1 w-full bg-gradient-to-r from-[#FFB454] via-[#F59E0B] to-[#D97706]';
      case 'emerald-amber':
      case 'cyan':
        return 'h-1 w-full bg-gradient-to-r from-[#10B981] via-[#047857] to-[#F59E0B]';
      case 'purple':
        return 'h-1 w-full bg-gradient-to-r from-[#10B981] via-[#F59E0B] to-[#FFB454]';
      case 'sunset':
        return 'h-1 w-full bg-gradient-to-r from-[#FFB454] via-[#F59E0B] to-[#047857]';
      case 'energy':
        return 'h-1 w-full bg-gradient-to-r from-[#10B981] via-[#34D399] to-[#FFB454]';
      default:
        return null;
    }
  };

  const isNavy = variant === 'navy';

  return (
    <div
      className={`rounded-2xl transition-all duration-200 overflow-hidden shadow-sm ${
        isNavy
          ? 'bg-[#17172B] text-slate-100 border border-slate-700/60 shadow-xl shadow-indigo-950/20'
          : 'border shadow-indigo-500/5'
      } ${className}`}
      style={!isNavy ? {
        backgroundColor: 'var(--app-card)',
        borderColor: 'var(--app-card-border)',
        color: 'var(--app-text-primary)'
      } : undefined}
    >
      {getGradientLine() && <div className={getGradientLine()!} />}
      {(title || headerAction) && (
        <div 
          className={`px-6 py-4 flex items-center justify-between border-b ${isNavy ? 'border-slate-800' : ''}`}
          style={!isNavy ? { borderColor: 'var(--app-card-border)' } : undefined}
        >
          <div>
            {title && (
              <h3 
                className="font-semibold text-base tracking-tight"
                style={!isNavy ? { color: 'var(--app-text-primary)' } : undefined}
              >
                {title}
              </h3>
            )}
            {subtitle && (
              <p 
                className="text-xs mt-0.5"
                style={!isNavy ? { color: 'var(--app-text-secondary)' } : undefined}
              >
                {subtitle}
              </p>
            )}
          </div>
          {headerAction && <div className="shrink-0">{headerAction}</div>}
        </div>
      )}
      <div className="p-6">{children}</div>
    </div>
  );
};
