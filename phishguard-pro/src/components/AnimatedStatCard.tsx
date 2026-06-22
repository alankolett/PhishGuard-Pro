import React, { useEffect, useState, useRef } from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface Props {
  title: string;
  value: string | number;
  change: string;
  trend: 'up' | 'down';
  icon: React.ElementType;
  color: string;
  delay?: number;
}

export const AnimatedStatCard: React.FC<Props> = ({
  title,
  value,
  change,
  trend,
  icon: Icon,
  color,
  delay = 0,
}) => {
  const [displayValue, setDisplayValue] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const numericValue = typeof value === 'string' ? parseFloat(value.replace(/,/g, '')) : value;

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setIsVisible(true), delay);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (cardRef.current) observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, [delay]);

  useEffect(() => {
    if (!isVisible) return;
    const duration = 1500;
    const steps = 60;
    const increment = numericValue / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= numericValue) {
        setDisplayValue(numericValue);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [isVisible, numericValue]);

  const formatDisplay = () => {
    if (typeof value === 'string' && value.includes(',')) {
      return displayValue.toLocaleString();
    }
    if (typeof value === 'string' && value.includes('.')) {
      return displayValue.toFixed(1);
    }
    return displayValue;
  };

  return (
    <div
      ref={cardRef}
      className={`relative group overflow-hidden bg-card/40 backdrop-blur-xl border border-border/50 rounded-xl p-5 hover:border-border/50 transition-all duration-500 hover:-translate-y-1 hover:shadow-2xl ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {/* Glow effect on hover */}
      <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br ${color.replace('text-', 'from-').replace('/10', '/5')} to-transparent`} />
      
      {/* Animated border gradient */}
      <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
        <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-emerald-500/20 via-transparent to-emerald-500/20 animate-spin-slow" style={{ padding: '1px', mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)', maskComposite: 'exclude', WebkitMaskComposite: 'xor' }} />
      </div>

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <div className={`p-2.5 rounded-lg ${color} shadow-lg group-hover:scale-110 transition-transform duration-300`}>
            <Icon size={20} />
          </div>
          <span className={`text-xs font-bold flex items-center gap-1 px-2 py-1 rounded-full ${trend === 'up' ? 'bg-red-500/10 text-red-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
            {trend === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            {change}
          </span>
        </div>
        <div className="text-3xl font-bold text-foreground font-mono tracking-tight">
          {formatDisplay()}
        </div>
        <div className="text-xs text-muted-foreground mt-1 font-medium uppercase tracking-wider">{title}</div>
      </div>
    </div>
  );
};
