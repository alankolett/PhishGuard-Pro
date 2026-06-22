import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, AlertTriangle, ShieldCheck, ShieldAlert } from 'lucide-react';
import { useStore } from '@/store/useStore';
import type { ToastItem as ToastItemType } from '@/types';

const ToastIcon = {
  danger: ShieldAlert,
  warning: AlertTriangle,
  success: ShieldCheck,
};

const ToastStyles = {
  danger: 'bg-red-950/90 border-red-500/30 text-red-100 shadow-red-500/10',
  warning: 'bg-amber-950/90 border-amber-500/30 text-amber-100 shadow-amber-500/10',
  success: 'bg-emerald-950/90 border-emerald-500/30 text-emerald-100 shadow-emerald-500/10',
};

const ToastAccent = {
  danger: 'bg-red-500',
  warning: 'bg-amber-500',
  success: 'bg-emerald-500',
};

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useStore();
  const navigate = useNavigate();

  return (
    <div className="fixed top-4 right-4 z-[60] flex flex-col gap-3 w-full max-w-sm pointer-events-none">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onRemove={removeToast} onNavigate={navigate} />
      ))}
    </div>
  );
};

const ToastItem: React.FC<{
  toast: ToastItemType;
  onRemove: (id: string) => void;
  onNavigate: ReturnType<typeof useNavigate>;
}> = ({ toast, onRemove, onNavigate }) => {
  const Icon = ToastIcon[toast.type];

  useEffect(() => {
    const timer = setTimeout(() => {
      onRemove(toast.id);
    }, 5000);
    return () => clearTimeout(timer);
  }, [toast.id, onRemove]);

  const handleClick = () => {
    onNavigate(`/scan/url?target=${encodeURIComponent(toast.domain)}`);
    onRemove(toast.id);
  };

  return (
    <div
      onClick={handleClick}
      className={`pointer-events-auto relative flex items-start gap-3 p-4 rounded-xl border backdrop-blur-xl shadow-lg cursor-pointer overflow-hidden animate-toast-in hover:scale-[1.02] transition-transform ${ToastStyles[toast.type]}`}
    >
      {/* Left accent bar */}
      <div className={`absolute left-0 top-0 bottom-0 w-1 ${ToastAccent[toast.type]}`} />

      <div className={`p-1.5 rounded-lg ${ToastAccent[toast.type]} bg-opacity-20 mt-0.5`}>
        <Icon size={16} className={ToastAccent[toast.type].replace('bg-', 'text-')} />
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium leading-snug">{toast.message}</p>
        <p className="text-xs opacity-60 mt-0.5 font-mono truncate">{toast.domain}</p>
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation();
          onRemove(toast.id);
        }}
        className="p-1 rounded-lg hover:bg-white/10 text-current opacity-60 hover:opacity-100 transition-opacity"
      >
        <X size={14} />
      </button>
    </div>
  );
};
