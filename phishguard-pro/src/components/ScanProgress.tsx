import React, { useEffect, useState } from 'react';
import {
  Globe,
  Database,
  Lock,
  Shield,
  Search,
  BrainCircuit,
  FileText,
  Check,
  Loader2,
} from 'lucide-react';

interface Step {
  label: string;
  icon: React.ElementType;
}

const STEPS: Step[] = [
  { label: 'Resolving domain', icon: Globe },
  { label: 'Checking WHOIS records', icon: Database },
  { label: 'Verifying SSL certificate', icon: Lock },
  { label: 'Querying VirusTotal', icon: Shield },
  { label: 'Checking Google Safe Browsing', icon: Search },
  { label: 'Running AI threat analysis', icon: BrainCircuit },
  { label: 'Generating report', icon: FileText },
];

interface Props {
  currentStep: number; // 0-6
  isComplete?: boolean;
}

export const ScanProgress: React.FC<Props> = ({ currentStep, isComplete = false }) => {
  const [dots, setDots] = useState('');

  // Animated typing dots for current step
  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? '' : prev + '.'));
    }, 400);
    return () => clearInterval(interval);
  }, []);

  const totalSteps = STEPS.length;
  const effectiveStep = isComplete ? totalSteps : Math.max(0, Math.min(currentStep, totalSteps - 1));
  const progressPercent = Math.round((effectiveStep / totalSteps) * 100);
  const secondsRemaining = Math.max(1, Math.round((totalSteps - effectiveStep) * 0.8));

  return (
    <div className="mx-auto w-full max-w-[420px] flex flex-col items-center py-8">
      {/* Overall progress bar */}
      <div className="w-full mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Scanning
          </span>
          <span className="text-xs font-mono text-muted-foreground">{progressPercent}%</span>
        </div>
        <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-500 rounded-full transition-all duration-700 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <p className="text-[11px] text-slate-600 mt-2 text-center font-mono">
          ~{secondsRemaining} second{secondsRemaining !== 1 ? 's' : ''} remaining
        </p>
      </div>

      {/* Vertical step list */}
      <div className="w-full space-y-1">
        {STEPS.map((step, index) => {
          const Icon = step.icon;
          const isCompleted = index < effectiveStep || isComplete;
          const isCurrent = index === effectiveStep && !isComplete;

          return (
            <div
              key={step.label}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-500 ${
                isCurrent
                  ? 'bg-secondary/60 border border-border/50'
                  : 'border border-transparent'
              }`}
            >
              {/* Status indicator */}
              <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center">
                {isCompleted ? (
                  <div className="w-5 h-5 rounded-full bg-emerald-500/15 flex items-center justify-center">
                    <Check size={12} className="text-emerald-400" strokeWidth={3} />
                  </div>
                ) : isCurrent ? (
                  <div className="relative flex items-center justify-center">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-20 animate-ping" />
                    <div className="relative w-2 h-2 rounded-full bg-blue-400" />
                  </div>
                ) : (
                  <div className="w-2 h-2 rounded-full bg-slate-700" />
                )}
              </div>

              {/* Icon */}
              <div
                className={`flex-shrink-0 p-1.5 rounded-md transition-colors duration-300 ${
                  isCompleted
                    ? 'bg-emerald-500/10 text-emerald-500'
                    : isCurrent
                    ? 'bg-blue-500/10 text-blue-400'
                    : 'bg-secondary text-muted-foreground'
                }`}
              >
                {isCurrent ? <Loader2 size={16} className="animate-spin" /> : <Icon size={16} />}
              </div>

              {/* Text */}
              <div
                className={`flex-1 text-sm font-medium transition-colors duration-300 ${
                  isCompleted
                    ? 'text-foreground'
                    : isCurrent
                    ? 'text-white'
                    : 'text-slate-600'
                }`}
              >
                {step.label}
                {isCurrent && <span className="inline-block w-4 text-left font-mono">{dots}</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
