import React from 'react';
import { Bell, User } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="h-16 border-b border-border bg-background/80 backdrop-blur-sm flex items-center justify-between px-6 sticky top-0 z-40">
      <div className="text-sm text-muted-foreground">
        <span className="text-emerald-500 font-medium">● System Online</span>
        <span className="mx-2">|</span>
        <span>v2.4.0</span>
      </div>
      <div className="flex items-center gap-4">
        <button className="relative p-2 rounded-lg hover:bg-card text-muted-foreground transition-colors">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
            <User size={16} className="text-emerald-500" />
          </div>
          <span className="text-sm font-medium text-foreground/90 hidden sm:block">SOC Analyst</span>
        </div>
      </div>
    </header>
  );
};
