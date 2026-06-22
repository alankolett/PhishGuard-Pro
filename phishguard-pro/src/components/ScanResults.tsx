import React, { useState } from 'react';
import {
  Globe,
  Lock,
  Server,
  Shield,
  BrainCircuit,
  ChevronDown,
  CheckCircle,
  AlertTriangle,
  ShieldAlert,
  Bot,
} from 'lucide-react';
import type { ScanResult } from '@/types';

interface AccordionSection {
  id: string;
  title: string;
  icon: React.ElementType;
  color: string;
  borderColor: string;
  bgColor: string;
  status: 'Clean' | 'Warning' | 'Danger';
  content: React.ReactNode;
}

interface Props {
  scanResult: ScanResult;
}

const StatusBadge: React.FC<{ status: 'Clean' | 'Warning' | 'Danger' }> = ({ status }) => {
  const styles = {
    Clean: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    Warning: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    Danger: 'bg-red-500/10 text-red-400 border-red-500/20',
  };
  const icons = {
    Clean: CheckCircle,
    Warning: AlertTriangle,
    Danger: ShieldAlert,
  };
  const Icon = icons[status];
  return (
    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border flex items-center gap-1 ${styles[status]}`}>
      <Icon size={10} />
      {status}
    </span>
  );
};

export const ScanResults: React.FC<Props> = ({ scanResult }) => {
  const [openSections, setOpenSections] = useState<Set<string>>(new Set(['domain']));

  const toggleSection = (id: string) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Derive quick stats
  const domainAge = scanResult.domainInfo?.ageDays ?? 0;
  const sslValid = scanResult.sslDetails?.isValid ?? false;
  const vtTotal = scanResult.virusTotal?.total ?? 0;
  const vtPositives = scanResult.virusTotal?.positives ?? 0;

  const sections: AccordionSection[] = [
    {
      id: 'domain',
      title: 'Domain Intelligence',
      icon: Globe,
      color: 'text-blue-400',
      borderColor: 'border-l-blue-500',
      bgColor: 'bg-blue-500/5',
      status: domainAge < 30 ? 'Warning' : 'Clean',
      content: (
        <div className="space-y-3 font-mono text-sm">
          <div className="grid grid-cols-2 gap-3">
            <div className="p-2.5 rounded-lg bg-secondary/50 border border-border/50">
              <span className="text-xs text-muted-foreground block">Registrar</span>
              <span className="text-foreground">{scanResult.domainInfo?.registrar || 'N/A'}</span>
            </div>
            <div className="p-2.5 rounded-lg bg-secondary/50 border border-border/50">
              <span className="text-xs text-muted-foreground block">Registrant</span>
              <span className="text-foreground">
                {scanResult.domainInfo?.country ? (
                  <>
                    {scanResult.domainInfo.country === 'US' && '🇺🇸'}
                    {scanResult.domainInfo.country === 'PA' && '🇵🇦'}
                    {scanResult.domainInfo.country === 'NL' && '🇳🇱'}
                    {scanResult.domainInfo.country === 'RU' && '🇷🇺'}
                    {scanResult.domainInfo.country === 'CN' && '🇨🇳'}{' '}
                    {scanResult.domainInfo.country}
                  </>
                ) : (
                  'N/A'
                )}
              </span>
            </div>
            <div className="p-2.5 rounded-lg bg-secondary/50 border border-border/50">
              <span className="text-xs text-muted-foreground block">Created</span>
              <span className="text-foreground">{scanResult.domainInfo?.createdDate || 'N/A'}</span>
            </div>
            <div className="p-2.5 rounded-lg bg-secondary/50 border border-border/50">
              <span className="text-xs text-muted-foreground block">Expires</span>
              <span className="text-foreground">{scanResult.domainInfo?.expiryDate || 'N/A'}</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'ssl',
      title: 'SSL Certificate',
      icon: Lock,
      color: sslValid ? 'text-emerald-400' : 'text-red-400',
      borderColor: sslValid ? 'border-l-emerald-500' : 'border-l-red-500',
      bgColor: sslValid ? 'bg-emerald-500/5' : 'bg-red-500/5',
      status: sslValid ? 'Clean' : 'Danger',
      content: (
        <div className="space-y-3 font-mono text-sm">
          <div className="grid grid-cols-2 gap-3">
            <div className="p-2.5 rounded-lg bg-secondary/50 border border-border/50">
              <span className="text-xs text-muted-foreground block">Issuer</span>
              <span className="text-foreground">{scanResult.sslDetails?.issuer || 'N/A'}</span>
            </div>
            <div className="p-2.5 rounded-lg bg-secondary/50 border border-border/50">
              <span className="text-xs text-muted-foreground block">Subject</span>
              <span className="text-foreground">{scanResult.sslDetails?.subject || 'N/A'}</span>
            </div>
            <div className="p-2.5 rounded-lg bg-secondary/50 border border-border/50">
              <span className="text-xs text-muted-foreground block">Valid From</span>
              <span className="text-foreground">{scanResult.sslDetails?.validFrom || 'N/A'}</span>
            </div>
            <div className="p-2.5 rounded-lg bg-secondary/50 border border-border/50">
              <span className="text-xs text-muted-foreground block">Valid To</span>
              <span className="text-foreground">{scanResult.sslDetails?.validTo || 'N/A'}</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'dns',
      title: 'DNS Records',
      icon: Server,
      color: 'text-indigo-400',
      borderColor: 'border-l-indigo-500',
      bgColor: 'bg-indigo-500/5',
      status: 'Clean',
      content: scanResult.dnsRecords && scanResult.dnsRecords.length > 0 ? (
        <div className="space-y-2">
          <table className="w-full text-sm font-mono">
            <thead>
              <tr className="text-muted-foreground border-b border-border">
                <th className="text-left py-2 font-medium">Type</th>
                <th className="text-left py-2 font-medium">Value</th>
                <th className="text-right py-2 font-medium">TTL</th>
              </tr>
            </thead>
            <tbody>
              {scanResult.dnsRecords.map((rec: any, i: number) => (
                <tr key={i} className="border-b border-border/50 text-foreground/90">
                  <td className="py-2">
                    <span className="px-2 py-1 rounded bg-secondary text-xs text-foreground">{rec.type}</span>
                  </td>
                  <td className="py-2 truncate max-w-[200px] text-foreground">{rec.value}</td>
                  <td className="py-2 text-right text-muted-foreground">{rec.ttl}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-muted-foreground text-sm">No DNS records available.</p>
      ),
    },
    {
      id: 'virustotal',
      title: 'VirusTotal Result',
      icon: Shield,
      color: vtPositives === 0 ? 'text-emerald-400' : 'text-red-400',
      borderColor: vtPositives === 0 ? 'border-l-emerald-500' : 'border-l-red-500',
      bgColor: vtPositives === 0 ? 'bg-emerald-500/5' : 'bg-red-500/5',
      status: vtPositives === 0 ? 'Clean' : 'Danger',
      content: scanResult.virusTotal ? (
        <div className="space-y-4">
          <div className="flex items-center gap-4 bg-secondary/50 border border-border/50 p-4 rounded-lg">
            <div className="text-center px-4 border-r border-border">
              <div className={`text-3xl font-bold ${vtPositives > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                {vtPositives}
              </div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider font-bold mt-1">Detections</div>
            </div>
            <div className="text-center px-4 border-r border-border">
              <div className="text-3xl font-bold text-foreground">{vtTotal}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider font-bold mt-1">Engines</div>
            </div>
            <div className="flex-1 px-4">
              <div className="flex justify-between text-xs text-muted-foreground mb-2 font-mono">
                <span>Safe</span>
                <span>Malicious</span>
              </div>
              <div className="h-2.5 bg-secondary rounded-full overflow-hidden shadow-inner">
                <div
                  className={`h-full rounded-full transition-all duration-1000 ${vtPositives > 0 ? 'bg-gradient-to-r from-red-500 to-red-400' : 'bg-gradient-to-r from-emerald-500 to-emerald-400'}`}
                  style={{ width: `${vtTotal ? Math.max(5, (vtPositives / vtTotal) * 100) : 0}%` }}
                />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {Object.entries(scanResult.virusTotal.scans).slice(0, 6).map(([engine, scan]: [string, any]) => (
              <div key={engine} className="flex items-center justify-between p-2 rounded-lg bg-card border border-border border border-border/50 text-sm font-mono">
                <span className="text-muted-foreground flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${scan.detected ? 'bg-red-500' : 'bg-emerald-500'}`} />
                  {engine}
                </span>
                <span className={scan.detected ? 'text-red-400 font-bold' : 'text-emerald-400'}>
                  {scan.detected ? scan.result : 'Clean'}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="text-muted-foreground text-sm">No VirusTotal data available.</p>
      ),
    },
    {
      id: 'ai',
      title: 'AI Analysis',
      icon: BrainCircuit,
      color: 'text-purple-400',
      borderColor: 'border-l-purple-500',
      bgColor: 'bg-purple-500/5',
      status: 'Clean',
      content: (
        <div className="text-sm text-foreground leading-relaxed p-4 bg-secondary/50 border border-border/50 rounded-lg border border-border/50 font-mono">
          <div className="flex gap-3 mb-2">
            <Bot className="text-purple-400" size={18} />
            <span className="text-purple-400 font-bold uppercase tracking-wider text-xs">Analysis Complete</span>
          </div>
          {scanResult.aiExplanation || 'No AI analysis available for this scan.'}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-3 mt-8">
      <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4 px-1">
        Detailed Analysis
      </h3>
      {sections.map((section) => {
        const Icon = section.icon;
        const isOpen = openSections.has(section.id);
        return (
          <div 
            key={section.id} 
            className={`border rounded-xl overflow-hidden transition-all duration-300 ${
              isOpen ? 'border-border glass-card shadow-lg' : 'border-border bg-card/50 hover:border-border'
            } border-l-4 ${section.borderColor}`}
          >
            <button
              onClick={() => toggleSection(section.id)}
              className="w-full flex items-center justify-between px-5 py-4 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className={`p-2 rounded-lg ${section.bgColor} ${section.color}`}>
                  <Icon size={18} />
                </div>
                <span className="font-semibold text-foreground">{section.title}</span>
              </div>
              
              <div className="flex items-center gap-4">
                <StatusBadge status={section.status} />
                <div className={`p-1 rounded-full transition-colors ${isOpen ? 'bg-secondary text-foreground' : 'text-muted-foreground'}`}>
                  <ChevronDown
                    size={16}
                    className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                  />
                </div>
              </div>
            </button>
            <div 
              className={`transition-all duration-300 ease-in-out overflow-hidden ${
                isOpen ? 'max-h-[800px] opacity-100' : 'max-h-0 opacity-0'
              }`}
            >
              <div className="px-5 pb-5 pt-2">
                <div className="h-px w-full bg-secondary/50 mb-5" />
                {section.content}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
