import React, { useState } from 'react';
import { Mail, Link2, AlertTriangle, Clock, CheckCircle, Loader2 } from 'lucide-react';
import { analyzeEmail } from '@/services/api';
import { VerdictBadge } from '@/components/VerdictBadge';
import { ThreatScoreGauge } from '@/components/ThreatScoreGauge';
import { mockEmailRaw } from '@/data/mockData';
import type { EmailAnalysis } from '@/types';

export const EmailAnalyzer: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'raw' | 'headers'>('raw');
  const [input, setInput] = useState(mockEmailRaw);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<EmailAnalysis | null>(null);

  const handleAnalyze = async () => {
    setLoading(true);
    const res = await analyzeEmail(input, activeTab === 'headers');
    setResult(res);
    setLoading(false);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Email Analyzer</h1>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="flex border-b border-border">
          <button
            onClick={() => setActiveTab('raw')}
            className={`px-6 py-3 text-sm font-medium transition-colors ${activeTab === 'raw' ? 'text-emerald-400 border-b-2 border-emerald-500 bg-emerald-500/5' : 'text-muted-foreground hover:text-foreground'}`}
          >
            Paste Raw Email
          </button>
          <button
            onClick={() => setActiveTab('headers')}
            className={`px-6 py-3 text-sm font-medium transition-colors ${activeTab === 'headers' ? 'text-emerald-400 border-b-2 border-emerald-500 bg-emerald-500/5' : 'text-muted-foreground hover:text-foreground'}`}
          >
            Paste Headers Only
          </button>
        </div>
        <div className="p-4">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={activeTab === 'raw' ? 'Paste full raw email including headers and body...' : 'Paste email headers only...'}
            className="w-full h-64 bg-background border border-border rounded-lg p-4 text-sm font-mono text-foreground/90 placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/50 resize-none"
          />
          <div className="flex justify-end mt-3">
            <button
              onClick={handleAnalyze}
              disabled={loading || !input.trim()}
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Mail size={16} />}
              Analyze Email
            </button>
          </div>
        </div>
      </div>

      {result && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-card border border-border rounded-xl p-5 text-center">
              <ThreatScoreGauge score={result.spoofingRisk} size={140} animated />
              <p className="text-sm text-muted-foreground mt-2">Spoofing Risk</p>
            </div>
            <div className="md:col-span-2 bg-card border border-border rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-foreground">Analysis Results</h3>
                <VerdictBadge verdict={result.verdict} size="md" />
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-background/50">
                  <div className={`p-2 rounded-lg ${result.urgencyDetected ? 'bg-red-500/10 text-red-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                    {result.urgencyDetected ? <AlertTriangle size={18} /> : <CheckCircle size={18} />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Urgency Language</p>
                    <p className="text-xs text-muted-foreground">{result.urgencyDetected ? 'Detected' : 'Not detected'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg bg-background/50">
                  <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
                    <Clock size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Sender</p>
                    <p className="text-xs text-muted-foreground font-mono truncate max-w-[200px]">{result.sender}</p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-foreground/90 mb-2 flex items-center gap-2">
                  <Link2 size={14} />
                  Extracted Links ({result.links.length})
                </h4>
                <div className="space-y-2">
                  {result.links.map((link, i) => (
                    <div key={i} className="flex items-center justify-between p-2.5 rounded-lg bg-background/50 border border-border">
                      <span className="text-sm font-mono text-foreground/90 truncate max-w-[60%]">{link.url}</span>
                      <div className="flex items-center gap-3">
                        <span className={`text-sm font-mono font-bold ${link.score >= 70 ? 'text-red-400' : link.score >= 40 ? 'text-amber-400' : 'text-emerald-400'}`}>
                          {link.score}
                        </span>
                        <VerdictBadge verdict={link.verdict} size="sm" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-lg bg-background/50 border border-border">
                <p className="text-sm font-medium text-foreground/90 mb-1">AI Verdict</p>
                <p className="text-sm text-muted-foreground leading-relaxed">{result.aiExplanation}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
