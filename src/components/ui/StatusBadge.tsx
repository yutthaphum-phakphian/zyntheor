import React from 'react';
import { StatusLevel } from '../../types';
import { CheckCircle2, AlertTriangle, XCircle, Clock, ShieldCheck } from 'lucide-react';

interface StatusBadgeProps {
  status: StatusLevel;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '' }) => {
  switch (status) {
    case 'VERIFIED':
      return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cyan-50 text-cyan-700 border border-cyan-200/60 ${className}`}>
          <ShieldCheck className="w-3.5 h-3.5 text-cyan-600" />
          VERIFIED
        </span>
      );
    case 'IMPLEMENTED':
      return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cyan-50 text-cyan-700 border border-cyan-200/60 ${className}`}>
          <CheckCircle2 className="w-3.5 h-3.5 text-cyan-600" />
          IMPLEMENTED
        </span>
      );
    case 'PARTIAL':
      return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200/60 ${className}`}>
          <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
          PARTIAL
        </span>
      );
    case 'BLOCKED':
      return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200/60 ${className}`}>
          <XCircle className="w-3.5 h-3.5 text-rose-600" />
          BLOCKED
        </span>
      );
    case 'NOT IMPLEMENTED':
    default:
      return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200 ${className}`}>
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          NOT IMPLEMENTED
        </span>
      );
  }
};
