import React, { useEffect, useState, useMemo } from 'react';
import { TrendingUp, TrendingDown, LucideIcon } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';

interface StatCardProps {
  title: string;
  value: string | number;
  trend: number;
  sparklineData: number[];
  icon: LucideIcon;
  color: 'red' | 'green' | 'amber' | 'blue';
}

const config = {
  red: {
    bg: 'bg-red-500/10',
    text: 'text-red-400',
    border: 'border-red-500/20',
    hoverBorder: 'hover:border-red-500/40',
    stroke: '#EF4444',
  },
  green: {
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-400',
    border: 'border-emerald-500/20',
    hoverBorder: 'hover:border-emerald-500/40',
    stroke: '#22C55E',
  },
  amber: {
    bg: 'bg-amber-500/10',
    text: 'text-amber-400',
    border: 'border-amber-500/20',
    hoverBorder: 'hover:border-amber-500/40',
    stroke: '#F59E0B',
  },
  blue: {
    bg: 'bg-blue-500/10',
    text: 'text-blue-400',
    border: 'border-blue-500/20',
    hoverBorder: 'hover:border-blue-500/40',
    stroke: '#3B82F6',
  },
};

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  trend,
  sparklineData,
  icon: Icon,
  color,
}) => {
  const [displayValue, setDisplayValue] = useState(0);
  const c = config[color];

  const numericValue = useMemo(() => {
    return typeof value === 'string' ? parseFloat(value.replace(/,/g, '')) : value;
  }, [value]);

  const isDecimal = useMemo(() => {
    return !Number.isInteger(numericValue);
  }, [numericValue]);

  const chartData = useMemo(
    () => sparklineData.map((v, i) => ({ v, i })),
    [sparklineData]
  );

  const isPositive = trend >= 0;
  const trendColor = isPositive ? 'text-emerald-400' : 'text-red-400';
  const TrendIcon = isPositive ? TrendingUp : TrendingDown;

  // Count-up animation (1.5s)
  useEffect(() => {
    const duration = 1500;
    const steps = 60;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      const progress = step / steps;
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const current = numericValue * eased;

      setDisplayValue(isDecimal ? current : Math.floor(current));

      if (step >= steps) {
        clearInterval(timer);
        setDisplayValue(numericValue);
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [numericValue, isDecimal]);

  const formatted = useMemo(() => {
    if (isDecimal) return displayValue.toFixed(1);
    return Math.floor(displayValue).toLocaleString();
  }, [displayValue, isDecimal]);

  return (
    <div
      className={`
        relative overflow-hidden rounded-xl glass-card 
        p-5 transition-all duration-300 
        hover:scale-[1.02] hover:shadow-xl group
        ${c.border} ${c.hoverBorder}
      `}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div
          className={`p-2.5 rounded-lg ${c.bg} ${c.text} shadow-sm transition-transform duration-300 group-hover:scale-110`}
        >
          <Icon size={20} />
        </div>

        <div
          className={`flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-secondary/80 border border-border ${trendColor}`}
        >
          <TrendIcon size={14} />
          {isPositive ? '+' : ''}
          {trend}%
        </div>
      </div>

      {/* Main value */}
      <div className="text-2xl font-bold font-mono text-foreground tracking-tight mb-1 tabular-nums">
        {formatted}
      </div>

      {/* Title */}
      <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-4">
        {title}
      </div>

      {/* Sparkline */}
      <div className="h-10 w-full opacity-50 group-hover:opacity-100 transition-opacity duration-300">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <Line
              type="monotone"
              dataKey="v"
              stroke={c.stroke}
              strokeWidth={2}
              dot={false}
              animationDuration={1200}
              animationEasing="ease-out"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
