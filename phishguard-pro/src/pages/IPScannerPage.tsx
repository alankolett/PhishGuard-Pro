import React, { useState, useCallback } from 'react';
import {
  ShieldCheck,
  Server,
  MapPin,
  Network,
  AlertTriangle,
  Clock,
  Terminal,
  Radio,
  Wifi,
  Building2,
  Hash,
  ScanLine,
  Loader2,
} from 'lucide-react';
import { ThreatScoreGauge } from '@/components/ThreatScoreGauge';

// Types
interface IPReputationResult {
  ip: string;
  isp: string;
  organization: string;
  hostname: string;
  location: {
    country: string;
    countryCode: string;
    countryFlag: string;
    region: string;
    city: string;
    timezone: string;
    lat: number;
    lon: number;
  };
  network: {
    asn: string;
    bgpPrefix: string;
    isp: string;
    org: string;
  };
  reputation: {
    score: number;
    abuseConfidence: number;
    usageType: string;
    reportsCount: number;
    tags: string[];
    isTor: boolean;
  };
  reports: Array<{
    date: string;
    category: string;
    comment: string;
  }>;
  ports: number[];
}

// Mock data generator
const generateMockIPResult = (ip: string): IPReputationResult => ({
  ip,
  isp: 'DigitalOcean, LLC',
  organization: 'DigitalOcean',
  hostname: 'tor-exit.digitalocean.com',
  location: {
    country: 'Netherlands',
    countryCode: 'NL',
    countryFlag: '🇳🇱',
    region: 'North Holland',
    city: 'Amsterdam',
    timezone: 'Europe/Amsterdam',
    lat: 52.3676,
    lon: 4.9041,
  },
  network: {
    asn: 'AS14061',
    bgpPrefix: '185.220.101.0/24',
    isp: 'DigitalOcean',
    org: 'DigitalOcean, LLC',
  },
  reputation: {
    score: 87,
    abuseConfidence: 92,
    usageType: 'Tor Exit Node',
    reportsCount: 147,
    tags: ['tor', 'proxy', 'vpn', 'datacenter'],
    isTor: true,
  },
  reports: [
    { date: '2026-06-10', category: 'Spam', comment: 'Mass spam campaign originating from this IP' },
    { date: '2026-06-08', category: 'Brute Force', comment: 'SSH brute force attempts against multiple hosts' },
    { date: '2026-06-05', category: 'Port Scan', comment: 'Aggressive port scanning detected on /24 subnet' },
    { date: '2026-06-02', category: 'Tor', comment: 'Confirmed Tor exit node traffic observed' },
    { date: '2026-05-28', category: 'Malware', comment: 'C2 beaconing traffic detected' },
  ],
  ports: [22, 80, 443, 9050, 9051, 9001],
});

