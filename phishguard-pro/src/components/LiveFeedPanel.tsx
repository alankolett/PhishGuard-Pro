import React, { useEffect, useState, useRef } from 'react';
import { RefreshCw, ShieldCheck, ShieldAlert, AlertTriangle } from 'lucide-react';
import { getLiveFeed } from '@/services/api';
import { useStore } from '@/store/useStore';

const VerdictConfig = {
  safe: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20', icon: ShieldCheck },
  suspicious: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20', icon: AlertTriangle },
  phishing: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20', icon: ShieldAlert },
};

export const LiveFeedPanel: React.FC = () => {
  const { liveFeed, setLiveFeed } = useStore();
  const [loading, setLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const feedRef = useRef<HTMLDivElement>(null);
  const [newItemId, setNewItemId] = useState<string | null>(null);

  const loadFeed = async () => {
    setLoading(true);
    const feed = await getLiveFeed();
    if (feed.length > 0) {
      setNewItemId(feed[0].id);
      setTimeout(() => setNewItemId(null), 1000);
    }
    setLiveFeed(feed);
    setLastUpdate(new Date());
    setLoading(false);
  };

  useEffect(() => {
    loadFeed();
    const interval = setInterval(loadFeed, 30000);
    return () => clearInterval(interval);
  }, []);

  const getCountryFlag = (code: string) => {
    const flags: Record<string, string> = {
      RU: '🇷🇺', CN: '🇨🇳', US: '🇺🇸', BR: '🇧🇷', KP: '🇰🇵', NL: '🇳🇱', PA: '🇵🇦',
    };
    return flags[code] || '🏳️';
  };

  return (
    <div className="bg-card/40 backdrop-blur-xl border border-border/50 rounded-xl p-4 hover:border-border/50 transition-colors">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
          </span>
          Live Phishing Feed
        </h3>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-muted-foreground font-mono">
            {lastUpdate.toLocaleTimeString()}
          </span>
          <button
            onClick={loadFeed}
            disabled={loading}
            className="p-1.5 rounded-lg hover:bg-secondary/50 text-muted-foreground hover:text-emerald-400 transition-all active:scale-95"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>
      
      <div ref={feedRef} className="space-y-2 max-h-[400px] overflow-y-auto pr-1 scrollbar-thin">
        {liveFeed.map((item, index) => {
          const config = VerdictConfig[item.verdict];
          const Icon = config.icon;
          const isNew = item.id === newItemId;
          
          return (
            <div
              key={item.id}
              className={`flex items-center gap-3 p-3 rounded-lg bg-background/40 border border-border/50 hover:border-border/50 hover:bg-secondary/30 transition-all cursor-pointer group ${isNew ? 'animate-pulse-glow' : ''}`}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className={`flex-shrink-0 p-1.5 rounded-md ${config.bg} ${config.text} border ${config.border}`}>
                <Icon size={14} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-muted-foreground bg-secondary/50 px-1.5 py-0.5 rounded">
                    {getCountryFlag(item.country)} {item.country}
                  </span>
                  <span className="text-[10px] text-muted-foreground">{item.source}</span>
                </div>
                <div className="text-xs font-mono text-foreground/90 truncate mt-1 group-hover:text-emerald-400 transition-colors">
                  {item.url}
                </div>
              </div>
              <div className="flex-shrink-0 flex flex-col items-end gap-1">
                <span className={`text-sm font-mono font-bold ${item.threatScore >= 70 ? 'text-red-400' : item.threatScore >= 40 ? 'text-amber-400' : 'text-emerald-400'}`}>
                  {item.threatScore}
                </span>
                <span className={`text-[10px] uppercase font-bold tracking-wider ${config.text}`}>
                  {item.verdict}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
