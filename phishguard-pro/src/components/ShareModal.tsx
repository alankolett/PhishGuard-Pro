import React, { useState, useCallback } from 'react';
import { X, Link2, Copy, Check, Twitter, Linkedin, Share2, QrCode } from 'lucide-react';

// NOTE: Install qrcode.react: npm install qrcode.react
// If unavailable, the QR section gracefully degrades to a placeholder
let QRCodeSVG: React.ComponentType<{ value: string; size: number; level?: string; bgColor?: string; fgColor?: string }> | null = null;
try {
  const qr = require('qrcode.react');
  QRCodeSVG = qr.QRCodeSVG;
} catch {
  QRCodeSVG = null;
}

interface Props {
  open: boolean;
  onClose: () => void;
  scanId: string;
  url: string;
  score: number;
}

export const ShareModal: React.FC<Props> = ({ open, onClose, scanId, url, score }) => {
  const [publicEnabled, setPublicEnabled] = useState(false);
  const [copied, setCopied] = useState(false);
  const domain = new URL(url).hostname;

  const reportUrl = `https://phishguard.vercel.app/report/${scanId}`;
  const shareText = `I just analyzed ${domain} — Threat Score: ${score}/100 via @PhishGuard`;

  const copyLink = useCallback(() => {
    navigator.clipboard.writeText(reportUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [reportUrl]);

  const shareTwitter = () => {
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(reportUrl)}`, '_blank');
  };

  const shareLinkedIn = () => {
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(reportUrl)}`, '_blank');
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in" onClick={onClose}>
      <div className="w-full max-w-md bg-background border border-border rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div className="flex items-center gap-2">
            <Share2 size={18} className="text-emerald-500" />
            <h2 className="text-base font-bold text-foreground">Share Report</h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Public Link Toggle */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 border border-border">
            <div>
              <p className="text-sm font-medium text-foreground">Public Link</p>
              <p className="text-xs text-muted-foreground">Anyone with the link can view this report</p>
            </div>
            <button
              onClick={() => setPublicEnabled(!publicEnabled)}
              className={`relative w-11 h-6 rounded-full transition-colors ${publicEnabled ? 'bg-emerald-500' : 'bg-border'}`}
            >
              <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${publicEnabled ? 'translate-x-5' : 'translate-x-0'}`} />
            </button>
          </div>

          {/* URL + Copy */}
          {publicEnabled && (
            <div className="space-y-3 animate-in fade-in slide-in-from-top-2">
              <div className="flex items-center gap-2 p-3 rounded-lg bg-secondary/50 border border-border font-mono text-xs text-muted-foreground break-all">
                <Link2 size={14} className="text-muted-foreground flex-shrink-0" />
                {reportUrl}
              </div>
              <button
                onClick={copyLink}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium transition-colors"
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? 'Copied!' : 'Copy Link'}
              </button>
            </div>
          )}

          {/* Social Share */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={shareTwitter}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-secondary hover:bg-secondary/80 border border-border text-foreground text-sm font-medium transition-colors"
            >
              <Twitter size={16} />
              X / Twitter
            </button>
            <button
              onClick={shareLinkedIn}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-secondary hover:bg-secondary/80 border border-border text-foreground text-sm font-medium transition-colors"
            >
              <Linkedin size={16} />
              LinkedIn
            </button>
          </div>

          {/* QR Code */}
          <div className="flex flex-col items-center gap-3 p-4 rounded-lg bg-secondary/50 border border-border">
            <div className="flex items-center gap-2 text-muted-foreground">
              <QrCode size={14} />
              <span className="text-xs font-semibold uppercase tracking-wider">QR Code</span>
            </div>
            {QRCodeSVG ? (
              <div className="p-3 rounded-lg bg-white">
                <QRCodeSVG value={reportUrl} size={160} level="M" bgColor="#ffffff" fgColor="#0f172a" />
              </div>
            ) : (
              <div className="w-40 h-40 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground/80 text-xs text-center px-4">
                Install <code className="text-emerald-400 mx-1">qrcode.react</code> to enable QR codes
              </div>
            )}
            <p className="text-[10px] text-muted-foreground/80 text-center">Scan to open report on mobile</p>
          </div>
        </div>
      </div>
    </div>
  );
};
