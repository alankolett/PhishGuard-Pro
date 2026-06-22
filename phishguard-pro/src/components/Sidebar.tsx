import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Link2,
  Mail,
  QrCode,
  List,
  Globe,
  History,
  Settings,
  Shield,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useStore } from '@/store/useStore';

export const Sidebar: React.FC = () => {
  const { isDarkMode, toggleDarkMode } = useStore();
  const [collapsed, setCollapsed] = React.useState(false);
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/scan/url', label: 'URL Scanner', icon: Link2 },
    { path: '/scan/email', label: 'Email Analyzer', icon: Mail },
    { path: '/scan/ip', label: 'IP Scanner', icon: ShieldCheck },
    { path: '/scan/qr', label: 'QR Scanner', icon: QrCode },
    { path: '/scan/bulk', label: 'Bulk Checker', icon: List },
    { path: '/domain/example.com', label: 'Domain Intel', icon: Globe },
    { path: '/history', label: 'History', icon: History },
    { path: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside
      className={`fixed left-0 top-0 h-screen bg-background border-r border-border transition-all duration-300 z-50 flex flex-col ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      <div className="flex items-center gap-3 px-4 h-16 border-b border-border">
        <Shield className="text-emerald-500 flex-shrink-0" size={28} />
        {!collapsed && (
          <div>
            <h1 className="text-lg font-bold text-foreground tracking-tight">PhishGuard</h1>
            <p className="text-[10px] text-emerald-500 font-medium uppercase tracking-wider">Pro</p>
          </div>
        )}
      </div>

      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path || 
            (item.path !== '/' && location.pathname.startsWith(item.path.split('/:')[0]));
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  : 'text-muted-foreground hover:text-foreground hover:bg-card'
              }`}
            >
              <Icon size={18} className="flex-shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-2 border-t border-border">
        <button
          onClick={toggleDarkMode}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-card transition-all"
        >
          {isDarkMode ? '🌙' : '☀️'}
          {!collapsed && <span>{isDarkMode ? 'Dark Mode' : 'Light Mode'}</span>}
        </button>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center p-2 rounded-lg text-muted-foreground hover:text-foreground/90 hover:bg-card transition-all mt-1"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>
    </aside>
  );
};
