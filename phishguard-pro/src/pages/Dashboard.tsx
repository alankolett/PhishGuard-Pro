import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  ShieldAlert,
  Activity,
  Clock,
  ExternalLink,
  Search,
  Zap,
  TrendingUp,
  Globe,
} from 'lucide-react';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import { URLInputBar } from '@/components/URLInputBar';
import { LiveFeedPanel } from '@/components/LiveFeedPanel';
import { StatCard } from '@/components/StatCard';
import { useStore } from '@/store/useStore';
import { mockRecentScans, mockThreatTrend } from '@/data/mockData';
import type { ScanResult } from '@/types';

const ThreatTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-background/90 backdrop-blur-xl border border-border rounded-lg p-3 shadow-2xl">
        <p className="text-xs text-muted-foreground mb-1">{label}</p>
        <p className="text-lg font-mono font-bold text-red-400">
          {payload[0].value}
          <span className="text-xs text-muted-foreground ml-1">threat score</span>
        </p>
      </div>
    );
  }
  return null;
};

export const Dashboard: React.FC = () => {
  const {} = useStore();
  const [recentScans] = useState<ScanResult[]>(mockRecentScans);
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);

  // We use the default URLInputBar behavior which navigates to /scan/url

  const getVerdictColor = (verdict: string) => {
    switch (verdict) {
      case 'phishing': return 'text-red-400 bg-red-500/10 border-red-500/20';
      case 'suspicious': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      default: return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    }
  };

  return (
    <div className="space-y-8 relative">
      {/* Floating ambient elements */}
      <div className="absolute -top-20 -right-20 w-96 h-96 bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-40 -left-20 w-72 h-72 bg-red-500/5 rounded-full blur-[80px] pointer-events-none" />

      <div className="flex items-center justify-between relative">
        <div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">Security Operations Center</h1>
          <p className="text-sm text-muted-foreground mt-1 flex items-center gap-2">
            <Zap size={14} className="text-emerald-500" />
            Real-time threat monitoring active
          </p>
        </div>
        <span className="text-sm text-muted-foreground font-mono bg-card px-3 py-1.5 rounded-lg border border-border">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </span>
      </div>

      <div className="relative group">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-500/20 via-blue-500/20 to-emerald-500/20 rounded-2xl blur opacity-0 group-hover:opacity-100 transition duration-500" />
        <div className="relative">
          <URLInputBar size="lg" placeholder="Quick scan: Enter suspicious URL..." />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Scans"
          value="12847"
          trend={12}
          sparklineData={[40, 42, 38, 45, 48, 52, 55]}
          icon={Activity}
          color="blue"
        />
        <StatCard
          title="Threats Detected"
          value="1234"
          trend={5}
          sparklineData={[30, 35, 32, 40, 45, 48, 50]}
          icon={ShieldAlert}
          color="red"
        />
        <StatCard
          title="Safe URLs"
          value="10892"
          trend={8}
          sparklineData={[60, 62, 65, 63, 68, 70, 72]}
          icon={ShieldCheck}
          color="green"
        />
        <StatCard
          title="Avg Threat Score"
          value="34.2"
          trend={-2.1}
          sparklineData={[45, 42, 40, 38, 36, 35, 34.2]}
          icon={Clock}
          color="amber"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-card/40 backdrop-blur-xl border border-border/50 rounded-xl p-6 hover:border-border/50 transition-all group">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <TrendingUp size={16} className="text-emerald-500" />
                Threat Score Trend (7 Days)
              </h3>
              <p className="text-xs text-muted-foreground mt-1">Average threat score across all monitored endpoints</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-xs text-muted-foreground">Live</span>
            </div>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockThreatTrend}>
                <defs>
                  <linearGradient id="threatGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="date" stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#475569" fontSize={12} tickLine={false} axisLine={false} domain={[0, 100]} />
                <Tooltip content={<ThreatTooltip />} />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="#EF4444"
                  strokeWidth={2.5}
                  fill="url(#threatGradient)"
                  dot={{ fill: '#EF4444', strokeWidth: 2, r: 4, stroke: '#0f172a' }}
                  activeDot={{ r: 6, fill: '#EF4444', stroke: '#fff', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-1">
          <LiveFeedPanel />
        </div>
      </div>

      <div className="bg-card/40 backdrop-blur-xl border border-border/50 rounded-xl p-6 hover:border-border/50 transition-all">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Globe size={16} className="text-emerald-500" />
              Recent Scans
            </h3>
            <p className="text-xs text-muted-foreground mt-1">Last 10 analyzed URLs</p>
          </div>
          <Link to="/history" className="text-xs text-emerald-500 hover:text-emerald-400 flex items-center gap-1 transition-colors hover:underline">
            View All <ExternalLink size={12} />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-muted-foreground border-b border-border/50 text-left">
                <th className="pb-3 font-medium text-xs uppercase tracking-wider">URL</th>
                <th className="pb-3 font-medium text-xs uppercase tracking-wider">Score</th>
                <th className="pb-3 font-medium text-xs uppercase tracking-wider">Verdict</th>
                <th className="pb-3 font-medium text-xs uppercase tracking-wider">Time</th>
                <th className="pb-3 font-medium text-xs uppercase tracking-wider"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/30">
              {recentScans.slice(0, 8).map((scan, index) => (
                <tr
                  key={scan.id}
                  className={`group transition-all duration-300 cursor-pointer ${hoveredRow === scan.id ? 'bg-secondary/30' : 'hover:bg-secondary/20'}`}
                  style={{ animationDelay: `${index * 50}ms` }}
                  onMouseEnter={() => setHoveredRow(scan.id)}
                  onMouseLeave={() => setHoveredRow(null)}
                >
                  <td className="py-3.5 font-mono text-foreground/90 truncate max-w-[300px] group-hover:text-emerald-400 transition-colors">
                    {scan.url}
                  </td>
                  <td className="py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${scan.threatScore >= 70 ? 'bg-red-500' : scan.threatScore >= 40 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                          style={{ width: `${scan.threatScore}%` }}
                        />
                      </div>
                      <span className={`font-mono font-bold text-xs ${scan.threatScore >= 70 ? 'text-red-400' : scan.threatScore >= 40 ? 'text-amber-400' : 'text-emerald-400'}`}>
                        {scan.threatScore}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getVerdictColor(scan.verdict)}`}>
                      {scan.verdict}
                    </span>
                  </td>
                  <td className="py-3.5 text-muted-foreground text-xs font-mono">
                    {new Date(scan.timestamp).toLocaleTimeString()}
                  </td>
                  <td className="py-3.5">
                    <Link
                      to={`/scan/url?target=${encodeURIComponent(scan.url)}`}
                      className="p-2 rounded-lg hover:bg-secondary text-muted-foreground hover:text-emerald-400 transition-all inline-flex opacity-0 group-hover:opacity-100"
                    >
                      <Search size={14} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
