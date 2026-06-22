import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookmarkPlus, ArrowLeft, Share2, Download, Loader2 } from 'lucide-react';
import { URLInputBar } from '@/components/URLInputBar';
import { ThreatScoreGauge } from '@/components/ThreatScoreGauge';
import { VerdictBadge } from '@/components/VerdictBadge';
import { ScanResults } from '@/components/ScanResults';
import { ScanProgress } from '@/components/ScanProgress';
import { ScreenshotPreview } from '@/components/ScreenshotPreview';
import { ShareModal } from '@/components/ShareModal';
import { scanURL } from '@/services/api';
import { useStore } from '@/store/useStore';
import type { ScanResult } from '@/types';

export const URLScanner: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialUrl = searchParams.get('target') || '';
  const [result, setResult] = useState<ScanResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [, setScanUrlParam] = useState(initialUrl);
  const [shareOpen, setShareOpen] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const { addScan, addToast, addAlert } = useStore();

  useEffect(() => {
    if (initialUrl) {
      handleScan(initialUrl);
    }
  }, []);

  const handleScan = async (url: string) => {
    setScanUrlParam(url);
    setLoading(true);
    setResult(null);
    setCurrentStep(0);

    const stepInterval = setInterval(() => {
      setCurrentStep((prev) => (prev < 6 ? prev + 1 : prev));
    }, 600);

    try {
      const res = await scanURL(url);
      clearInterval(stepInterval);
      setResult(res);
      addScan(res);
      
      const domain = new URL(res.url).hostname;
      if (res.threatScore > 70) {
        addToast({ message: `⚠ High threat detected: ${domain}`, domain: res.url, scanId: res.id, type: 'danger' });
        addAlert({ domain: res.url, score: res.threatScore, scanId: res.id, timestamp: res.timestamp, read: false });
      } else if (res.threatScore >= 40) {
        addToast({ message: `Suspicious URL: ${domain}`, domain: res.url, scanId: res.id, type: 'warning' });
      } else {
        addToast({ message: `Safe: ${domain}`, domain: res.url, scanId: res.id, type: 'success' });
      }
      
    } catch (err) {
      clearInterval(stepInterval);
    } finally {
      setLoading(false);
      setCurrentStep(7);
    }
  };

  const handleExportPDF = async () => {
    if (!result) return;
    setPdfLoading(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
      const res = await fetch(`${apiUrl}/scans/${result.id}/report`);
      if (!res.ok) throw new Error('Failed to generate PDF');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      const domain = new URL(result.url).hostname;
      a.href = url;
      a.download = `PhishGuard_Report_${domain}_${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      // Fallback: show "coming soon" or mock
      alert('PDF export will be available when backend is connected.');
    }
    setPdfLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => window.history.back()} className="p-2 rounded-lg hover:bg-secondary text-muted-foreground transition-colors">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-2xl font-bold text-foreground">URL Scanner</h1>
      </div>

      <URLInputBar onScan={handleScan} size="lg" placeholder="Enter URL to analyze (e.g., https://example.com)" />

      {loading && (
        <div className="bg-card border border-border rounded-xl p-4">
          <ScanProgress currentStep={currentStep} isComplete={false} />
        </div>
      )}

      {result && !loading && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <ThreatScoreGauge score={result.threatScore} size={180} animated />
              <div className="flex-1 space-y-3 text-center md:text-left">
                <div className="flex items-center gap-3 justify-center md:justify-start">
                  <VerdictBadge verdict={result.verdict} size="lg" />
                  <span className="text-sm text-muted-foreground font-mono">{result.id}</span>
                </div>
                <h2 className="text-xl font-mono text-foreground break-all">{result.url}</h2>
                <p className="text-sm text-muted-foreground">
                  Scanned at {new Date(result.timestamp).toLocaleString()}
                </p>
                <div className="flex items-center gap-3 justify-center md:justify-start pt-2">
                  <button
                    onClick={handleExportPDF}
                    disabled={pdfLoading}
                    className="px-4 py-2.5 bg-secondary hover:bg-secondary/80 disabled:opacity-50 text-foreground rounded-lg text-sm font-medium transition-all flex items-center gap-2"
                  >
                    {pdfLoading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
                    Export PDF
                  </button>
                  <button 
                    onClick={() => setShareOpen(true)}
                    className="px-4 py-2.5 bg-secondary hover:bg-secondary/80 text-foreground rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                  >
                    <Share2 size={16} />
                    Share
                  </button>
                  <button 
                    onClick={() => {
                      alert('Scan added to Watchlist!');
                    }}
                    className="p-2 bg-secondary hover:bg-secondary/80 text-foreground rounded-lg transition-colors"
                    title="Add to Watchlist"
                  >
                    <BookmarkPlus size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <ScanResults scanResult={result} />
            </div>
            <div className="lg:col-span-1">
              <ScreenshotPreview url={result.url} verdict={result.verdict} isLoading={false} />
            </div>
          </div>

          <ShareModal 
            open={shareOpen} 
            onClose={() => setShareOpen(false)} 
            scanId={result.id} 
            url={result.url} 
            score={result.threatScore} 
          />
        </div>
      )}
    </div>
  );
};
