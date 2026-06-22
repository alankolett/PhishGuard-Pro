import React from 'react';
import { ShieldCheck, AlertTriangle, ShieldAlert } from 'lucide-react';
import type { Verdict } from '@/types';

interface Props {
  verdict: Verdict;
  size?: 'sm' | 'md' | 'lg';
}

export const VerdictBadge: React.FC<Props> = ({ verdict, size = 'md' }) => {
  const config = {
    safe: {
      bg: 'bg-emerald-500/10',
      text: 'text-emerald-500',
      border: 'border-emerald-500/20',
      icon: ShieldCheck,
      label: 'SAFE',
      glow: 'shadow-emerald-500/20',
    },
    suspicious: {
      bg: 'bg-amber-500/10',
      text: 'text-amber-500',
      border: 'border-amber-500/20',
      icon: AlertTriangle,
      label: 'SUSPICIOUS',
      glow: 'shadow-amber-500/20',
    },
    phishing: {
      bg: 'bg-red-500/10',
      text: 'text-red-500',
      border: 'border-red-500/20',
      icon: ShieldAlert,
      label: 'PHISHING',
      glow: 'shadow-red-500/20',
    },
  };

  const c = config[verdict];
  const Icon = c.icon;
  
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs gap-1',
    md: 'px-3 py-1 text-sm gap-1.5',
    lg: 'px-4 py-2 text-base gap-2',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border font-semibold ${c.bg} ${c.text} ${c.border} ${sizeClasses[size]} shadow-sm ${c.glow}`}
    >
      <Icon size={size === 'lg' ? 20 : size === 'md' ? 16 : 14} />
      {c.label}
    </span>
  );
};
