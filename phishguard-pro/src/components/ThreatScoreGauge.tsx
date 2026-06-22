import React, { useEffect, useState, useMemo } from 'react';

interface Props {
  score: number;
  animated?: boolean;
  size?: number;
}

export const ThreatScoreGauge: React.FC<Props> = ({ score, animated = true, size = 200 }) => {
  const [mounted, setMounted] = useState(false);
  const [displayScore, setDisplayScore] = useState(animated ? 0 : score);
  const center = size / 2;
  const strokeWidth = 14;
  const radius = center - strokeWidth - 12; // padding for ticks
  const circumference = 2 * Math.PI * radius;

  const color = useMemo(() => {
    if (score <= 30) return '#22C55E';
    if (score <= 69) return '#F59E0B';
    return '#EF4444';
  }, [score]);

  const verdict = useMemo(() => {
    if (score <= 30) return 'SAFE';
    if (score <= 69) return 'SUSPICIOUS';
    return 'PHISHING';
  }, [score]);

  const targetOffset = circumference - (score / 100) * circumference;

  // Tip position (polar coordinates, 0° at top, clockwise)
  const tipAngleDeg = -90 + (score / 100) * 360;
  const tipAngleRad = (tipAngleDeg * Math.PI) / 180;
  const tipX = center + radius * Math.cos(tipAngleRad);
  const tipY = center + radius * Math.sin(tipAngleRad);

  // Mount animation trigger
  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(timer);
  }, []);

  // Number count-up (1.2s, ease-out cubic)
  useEffect(() => {
    if (!animated) {
      setDisplayScore(score);
      return;
    }
    const duration = 1200;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(score * eased));
      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }, [score, animated]);

  // Tick marks every 10 units
  const ticks = useMemo(() => {
    const items = [];
    for (let i = 0; i <= 100; i += 10) {
      const angle = -90 + (i / 100) * 360;
      const rad = (angle * Math.PI) / 180;
      const inner = radius + 4;
      const outer = radius + 12;
      items.push({
        key: i,
        x1: center + inner * Math.cos(rad),
        y1: center + inner * Math.sin(rad),
        x2: center + outer * Math.cos(rad),
        y2: center + outer * Math.sin(rad),
      });
    }
    return items;
  }, []);

  return (
    <div className="relative flex flex-col items-center select-none">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="overflow-visible"
      >
        <defs>
          {/* Soft glow filter for the arc tip */}
          <filter id="arc-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Background track — uses currentColor for theme adaptability */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-200 dark:text-slate-800"
          opacity={0.25}
        />

        {/* Tick marks */}
        {ticks.map((t) => (
          <line
            key={t.key}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
            className="text-slate-400 dark:text-slate-600"
            opacity={0.6}
          />
        ))}

        {/* Animated progress arc */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={mounted ? targetOffset : circumference}
          style={{
            transition: animated ? 'stroke-dashoffset 1.2s ease-out' : 'none',
            filter: 'drop-shadow(0 0 4px ' + color + '40)',
          }}
          transform={`rotate(-90 ${center} ${center})`}
        />

        {/* Glowing tip dot */}
        <circle
          cx={tipX}
          cy={tipY}
          r={5}
          fill={color}
          filter="url(#arc-glow)"
          opacity={mounted ? 0.9 : 0}
          style={{
            transition: animated ? 'opacity 1.2s ease-out 0.1s' : 'none',
          }}
        />
      </svg>

      {/* Center score */}
      <div 
        className="absolute flex flex-col items-center justify-center pointer-events-none"
        style={{ width: size, height: size }}
      >
        <span
          className={`${size < 180 ? 'text-4xl' : 'text-5xl'} font-bold font-mono tracking-tighter tabular-nums`}
          style={{ color, lineHeight: 1 }}
        >
          {displayScore}
        </span>
        <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-muted-foreground mt-1">
          Threat Score
        </span>
      </div>

      {/* Verdict */}
      <span
        className="mt-2 text-sm font-bold uppercase tracking-[0.15em]"
        style={{ color }}
      >
        {verdict}
      </span>
    </div>
  );
};
