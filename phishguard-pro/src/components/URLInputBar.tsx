import React, { useState } from 'react';
import { Search, Shield, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Props {
  onScan?: (url: string) => void;
  size?: 'sm' | 'lg';
  placeholder?: string;
}

export const URLInputBar: React.FC<Props> = ({
  onScan,
  size = 'lg',
  placeholder = 'Enter URL to analyze...',
}) => {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim() || loading) return;
    
    setLoading(true);
    if (onScan) {
      await onScan(url);
    } else {
      navigate(`/scan/url?target=${encodeURIComponent(url)}`);
    }
    setLoading(false);
  };

  const sizeClasses = {
    sm: 'py-2 px-3 text-sm',
    lg: 'py-3.5 px-4 text-base',
  };

  return (
    <form onSubmit={handleSubmit} className="relative w-full">
      <div className="relative flex items-center">
        <Shield className="absolute left-4 text-muted-foreground" size={size === 'lg' ? 20 : 16} />
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder={placeholder}
          className={`w-full ${sizeClasses[size]} pl-12 pr-32 bg-card/80 border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all font-mono`}
        />
        <button
          type="submit"
          disabled={loading || !url.trim()}
          className="absolute right-2 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-muted-foreground text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
          {size === 'lg' && (loading ? 'Analyzing...' : 'Analyze')}
        </button>
      </div>
    </form>
  );
};
