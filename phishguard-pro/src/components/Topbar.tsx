import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Search,
  Command,
  User,
  Settings,
  LogOut,
  ChevronDown,
  Clock,
  Globe,
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { AlertsPanel } from './AlertsPanel';

export const Topbar: React.FC = () => {
  const { alerts, user, isDarkMode, toggleDarkMode } = useStore();
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const unreadCount = alerts.filter((a) => !a.read).length;

  // Cmd+K shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setUserMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Click outside to close user menu
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const { scanHistory } = useStore();
  const searchResults = searchQuery.length > 1
    ? scanHistory.filter((s) => s.url.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 8)
    : [];

  return (
    <>
      <header className="h-16 border-b border-border bg-background/80 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-40">
        {/* Left: Search trigger */}
        <button
          onClick={() => setSearchOpen(true)}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary/50 border border-border text-muted-foreground hover:text-foreground hover:border-border/80 transition-all text-sm w-64"
        >
          <Search size={14} />
          <span className="flex-1 text-left">Search history...</span>
          <kbd className="px-1.5 py-0.5 rounded bg-secondary text-[10px] font-mono border border-border">
            <Command size={10} className="inline" />K
          </kbd>
        </button>

        {/* Right: Actions */}
        <div className="flex items-center gap-3">
          {/* Theme toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
          >
            {isDarkMode ? '🌙' : '☀️'}
          </button>

          {/* Bell */}
          <button
            onClick={() => setAlertsOpen(true)}
            className="relative p-2 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-[9px] font-bold text-white flex items-center justify-center border-2 border-background">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {/* Divider */}
          <div className="w-px h-6 bg-border" />

          {/* User */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2.5 p-1.5 pr-3 rounded-lg hover:bg-secondary transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center text-emerald-400 text-xs font-bold">
                {getInitials(user.name)}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-medium text-foreground leading-tight">{user.name}</p>
                <p className="text-[10px] text-muted-foreground leading-tight">{user.email}</p>
              </div>
              <ChevronDown size={12} className="text-muted-foreground" />
            </button>

            {userMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-52 bg-background border border-border rounded-xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 z-50">
                <div className="p-3 border-b border-border">
                  <p className="text-sm font-medium text-foreground">{user.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                </div>
                <div className="p-1.5">
                  <button
                    onClick={() => { navigate('/settings'); setUserMenuOpen(false); }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors"
                  >
                    <User size={14} />
                    Profile
                  </button>
                  <button
                    onClick={() => { navigate('/settings'); setUserMenuOpen(false); }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors"
                  >
                    <Settings size={14} />
                    Settings
                  </button>
                </div>
                <div className="p-1.5 border-t border-border">
                  <button className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition-colors">
                    <LogOut size={14} />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Command Palette / Global Search */}
      {searchOpen && (
        <div className="fixed inset-0 z-[70] flex items-start justify-center pt-[15vh]" onClick={() => setSearchOpen(false)}>
          <div className="w-full max-w-lg bg-background border border-border rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
              <Search size={16} className="text-muted-foreground" />
              <input
                autoFocus
                type="text"
                placeholder="Search scan history by URL..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              <kbd className="px-1.5 py-0.5 rounded bg-secondary text-[10px] font-mono text-muted-foreground border border-border">ESC</kbd>
            </div>
            <div className="max-h-[50vh] overflow-y-auto py-2">
              {searchResults.length === 0 ? (
                <div className="px-4 py-8 text-center text-muted-foreground text-sm">
                  {searchQuery.length > 0 ? 'No results found.' : 'Start typing to search...'}
                </div>
              ) : (
                searchResults.map((scan) => (
                  <button
                    key={scan.id}
                    onClick={() => {
                      navigate(`/scan/url?target=${encodeURIComponent(scan.url)}`);
                      setSearchOpen(false);
                      setSearchQuery('');
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-secondary/50 text-left transition-colors group"
                  >
                    <Globe size={14} className="text-muted-foreground group-hover:text-emerald-400" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground/80 truncate group-hover:text-emerald-400 font-mono">{scan.url}</p>
                    </div>
                    <span className={`text-xs font-mono font-bold ${scan.threatScore >= 70 ? 'text-red-400' : scan.threatScore >= 40 ? 'text-amber-400' : 'text-emerald-400'}`}>
                      {scan.threatScore}
                    </span>
                    <Clock size={12} className="text-muted-foreground" />
                  </button>
                ))
              )}
            </div>
            <div className="px-4 py-2 border-t border-border text-[10px] text-muted-foreground flex items-center justify-between">
              <span>{searchResults.length} results</span>
              <span>↵ to open</span>
            </div>
          </div>
        </div>
      )}

      {/* Alerts Panel */}
      <AlertsPanel open={alertsOpen} onClose={() => setAlertsOpen(false)} />
    </>
  );
};
