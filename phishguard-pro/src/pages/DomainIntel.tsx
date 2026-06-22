import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Globe, Lock, Server, MapPin, Calendar, Shield } from 'lucide-react';
import { getDomainIntel } from '@/services/api';
import { ThreatScoreGauge } from '@/components/ThreatScoreGauge';
import { VerdictBadge } from '@/components/VerdictBadge';
// import { mockDomainIntel } from '@/data/mockData';
import type { DomainIntel as DomainIntelType } from '@/types';

export const DomainIntel: React.FC = () => {
  const { domain } = useParams<{ domain: string }>();
  const [intel, setIntel] = useState<DomainIntelType | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const data = await getDomainIntel(domain || 'example.com');
      setIntel(data);
      setLoading(false);
    };
    load();
  }, [domain]);

  if (loading) return <div className="text-center py-20 text-muted-foreground">Loading domain intelligence...</div>;
  if (!intel) return <div className="text-center py-20 text-red-400">Failed to load domain data.</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-xl bg-emerald-500/10">
          <Globe size={24} className="text-emerald-500" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground font-mono">{intel.domain}</h1>
          <p className="text-sm text-muted-foreground">Domain Intelligence Report</p>
        </div>
        <div className="ml-auto">
          <VerdictBadge verdict={intel.reputation.trustScore < 30 ? 'phishing' : intel.reputation.trustScore < 70 ? 'suspicious' : 'safe'} size="md" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <Shield size={14} />
            Reputation Score
          </h3>
          <ThreatScoreGauge score={100 - intel.reputation.trustScore} size={140} animated />
          <div className="mt-3 flex flex-wrap gap-2">
            {intel.reputation.categories.map((cat) => (
              <span key={cat} className="px-2 py-1 rounded bg-red-500/10 text-red-400 text-xs font-medium">
                {cat}
              </span>
            ))}
          </div>
        </div>

        <div className="md:col-span-2 bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <Lock size={14} />
            WHOIS Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-sm">
            <div className="p-3 rounded-lg bg-background/50">
              <span className="text-muted-foreground block text-xs mb-1">Registrar</span>
              <span className="text-foreground/90">{intel.whois.registrar}</span>
            </div>
            <div className="p-3 rounded-lg bg-background/50">
              <span className="text-muted-foreground block text-xs mb-1">Organization</span>
              <span className="text-foreground/90">{intel.whois.organization}</span>
            </div>
            <div className="p-3 rounded-lg bg-background/50">
              <span className="text-muted-foreground block text-xs mb-1">Created</span>
              <span className="text-foreground/90">{intel.whois.createdDate}</span>
            </div>
            <div className="p-3 rounded-lg bg-background/50">
              <span className="text-muted-foreground block text-xs mb-1">Expires</span>
              <span className="text-foreground/90">{intel.whois.expiryDate}</span>
            </div>
            <div className="p-3 rounded-lg bg-background/50">
              <span className="text-muted-foreground block text-xs mb-1">Age</span>
              <span className={intel.whois.ageDays < 30 ? 'text-red-400' : 'text-foreground/90'}>
                {intel.whois.ageDays} days
              </span>
            </div>
            <div className="p-3 rounded-lg bg-background/50">
              <span className="text-muted-foreground block text-xs mb-1">Country</span>
              <span className="text-foreground/90">{intel.whois.country}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <Server size={14} />
            DNS Records
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm font-mono">
              <thead>
                <tr className="text-muted-foreground border-b border-border text-left">
                  <th className="pb-2">Type</th>
                  <th className="pb-2">Value</th>
                  <th className="pb-2 text-right">TTL</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {intel.dns.map((rec, i) => (
                  <tr key={i}>
                    <td className="py-2">
                      <span className="px-1.5 py-0.5 rounded bg-secondary text-xs text-foreground/90">{rec.type}</span>
                    </td>
                    <td className="py-2 text-foreground/90 truncate max-w-[200px]">{rec.value}</td>
                    <td className="py-2 text-right text-muted-foreground">{rec.ttl}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <MapPin size={14} />
            IP Geolocation
          </h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{intel.ipGeo.countryCode === 'NL' ? '🇳🇱' : '🏳️'}</span>
              <div>
                <p className="text-sm font-medium text-foreground">{intel.ipGeo.country}</p>
                <p className="text-xs text-muted-foreground">{intel.ipGeo.city}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 font-mono text-sm">
              <div className="p-2.5 rounded-lg bg-background/50">
                <span className="text-muted-foreground text-xs block">IP Address</span>
                <span className="text-foreground/90">{intel.ipGeo.ip}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-background/50">
                <span className="text-muted-foreground text-xs block">ISP</span>
                <span className="text-foreground/90">{intel.ipGeo.isp}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-background/50">
                <span className="text-muted-foreground text-xs block">Latitude</span>
                <span className="text-foreground/90">{intel.ipGeo.lat}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-background/50">
                <span className="text-muted-foreground text-xs block">Longitude</span>
                <span className="text-foreground/90">{intel.ipGeo.lon}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
          <Lock size={14} />
          SSL Certificate
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 font-mono text-sm">
          <div className="p-3 rounded-lg bg-background/50">
            <span className="text-muted-foreground text-xs block mb-1">Issuer</span>
            <span className="text-foreground/90">{intel.ssl.issuer}</span>
          </div>
          <div className="p-3 rounded-lg bg-background/50">
            <span className="text-muted-foreground text-xs block mb-1">Subject</span>
            <span className="text-foreground/90">{intel.ssl.subject}</span>
          </div>
          <div className="p-3 rounded-lg bg-background/50">
            <span className="text-muted-foreground text-xs block mb-1">Valid From</span>
            <span className="text-foreground/90">{intel.ssl.validFrom}</span>
          </div>
          <div className="p-3 rounded-lg bg-background/50">
            <span className="text-muted-foreground text-xs block mb-1">Valid To</span>
            <span className="text-foreground/90">{intel.ssl.validTo}</span>
          </div>
          <div className="p-3 rounded-lg bg-background/50">
            <span className="text-muted-foreground text-xs block mb-1">Algorithm</span>
            <span className="text-foreground/90">{intel.ssl.signatureAlgorithm}</span>
          </div>
          <div className="p-3 rounded-lg bg-background/50">
            <span className="text-muted-foreground text-xs block mb-1">Days Remaining</span>
            <span className={intel.ssl.daysRemaining < 30 ? 'text-amber-400' : 'text-foreground/90'}>
              {intel.ssl.daysRemaining}
            </span>
          </div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
          <Calendar size={14} />
          Historical Data
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-muted-foreground border-b border-border text-left">
                <th className="pb-2">Date</th>
                <th className="pb-2">Score</th>
                <th className="pb-2">Verdict</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {intel.history.map((h, i) => (
                <tr key={i}>
                  <td className="py-2 text-muted-foreground font-mono">{h.date}</td>
                  <td className="py-2">
                    <span className={`font-mono font-bold ${h.score >= 70 ? 'text-red-400' : h.score >= 40 ? 'text-amber-400' : 'text-emerald-400'}`}>
                      {h.score}
                    </span>
                  </td>
                  <td className="py-2">
                    <VerdictBadge verdict={h.verdict} size="sm" />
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