const UsageTypeConfig: Record<string, { color: string; bg: string; border: string; icon: React.ElementType }> = {
  'Data Center': { color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20', icon: Server },
  'ISP': { color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', icon: Wifi },
  'VPN': { color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20', icon: Network },
  'Tor Exit Node': { color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20', icon: AlertTriangle },
  'Residential': { color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', icon: Building2 },
  'Corporate': { color: 'text-muted-foreground', bg: 'bg-secondary', border: 'border-border', icon: Building2 },
};

const TagConfig: Record<string, { color: string; bg: string }> = {
  tor: { color: 'text-red-400', bg: 'bg-red-500/10' },
  proxy: { color: 'text-purple-400', bg: 'bg-purple-500/10' },
  vpn: { color: 'text-blue-400', bg: 'bg-blue-500/10' },
  datacenter: { color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
  residential: { color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  default: { color: 'text-muted-foreground', bg: 'bg-secondary' },
};

export const IPScannerPage: React.FC = () => {
  const [ip, setIp] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<IPReputationResult | null>(null);

  const isValidIP = (val: string) => {
    const ipv4 = /^(\d{1,3}\.){3}\d{1,3}$/;
    const ipv6 = /^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/;
    return ipv4.test(val) || ipv6.test(val);
  };

  const handleAnalyze = useCallback(async () => {
    if (!isValidIP(ip)) return;
    setLoading(true);
    setResult(null);
    await new Promise((r) => setTimeout(r, 1500));
    setResult(generateMockIPResult(ip));
    setLoading(false);
  }, [ip]);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-lg bg-emerald-500/10">
          <ShieldCheck size={22} className="text-emerald-500" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">IP Reputation Checker</h1>
          <p className="text-sm text-muted-foreground">Analyze IP reputation, geolocation, and abuse history</p>
        </div>
      </div>

      {/* Input */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Terminal size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={ip}
            onChange={(e) => setIp(e.target.value)}
            placeholder="Enter IP address (e.g., 185.220.101.42)"
            className="w-full pl-11 pr-4 py-3.5 bg-card/80 border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/50 font-mono text-sm transition-all"
          />
        </div>
        <button
          onClick={handleAnalyze}
          disabled={!isValidIP(ip) || loading}
          className="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-secondary disabled:text-muted-foreground text-white rounded-xl text-sm font-semibold transition-all flex items-center gap-2 active:scale-95"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <ScanLine size={16} />}
          Analyze
        </button>
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-2 border-border border-t-emerald-500 animate-spin" />
            <ShieldCheck size={20} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-emerald-500" />
          </div>
          <p className="text-sm text-muted-foreground animate-pulse">Querying IP reputation databases...</p>
        </div>
      )}

      {result && !loading && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Top Grid: Left 60% / Right 40% */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* LEFT COLUMN — 60% */}
            <div className="lg:col-span-3 space-y-4">
              {/* IP Info Card */}
              <div className="glass-card rounded-xl p-5 hover:border-border transition-all">
                <div className="flex items-center gap-2 mb-4 text-muted-foreground">
                  <Server size={14} />
                  <span className="text-xs font-semibold uppercase tracking-wider">IP Information</span>
                </div>
                <div className="flex items-baseline gap-3 mb-4">
                  <h2 className="text-3xl font-bold font-mono text-foreground">{result.ip}</h2>
                  <span className="px-2 py-0.5 rounded bg-secondary text-[10px] font-mono text-muted-foreground uppercase">
                    IPv4
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3 rounded-lg bg-card/50">
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider block mb-1">ISP</span>
                    <span className="text-sm font-medium text-foreground">{result.isp}</span>
                  </div>
                  <div className="p-3 rounded-lg bg-card/50">
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider block mb-1">Organization</span>
                    <span className="text-sm font-medium text-foreground">{result.organization}</span>
                  </div>
                  <div className="p-3 rounded-lg bg-card/50">
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider block mb-1">Hostname</span>
                    <span className="text-sm font-mono text-foreground">{result.hostname}</span>
                  </div>
                </div>
              </div>

              {/* Location Card */}
              <div className="glass-card rounded-xl p-5 hover:border-border transition-all">
                <div className="flex items-center gap-2 mb-4 text-muted-foreground">
                  <MapPin size={14} />
                  <span className="text-xs font-semibold uppercase tracking-wider">Geolocation</span>
                </div>
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-4xl">{result.location.countryFlag}</span>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">{result.location.country}</h3>
                    <p className="text-xs text-muted-foreground">{result.location.countryCode} • {result.location.timezone}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-lg bg-card/50">
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider block mb-1">Region</span>
                    <span className="text-sm text-foreground">{result.location.region}</span>
                  </div>
                  <div className="p-3 rounded-lg bg-card/50">
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider block mb-1">City</span>
                    <span className="text-sm text-foreground">{result.location.city}</span>
                  </div>
                  <div className="p-3 rounded-lg bg-card/50">
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider block mb-1">Latitude</span>
                    <span className="text-sm font-mono text-foreground">{result.location.lat}</span>
                  </div>
                  <div className="p-3 rounded-lg bg-card/50">
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider block mb-1">Longitude</span>
                    <span className="text-sm font-mono text-foreground">{result.location.lon}</span>
                  </div>
                </div>
              </div>

              {/* Network Card */}
              <div className="glass-card rounded-xl p-5 hover:border-border transition-all">
                <div className="flex items-center gap-2 mb-4 text-muted-foreground">
                  <Network size={14} />
                  <span className="text-xs font-semibold uppercase tracking-wider">Network</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-lg bg-card/50">
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider block mb-1">ASN</span>
                    <span className="text-sm font-mono text-emerald-400">{result.network.asn}</span>
                  </div>
                  <div className="p-3 rounded-lg bg-card/50">
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider block mb-1">BGP Prefix</span>
                    <span className="text-sm font-mono text-foreground">{result.network.bgpPrefix}</span>
                  </div>
                  <div className="p-3 rounded-lg bg-card/50">
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider block mb-1">ISP</span>
                    <span className="text-sm text-foreground">{result.network.isp}</span>
                  </div>
                  <div className="p-3 rounded-lg bg-card/50">
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider block mb-1">Organization</span>
                    <span className="text-sm text-foreground">{result.network.org}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN — 40% */}
            <div className="lg:col-span-2 space-y-4">
              {/* Reputation Score */}
              <div className="glass-card rounded-xl p-5 flex flex-col items-center hover:border-border transition-all">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Reputation Score</span>
                <ThreatScoreGauge score={result.reputation.score} size={150} animated />
              </div>

              {/* Abuse Confidence */}
              <div className="glass-card rounded-xl p-5 hover:border-border transition-all">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Abuse Confidence</span>
                  <span className="text-sm font-mono font-bold text-red-400">{result.reputation.abuseConfidence}%</span>
                </div>
                <div className="h-2.5 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 to-red-500 rounded-full transition-all duration-1000"
                    style={{ width: `${result.reputation.abuseConfidence}%` }}
                  />
                </div>
                <p className="text-[10px] text-muted-foreground mt-2">
                  Based on {result.reputation.reportsCount} abuse reports in the last 90 days
                </p>
              </div>

              {/* Usage Type */}
              <div className="glass-card rounded-xl p-5 hover:border-border transition-all">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-3">Usage Type</span>
                <UsageTypeBadge type={result.reputation.usageType} />
              </div>

              {/* Tags */}
              <div className="glass-card rounded-xl p-5 hover:border-border transition-all">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-3">Tags</span>
                <div className="flex flex-wrap gap-2">
                  {result.reputation.tags.map((tag) => {
                    const cfg = TagConfig[tag] || TagConfig.default;
                    return (
                      <span
                        key={tag}
                        className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize border border-border/50 ${cfg.color} ${cfg.bg}`}
                      >
                        {tag}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Tor Badge */}
              <div className={`rounded-xl p-4 border transition-all ${result.reputation.isTor ? 'bg-red-500/5 border-red-500/20' : 'bg-emerald-500/5 border-emerald-500/20'}`}>
                <div className="flex items-center gap-2">
                  <Radio size={16} className={result.reputation.isTor ? 'text-red-400' : 'text-emerald-400'} />
                  <span className="text-sm font-medium text-foreground">Tor Exit Node</span>
                  <span className={`ml-auto px-2 py-0.5 rounded text-[10px] font-bold uppercase ${result.reputation.isTor ? 'bg-red-500/10 text-red-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                    {result.reputation.isTor ? 'Yes' : 'No'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* BOTTOM SECTION */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Abuse Reports */}
            <div className="glass-card rounded-xl p-5 hover:border-border transition-all">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <AlertTriangle size={14} />
                  <span className="text-xs font-semibold uppercase tracking-wider">Recent Abuse Reports</span>
                </div>
                <span className="text-xs text-muted-foreground font-mono">{result.reputation.reportsCount} total</span>
              </div>
              <div className="space-y-2">
                {result.reports.slice(0, 5).map((report, i) => (
                  <div key={i} className="p-3 rounded-lg bg-card/50 border border-border/50 hover:border-border transition-colors">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-red-400 uppercase tracking-wider">{report.category}</span>
                      <span className="text-[10px] text-muted-foreground font-mono">{report.date}</span>
                    </div>
                    <p className="text-xs text-foreground/80 leading-relaxed">{report.comment}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Open Ports */}
            <div className="glass-card rounded-xl p-5 hover:border-border transition-all">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <PortIcon size={14} />
                  <span className="text-xs font-semibold uppercase tracking-wider">Open Ports History</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {result.ports.map((port) => (
                  <span
                    key={port}
                    className="px-3 py-1.5 rounded-lg bg-card/50 border border-border text-sm font-mono text-foreground hover:border-emerald-500/30 hover:text-emerald-400 transition-colors cursor-default"
                  >
                    {port}
                    <span className="text-[10px] text-muted-foreground ml-1">
                      {port === 22 && 'SSH'}
                      {port === 80 && 'HTTP'}
                      {port === 443 && 'HTTPS'}
                      {port === 9050 && 'Tor SOCKS'}
                      {port === 9051 && 'Tor Control'}
                      {port === 9001 && 'Tor OR'}
                    </span>
                  </span>
                ))}
              </div>
              <div className="mt-4 p-3 rounded-lg bg-amber-500/5 border border-amber-500/20">
                <div className="flex items-center gap-2">
                  <Clock size={12} className="text-amber-400" />
                  <span className="text-xs text-amber-400">Last scanned: 2 hours ago</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const UsageTypeBadge: React.FC<{ type: string }> = ({ type }) => {
  const config = UsageTypeConfig[type] || UsageTypeConfig['Corporate'];
  const Icon = config.icon;

  return (
    <div className={`flex items-center gap-3 p-3 rounded-lg border ${config.bg} ${config.border}`}>
      <div className={`p-2 rounded-md ${config.bg}`}>
        <Icon size={18} className={config.color} />
      </div>
      <div>
        <span className={`text-sm font-bold ${config.color}`}>{type}</span>
        <p className="text-[10px] text-muted-foreground mt-0.5">Identified usage classification</p>
      </div>
    </div>
  );
};

// Port icon shim (lucide doesn't have Port, use Hash as fallback)
const PortIcon = ({ size, className }: { size?: number; className?: string }) => (
  <Hash size={size} className={className} />
);
