import React, { useState, useCallback } from 'react';
import { QrCode, Loader2, ScanLine } from 'lucide-react';
import { analyzeQR } from '@/services/api';
import { ThreatScoreGauge } from '@/components/ThreatScoreGauge';
import { VerdictBadge } from '@/components/VerdictBadge';
import { ScanResults } from '@/components/ScanResults';
import type { ScanResult } from '@/types';

export const QRScanner: React.FC = () => {
  const [dragActive, setDragActive] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
  }, []);

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      setImage(base64);
      analyzeImage(base64);
    };
    reader.readAsDataURL(file);
  };

  const analyzeImage = async (base64: string) => {
    setLoading(true);
    setResult(null);
    const res = await analyzeQR(base64);
    setResult(res);
    setLoading(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-foreground">QR Code Scanner</h1>

      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-xl p-10 text-center transition-all ${
          dragActive ? 'border-emerald-500 bg-emerald-500/5' : 'border-border bg-card hover:border-border'
        }`}
      >
        <input
          type="file"
          accept="image/*"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <QrCode size={48} className="mx-auto text-muted-foreground mb-3" />
        <p className="text-sm font-medium text-foreground/90">Drop QR code image here or click to upload</p>
        <p className="text-xs text-muted-foreground mt-1">Supports PNG, JPG, WEBP</p>
      </div>

      {image && (
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-4">
            <img src={image} alt="QR Preview" className="w-32 h-32 object-contain rounded-lg bg-white" />
            <div className="flex-1">
              <p className="text-sm text-muted-foreground mb-1">Image Preview</p>
              <p className="text-xs text-muted-foreground font-mono">{image.slice(0, 50)}...</p>
            </div>
          </div>
        </div>
      )}

      {loading && (
        <div className="text-center py-8">
          <Loader2 size={32} className="animate-spin mx-auto text-emerald-500 mb-3" />
          <p className="text-sm text-muted-foreground">Decoding QR & analyzing URL...</p>
        </div>
      )}

      {result && !loading && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <ScanLine size={18} className="text-emerald-400" />
              <span className="text-sm font-medium text-foreground/90">Decoded URL:</span>
              <span className="text-sm font-mono text-emerald-400">{result.url}</span>
            </div>
            <div className="flex flex-col md:flex-row items-center gap-6">
              <ThreatScoreGauge score={result.threatScore} size={160} animated />
              <div className="flex-1 space-y-3 text-center md:text-left">
                <VerdictBadge verdict={result.verdict} size="lg" />
                <p className="text-sm text-muted-foreground">{result.aiExplanation}</p>
              </div>
            </div>
          </div>
          <ScanResults scanResult={result} />
        </div>
      )}
    </div>
  );
};
