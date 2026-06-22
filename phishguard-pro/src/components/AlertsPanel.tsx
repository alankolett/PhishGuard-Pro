import React from 'react';
import { X, Bell, ShieldCheck, ShieldAlert, Clock, CheckCheck } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useNavigate } from 'react-router-dom';

interface Props {
  open: boolean;
  onClose: () => void;
}

export const AlertsPanel: React.FC<Props> = ({ open, onClose }) => {
  const { alerts, markAlertRead, markAllAlertsRead } = useStore();
  const navigate = useNavigate();

  const unreadCount = alerts.filter((a) => !a.read).length;
  const todayAlerts = alerts.filter((a) => {
    const alertDate = new Date(a.timestamp).toDateString();
    const today = new Date().toDateString();
    return alertDate === today && a.score > 70;
  });

  const timeAgo = (timestamp: string) => {
    const seconds = Math.floor((Date.now() - new Date(timestamp).getTime()) / 1000);
    if (seconds < 60) return 'just now';
    const mins = Math.floor(seconds / 60);
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-40 transition-opacity ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className={`fixed right-0 top-0 h-full w-full max-w-[360px] bg-background border-l border-border z-50 shadow-2xl transition-transform duration-300 ease-out flex flex-col ${open ? 'translate-x-0' : 'translate-x-full'}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div className="flex items-center gap-2">
            <Bell size={18} className="text-muted-foreground" />
            <h2 className="text-base font-bold text-foreground">Threat Alerts</h2>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 text-xs font-bold">
                {unreadCount}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                onClick={markAllAlertsRead}
                className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground hover:text-emerald-400 transition-colors"
                title="Mark all read"
              >
                <CheckCheck size={16} />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {todayAlerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mb-4">
                <ShieldCheck size={28} className="text-emerald-500" />
              </div>
              <h3 className="text-sm font-semibold text-foreground">No threats detected today</h3>
              <p className="text-xs text-muted-foreground mt-1 max-w-[200px]">
                High-threat scans (score &gt; 70) will appear here automatically.
              </p>
            </div>
          ) : (
            todayAlerts.map((alert) => (
              <div
                key={alert.id}
                onClick={() => {
                  markAlertRead(alert.id);
                  navigate(`/scan/url?target=${encodeURIComponent(alert.domain)}`);
                  onClose();
                }}
                className={`group relative p-4 rounded-xl border cursor-pointer transition-all hover:bg-secondary/80 ${alert.read ? 'border-border/50 bg-secondary/40' : 'border-l-2 border-l-blue-500 border-border bg-secondary/60'}`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <ShieldAlert size={14} className="text-red-400" />
                    <span className="text-xs font-bold text-red-400 uppercase tracking-wider">Phishing</span>
                  </div>
                  <span className="text-[10px] text-muted-foreground font-mono flex items-center gap-1">
                    <Clock size={10} />
                    {timeAgo(alert.timestamp)}
                  </span>
                </div>

                <p className="text-sm font-mono text-foreground truncate mb-2 group-hover:text-emerald-400 transition-colors">
                  {alert.domain}
                </p>

                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded bg-red-500/10 text-red-400 text-xs font-mono font-bold border border-red-500/20">
                    {alert.score}
                  </span>
                  <span className="text-xs text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity">
                    View →
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border text-center">
          <button
            onClick={() => {
              navigate('/history');
              onClose();
            }}
            className="text-xs text-muted-foreground hover:text-emerald-400 transition-colors"
          >
            View all history
          </button>
        </div>
      </div>
    </>
  );
};
