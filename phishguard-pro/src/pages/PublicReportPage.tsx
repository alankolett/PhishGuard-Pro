import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Shield, ExternalLink, ArrowLeft, Globe, Lock, BrainCircuit, AlertTriangle } from 'lucide-react';
import { ThreatScoreGauge } from '@/components/ThreatScoreGauge';
import { VerdictBadge } from '@/components/VerdictBadge';
import { mockRecentScans } from '@/data/mockData';
import type { ScanResult } from '@/types';

export const PublicReportPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [scan, setScan] = useState<ScanResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate API fetch
    const found = mockRecentScans.find((s) => s.id === id) || mockRecentScans[0];
    setTimeout(() => {
      setScan({ ...found, id: id || 'unknown' });
      setLoading(false);
    }, 600);
  }, [id]);

  // Dynamic meta (best-effort in SPA)
  useEffect(() => {
    if (scan) {
      document.title = `PhishGuard Report: ${scan.url} — Score ${scan.threatScore}/100`;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', `Security analysis for ${scan.url}. Threat Score: ${scan.threatScore}/100. Verdict: ${scan.verdict.toUpperCase()}.`);
    }
    return () => {
      document.title = 'PhishGuard Pro';
    };
  }, [scan]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-border border-t-emerald-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!scan) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">
        Report not found.
      </div>
    );
  }



  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Branding Header */}
      <header className="border-b border-border bg-background/80 backdrop-blur-md">
        <div className="max-w-3xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-emerald-500/10">
              <Shield size={20} className="text-emerald-500" />
            </div>
            <div>
              <h1 className="text-base font-bold text-foreground tracking-tight">PhishGuard</h1>
              <p className="text-[10px] text-emerald-500 font-medium uppercase tracking-wider">Security Report</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/scan/url')}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
          >
            <ExternalLink size={14} />
            Scan Your Own URL
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-10 space-y-8">
        {/* URL Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2 text-muted-foreground text-sm">
            <Globe size={14} />
            <span className="font-mono">{scan.url}</span>
          </div>
          <p className="text-xs text-muted-foreground">Report ID: <span className="font-mono">{scan.id}</span></p>
        </div>

        {/* Score + Verdict */}
        <div className="flex flex-col items-center gap-6">
          <ThreatScoreGauge score={scan.threatScore} animated />
          <VerdictBadge verdict={scan.verdict} size="lg" />
        </div>

        {/* Key Findings */}
        <div className="bg-secondary/40 border border-border/50 rounded-xl p-6 space-y-4">
          <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <AlertTriangle size={16} className="text-amber-400" />
            Key Findings
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3 rounded-lg bg-background/50 border border-border">
              <div className="flex items-center gap-2 mb-1">
                <Globe size={12} className="text-blue-400" />
                <span className="text-xs text-muted-foreground">Domain Age</span>
              </div>
              <span className="text-sm font-mono text-foreground/80">
                {scan.domainInfo?.ageDays ?? 'N/A'} days
              </span>
            </div>
            <div className="p-3 rounded-lg bg-background/50 border border-border">
              <div className="flex items-center gap-2 mb-1">
                <Lock size={12} className={scan.sslDetails?.isValid ? 'text-emerald-400' : 'text-red-400'} />
                <span className="text-xs text-muted-foreground">SSL Status</span>
              </div>
              <span className="text-sm font-mono text-foreground/80">
                {scan.sslDetails?.isValid ? 'Valid' : 'Invalid / Expired'}
              </span>
            </div>
            <div className="p-3 rounded-lg bg-background/50 border border-border">
              <div className="flex items-center gap-2 mb-1">
                <Shield size={12} className="text-red-400" />
                <span className="text-xs text-muted-foreground">VirusTotal</span>
              </div>
              <span className="text-sm font-mono text-foreground/80">
                {scan.virusTotal?.positives ?? 0}/{scan.virusTotal?.total ?? 0} detections
              </span>
            </div>
          </div>
        </div>

        {/* AI Analysis */}
        {scan.aiExplanation && (
          <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-3">
              <BrainCircuit size={16} className="text-amber-400" />
              <h2 className="text-sm font-semibold text-amber-400">AI Analysis</h2>
            </div>
            <blockquote className="text-sm text-foreground/80 leading-relaxed border-l-2 border-amber-500/30 pl-4">
              {scan.aiExplanation}
            </blockquote>
          </div>
        )}

        {/* Disclaimer */}
        <div className="text-center pt-6 border-t border-border">
          <p className="text-xs text-muted-foreground">
            This report was generated automatically by PhishGuard Pro AI. 
            Results are for informational purposes only.
          </p>
          <button
            onClick={() => navigate('/')}
            className="mt-4 inline-flex items-center gap-1 text-xs text-emerald-500 hover:text-emerald-400 transition-colors"
          >
            <ArrowLeft size={12} />
            Back to PhishGuard
          </button>
        </div>
      </main>
    </div>
  );
};
