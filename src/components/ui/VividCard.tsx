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
        return 'h-1 w-full bg-gradient-to-r from-[var(--brand-electric-cyan)] via-[var(--brand-cosmic-violet)] to-[var(--brand-electric-cyan)]';
      case 'amber':
        return 'h-1 w-full bg-gradient-to-r from-[var(--brand-aurora-coral)] via-[var(--brand-aurora-coral)] to-[var(--brand-aurora-coral)]';
      case 'emerald-amber':
      case 'cyan':
        return 'h-1 w-full bg-gradient-to-r from-[var(--brand-electric-cyan)] via-[var(--brand-cosmic-violet)] to-[var(--brand-aurora-coral)]';
      case 'purple':
        return 'h-1 w-full bg-gradient-to-r from-[var(--brand-electric-cyan)] via-[var(--brand-aurora-coral)] to-[var(--brand-aurora-coral)]';
      case 'sunset':
        return 'h-1 w-full bg-gradient-to-r from-[var(--brand-aurora-coral)] via-[var(--brand-aurora-coral)] to-[var(--brand-cosmic-violet)]';
      case 'energy':
        return 'h-1 w-full bg-gradient-to-r from-[var(--brand-electric-cyan)] via-[var(--brand-electric-cyan)] to-[var(--brand-aurora-coral)]';
      default:
        return null;
    }
  };

  const isNavy = variant === 'navy';

  return (
    <div
      className={`rounded-2xl transition-all duration-200 overflow-hidden shadow-sm ${
        isNavy
          ? 'bg-[var(--app-surface)] text-slate-100 border border-slate-700/60 shadow-xl shadow-indigo-950/20'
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
