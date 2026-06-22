import React, { useState } from 'react';
import { List, Download, Loader2, Trash2 } from 'lucide-react';
import { bulkScan, generateCSV, downloadFile } from '@/services/api';
import { useStore } from '@/store/useStore';
import { VerdictBadge } from '@/components/VerdictBadge';
// import type { BulkResult } from '@/types';

export const BulkChecker: React.FC = () => {
  const [urls, setUrls] = useState('');
  const [loading, setLoading] = useState(false);
  const { bulkResults, setBulkResults } = useStore();

  const handleScan = async () => {
    const urlList = urls.split('\n').map(u => u.trim()).filter(Boolean).slice(0, 20);
    if (urlList.length === 0) return;
    setLoading(true);
    const results = await bulkScan(urlList);
    setBulkResults(results);
    setLoading(false);
  };

  const handleExport = () => {
    const csv = generateCSV(bulkResults);
    downloadFile(csv, `phishguard-bulk-${Date.now()}.csv`, 'text/csv');
  };

  const getRowColor = (verdict: string) => {
    switch (verdict) {
      case 'phishing': return 'bg-red-500/5 hover:bg-red-500/10';
      case 'suspicious': return 'bg-amber-500/5 hover:bg-amber-500/10';
      default: return 'hover:bg-secondary/30';
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Bulk URL Checker</h1>

      <div className="bg-card border border-border rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <label className="text-sm font-medium text-foreground/90">Enter up to 20 URLs, one per line</label>
          <span className="text-xs text-muted-foreground">{urls.split('\n').filter(Boolean).length}/20</span>
        </div>
        <textarea
          value={urls}
          onChange={(e) => setUrls(e.target.value)}
          placeholder="https://example.com&#10;https://suspicious-site.net&#10;https://google.com"
          className="w-full h-40 bg-background border border-border rounded-lg p-4 text-sm font-mono text-foreground/90 placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/50 resize-none"
        />
        <div className="flex items-center justify-between mt-4">
          <button
            onClick={() => { setUrls(''); setBulkResults([]); }}
            className="px-4 py-2 text-sm text-muted-foreground hover:text-red-400 transition-colors flex items-center gap-2"
          >
            <Trash2 size={16} />
            Clear
          </button>
          <button
            onClick={handleScan}
            disabled={loading || !urls.trim()}
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <List size={16} />}
            Check All URLs
          </button>
        </div>
      </div>

      {bulkResults.length > 0 && (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <h3 className="text-sm font-semibold text-foreground">Results ({bulkResults.length})</h3>
            <button
              onClick={handleExport}
              className="px-3 py-1.5 bg-secondary hover:bg-secondary/80 text-foreground rounded-lg text-sm transition-colors flex items-center gap-2"
            >
              <Download size={14} />
              Export CSV
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-muted-foreground border-b border-border text-left bg-background/50">
                  <th className="px-4 py-3 font-medium">#</th>
                  <th className="px-4 py-3 font-medium">URL</th>
                  <th className="px-4 py-3 font-medium">Score</th>
                  <th className="px-4 py-3 font-medium">Verdict</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {bulkResults.map((res, i) => (
                  <tr key={res.id} className={`transition-colors ${getRowColor(res.verdict)}`}>
                    <td className="px-4 py-3 text-muted-foreground font-mono">{i + 1}</td>
                    <td className="px-4 py-3 font-mono text-foreground/90 truncate max-w-[300px]">{res.url}</td>
                    <td className="px-4 py-3">
                      <span className={`font-mono font-bold ${res.score >= 70 ? 'text-red-400' : res.score >= 40 ? 'text-amber-400' : 'text-emerald-400'}`}>
                        {res.score}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <VerdictBadge verdict={res.verdict} size="sm" />
                    </td>
                    <td className="px-4 py-3">
                      <a href={`/scan/url?target=${encodeURIComponent(res.url)}`} className="text-xs text-emerald-500 hover:text-emerald-400">
                        Deep Scan →
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
