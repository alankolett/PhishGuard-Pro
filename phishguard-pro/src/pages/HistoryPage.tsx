import React, { useState, useMemo } from 'react';
import {
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  Download,
  Trash2,
  BookmarkPlus,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  Filter,
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { exportToCSV } from '@/utils/csvExport';
import { ThreatScoreGauge } from '@/components/ThreatScoreGauge';
import { VerdictBadge } from '@/components/VerdictBadge';
import type { ScanResult, Verdict } from '@/types';

type SortField = 'url' | 'score' | 'verdict' | 'timestamp';
type SortDir = 'asc' | 'desc';

const PAGE_SIZE = 20;



const ScorePill: React.FC<{ score: number }> = ({ score }) => {
  const color = score >= 70 ? 'text-red-400 bg-red-500/10 border-red-500/20' : score >= 40 ? 'text-amber-400 bg-amber-500/10 border-amber-500/20' : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-bold font-mono border ${color}`}>
      {score}
    </span>
  );
};

interface DrawerProps {
  scan: ScanResult | null;
  onClose: () => void;
  onRescan: (url: string) => void;
}

const ScanDrawer: React.FC<DrawerProps> = ({ scan, onClose, onRescan }) => {
  if (!scan) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-40 transition-opacity ${scan ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        className={`fixed right-0 top-0 h-full w-full max-w-[480px] bg-secondary/50 border-l border-border z-50 shadow-2xl transition-transform duration-300 ease-out ${scan ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-5 border-b border-border">
            <h2 className="text-lg font-bold text-foreground">Scan Details</h2>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-6">
            <div className="flex justify-center py-4">
              <ThreatScoreGauge score={scan.threatScore} animated />
            </div>

            <div className="text-center">
              <VerdictBadge verdict={scan.verdict} size="lg" />
            </div>

            <div className="p-4 rounded-lg bg-card border border-border border border-border">
              <span className="text-xs text-muted-foreground uppercase tracking-wider block mb-1">Target URL</span>
              <div className="flex items-center gap-2">
                <img
                  src={`https://www.google.com/s2/favicons?domain=${new URL(scan.url).hostname}&sz=16`}
                  alt=""
                  className="w-4 h-4"
                />
                <span className="text-sm font-mono text-foreground break-all">{scan.url}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-card border border-border border border-border">
                <span className="text-xs text-muted-foreground block">Scan ID</span>
                <span className="text-xs font-mono text-muted-foreground">{scan.id}</span>
              </div>
              <div className="p-3 rounded-lg bg-card border border-border border border-border">
                <span className="text-xs text-muted-foreground block">Date</span>
                <span className="text-xs font-mono text-muted-foreground">
                  {new Date(scan.timestamp).toLocaleString()}
                </span>
              </div>
              {scan.domainInfo && (
                <>
                  <div className="p-3 rounded-lg bg-card border border-border border border-border">
                    <span className="text-xs text-muted-foreground block">Registrar</span>
                    <span className="text-xs text-foreground">{scan.domainInfo.registrar}</span>
                  </div>
                  <div className="p-3 rounded-lg bg-card border border-border border border-border">
                    <span className="text-xs text-muted-foreground block">Domain Age</span>
                    <span className="text-xs font-mono text-foreground">{scan.domainInfo.ageDays} days</span>
                  </div>
                </>
              )}
            </div>

            {scan.aiExplanation && (
              <div className="p-4 rounded-lg bg-amber-500/5 border border-amber-500/20">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block mb-2">AI Explanation</span>
                <p className="text-sm text-foreground leading-relaxed">{scan.aiExplanation}</p>
              </div>
            )}
          </div>

          <div className="p-5 border-t border-border flex gap-3">
            <button
              onClick={() => onRescan(scan.url)}
              className="flex-1 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
            >
              <RotateCcw size={16} />
              Re-scan
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export const HistoryPage: React.FC = () => {
  const { scanHistory, clearHistory } = useStore();
  const [sortField, setSortField] = useState<SortField>('timestamp');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [search, setSearch] = useState('');
  const [verdictFilter, setVerdictFilter] = useState<Verdict | 'all'>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [scoreMin, setScoreMin] = useState(0);
  const [scoreMax, setScoreMax] = useState(100);
  const [page, setPage] = useState(1);
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [drawerScan, setDrawerScan] = useState<ScanResult | null>(null);

  // Combine + filter + sort
  const filtered = useMemo(() => {
    let data = [...scanHistory];

    if (search) {
      data = data.filter((s) => s.url.toLowerCase().includes(search.toLowerCase()));
    }
    if (verdictFilter !== 'all') {
      data = data.filter((s) => s.verdict === verdictFilter);
    }
    if (dateFrom) {
      data = data.filter((s) => new Date(s.timestamp) >= new Date(dateFrom));
    }
    if (dateTo) {
      data = data.filter((s) => new Date(s.timestamp) <= new Date(dateTo + 'T23:59:59'));
    }
    data = data.filter((s) => s.threatScore >= scoreMin && s.threatScore <= scoreMax);

    data.sort((a, b) => {
      let cmp = 0;
      if (sortField === 'url') cmp = a.url.localeCompare(b.url);
      else if (sortField === 'score') cmp = a.threatScore - b.threatScore;
      else if (sortField === 'verdict') cmp = a.verdict.localeCompare(b.verdict);
      else cmp = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return data;
  }, [scanHistory, search, verdictFilter, dateFrom, dateTo, scoreMin, scoreMax, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
    setPage(1);
  };

  const SortIcon: React.FC<{ field: SortField }> = ({ field }) => {
    if (sortField !== field) return <ArrowUpDown size={12} className="text-slate-600" />;
    return sortDir === 'asc' ? <ArrowUp size={12} className="text-emerald-400" /> : <ArrowDown size={12} className="text-emerald-400" />;
  };

  const toggleRow = (id: string) => {
    setSelectedRows((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    const pageIds = new Set(paginated.map((s) => s.id));
    const allSelected = paginated.every((s) => selectedRows.has(s.id));
    setSelectedRows((prev) => {
      const next = new Set(prev);
      if (allSelected) {
        pageIds.forEach((id) => next.delete(id));
      } else {
        pageIds.forEach((id) => next.add(id));
      }
      return next;
    });
  };

  const handleExportCSV = () => {
    // If rows are selected, export those. Otherwise export all filtered rows.
    const itemsToExport = selectedRows.size > 0 
      ? scanHistory.filter((s) => selectedRows.has(s.id))
      : filtered;

    const rows = itemsToExport.map((s) => ({
      url: s.url,
      scan_type: 'url',
      threat_score: s.threatScore,
      verdict: s.verdict,
      created_at: s.timestamp,
    }));
    exportToCSV(`phishguard_history_${new Date().toISOString().split('T')[0]}.csv`, rows);
  };

  const handleDelete = () => {
    // In real app, call API. Here we just clear from local store if all selected
    if (selectedRows.size === scanHistory.length) {
      clearHistory();
    }
    setSelectedRows(new Set());
  };

  const allPageSelected = paginated.length > 0 && paginated.every((s) => selectedRows.has(s.id));
  const somePageSelected = paginated.some((s) => selectedRows.has(s.id));

  const verdictOptions: Array<{ value: Verdict | 'all'; label: string }> = [
    { value: 'all', label: 'All' },
    { value: 'safe', label: 'Safe' },
    { value: 'suspicious', label: 'Suspicious' },
    { value: 'phishing', label: 'Phishing' },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Scan History</h1>
        <button
          onClick={handleExportCSV}
          className="px-3 py-1.5 bg-secondary hover:bg-secondary/80 text-foreground rounded-lg text-sm transition-colors flex items-center gap-2"
        >
          <Download size={14} />
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="glass-card backdrop-blur-xl border border-border/50 rounded-xl p-4 space-y-4">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by URL..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="w-full pl-9 pr-4 py-2 bg-secondary/50 border border-border rounded-lg text-sm text-foreground placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            />
          </div>

          <div className="flex gap-2">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
              className="px-3 py-2 bg-secondary/50 border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            />
            <input
              type="date"
              value={dateTo}
              onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
              className="px-3 py-2 bg-secondary/50 border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="flex items-center gap-1 bg-secondary/50 p-1 rounded-lg border border-border">
            {verdictOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => { setVerdictFilter(opt.value); setPage(1); }}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  verdictFilter === opt.value
                    ? 'bg-secondary text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>Score:</span>
              <input
                type="range"
                min={0}
                max={100}
                value={scoreMin}
                onChange={(e) => { setScoreMin(Number(e.target.value)); setPage(1); }}
                className="w-20 accent-emerald-500"
              />
              <span className="font-mono text-foreground">{scoreMin}</span>
              <span>–</span>
              <input
                type="range"
                min={0}
                max={100}
                value={scoreMax}
                onChange={(e) => { setScoreMax(Number(e.target.value)); setPage(1); }}
                className="w-20 accent-emerald-500"
              />
              <span className="font-mono text-foreground">{scoreMax}</span>
            </div>

            <button
              onClick={() => {
                setSearch('');
                setVerdictFilter('all');
                setDateFrom('');
                setDateTo('');
                setScoreMin(0);
                setScoreMax(100);
                setPage(1);
              }}
              className="text-xs text-muted-foreground hover:text-red-400 transition-colors flex items-center gap-1"
            >
              <Filter size={12} />
              Clear
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="glass-card backdrop-blur-xl border border-border/50 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-muted-foreground border-b border-border/50 text-left bg-secondary/50/30">
                <th className="px-4 py-3 w-10">
                  <input
                    type="checkbox"
                    checked={allPageSelected}
                    ref={(el) => {
                      if (el) el.indeterminate = somePageSelected && !allPageSelected;
                    }}
                    onChange={toggleAll}
                    className="rounded border-border bg-secondary text-emerald-500 focus:ring-emerald-500/50"
                  />
                </th>
                <th className="px-4 py-3 font-medium cursor-pointer hover:text-foreground transition-colors" onClick={() => toggleSort('url')}>
                  <span className="flex items-center gap-1">URL <SortIcon field="url" /></span>
                </th>
                <th className="px-4 py-3 font-medium cursor-pointer hover:text-foreground transition-colors" onClick={() => toggleSort('score')}>
                  <span className="flex items-center gap-1">Score <SortIcon field="score" /></span>
                </th>
                <th className="px-4 py-3 font-medium cursor-pointer hover:text-foreground transition-colors" onClick={() => toggleSort('verdict')}>
                  <span className="flex items-center gap-1">Verdict <SortIcon field="verdict" /></span>
                </th>
                <th className="px-4 py-3 font-medium cursor-pointer hover:text-foreground transition-colors" onClick={() => toggleSort('timestamp')}>
                  <span className="flex items-center gap-1">Date <SortIcon field="timestamp" /></span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/30">
              {paginated.map((scan) => {
                const isSelected = selectedRows.has(scan.id);
                let domain = '';
                try { domain = new URL(scan.url).hostname; } catch (e) {}

                return (
                  <tr
                    key={scan.id}
                    className={`group transition-colors cursor-pointer ${isSelected ? 'bg-emerald-500/5' : 'hover:bg-secondary/30'}`}
                    onClick={() => setDrawerScan(scan)}
                  >
                    <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleRow(scan.id)}
                        className="rounded border-border bg-secondary text-emerald-500 focus:ring-emerald-500/50"
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        {domain && (
                          <img
                            src={`https://www.google.com/s2/favicons?domain=${domain}&sz=16`}
                            alt=""
                            className="w-4 h-4 flex-shrink-0 opacity-70 group-hover:opacity-100 transition-opacity"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        )}
                        <span className="font-mono text-foreground truncate max-w-[280px] group-hover:text-emerald-400 transition-colors" title={scan.url}>
                          {scan.url}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <ScorePill score={scan.threatScore} />
                    </td>
                    <td className="px-4 py-3.5">
                      <VerdictBadge verdict={scan.verdict} size="sm" />
                    </td>
                    <td className="px-4 py-3.5 text-muted-foreground text-xs font-mono">
                      {new Date(scan.timestamp).toLocaleString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {paginated.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <Search size={24} className="mx-auto mb-3 opacity-40" />
            <p>No scans match your filters.</p>
          </div>
        )}

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-border/50">
          <span className="text-xs text-muted-foreground">
            Page {page} of {totalPages} • {filtered.length} total
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground disabled:text-slate-700 disabled:hover:bg-transparent transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground disabled:text-slate-700 disabled:hover:bg-transparent transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Floating bulk action bar */}
      {selectedRows.size > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 px-5 py-3 bg-slate-900/90 backdrop-blur-xl border border-border rounded-xl shadow-2xl animate-in slide-in-from-bottom-4">
          <span className="text-sm font-medium text-foreground">{selectedRows.size} selected</span>
          <div className="w-px h-4 bg-slate-700" />
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm text-foreground hover:bg-secondary transition-colors"
          >
            <Download size={14} />
            Export CSV
          </button>
          <button
            onClick={handleDelete}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <Trash2 size={14} />
            Delete
          </button>
          <button
            onClick={() => setSelectedRows(new Set())}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm text-emerald-400 hover:bg-emerald-500/10 transition-colors"
          >
            <BookmarkPlus size={14} />
            Watchlist
          </button>
        </div>
      )}

      {/* Drawer */}
      <ScanDrawer
        scan={drawerScan}
        onClose={() => setDrawerScan(null)}
        onRescan={(url) => {
          setDrawerScan(null);
          window.location.href = `/scan/url?target=${encodeURIComponent(url)}`;
        }}
      />
    </div>
  );
};
