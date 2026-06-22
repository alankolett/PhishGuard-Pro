import React, { useState, useCallback } from 'react';
import {
  ImageOff,
  ExternalLink,
  X,
  ZoomIn,
  Loader2,
  AlertTriangle,
} from 'lucide-react';
import type { Verdict } from '@/types';

interface Props {
  url: string;
  verdict: Verdict;
  isLoading?: boolean;
}

export const ScreenshotPreview: React.FC<Props> = ({ url, verdict, isLoading = false }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const screenshotUrl = `https://image.thum.io/get/width/600/${encodeURIComponent(url)}`;
  const fullSizeUrl = `https://image.thum.io/get/width/1200/${encodeURIComponent(url)}`;

  const isPhishing = verdict === 'phishing';
  const isSafe = verdict === 'safe';

  const handleImageLoad = useCallback(() => {
    setImageLoaded(true);
    setImageError(false);
  }, []);

  const handleImageError = useCallback(() => {
    setImageLoaded(false);
    setImageError(true);
  }, []);

  return (
    <>
      <div className="glass-card border border-border rounded-xl overflow-hidden hover:border-border transition-all">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border/50">
          <div className="flex items-center gap-2">
            <ZoomIn size={14} className="text-muted-foreground" />
            <h3 className="text-sm font-semibold text-foreground">Website Preview</h3>
          </div>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              isSafe
                ? 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                : 'bg-secondary text-muted-foreground cursor-not-allowed pointer-events-none'
            }`}
          >
            <ExternalLink size={12} />
            Visit Site
          </a>
        </div>

        <div className="relative p-5">
          {/* Loading skeleton */}
          {!imageLoaded && !imageError && (
            <div className="w-full h-[200px] bg-secondary/50 rounded-lg animate-pulse flex items-center justify-center">
              {isLoading ? (
                <Loader2 size={24} className="text-muted-foreground animate-spin" />
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <Loader2 size={20} className="text-muted-foreground animate-spin" />
                  <span className="text-xs text-muted-foreground">Loading preview...</span>
                </div>
              )}
            </div>
          )}

          {/* Error state */}
          {imageError && (
            <div className="w-full h-[200px] bg-secondary/30 rounded-lg flex flex-col items-center justify-center gap-3 border border-dashed border-border/50">
              <ImageOff size={32} className="text-muted-foreground" />
              <div className="text-center">
                <p className="text-sm font-medium text-muted-foreground">Preview unavailable</p>
                <p className="text-xs text-muted-foreground mt-0.5">Screenshot service temporarily unreachable</p>
              </div>
            </div>
          )}

          {/* Actual image */}
          <div
            className={`relative rounded-lg overflow-hidden cursor-zoom-in transition-opacity duration-500 ${imageLoaded ? 'opacity-100' : 'opacity-0 absolute inset-0'}`}
            onClick={() => imageLoaded && setLightboxOpen(true)}
          >
            <img
              src={screenshotUrl}
              alt={`Preview of ${url}`}
              className="w-full h-auto rounded-lg"
              onLoad={handleImageLoad}
              onError={handleImageError}
              loading="lazy"
            />

            {/* Phishing warning overlay */}
            {isPhishing && imageLoaded && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-950/70 backdrop-blur-[2px]">
                <div className="flex items-center gap-2 px-4 py-2 bg-red-500/20 border border-red-500/30 rounded-lg">
                  <AlertTriangle size={18} className="text-red-400" />
                  <span className="text-sm font-bold text-red-200">Phishing Site Detected — Do not visit</span>
                </div>
              </div>
            )}

            {/* Hover zoom hint */}
            {!isPhishing && imageLoaded && (
              <div className="absolute inset-0 bg-black/0 hover:bg-black/20 transition-colors flex items-center justify-center opacity-0 hover:opacity-100">
                <div className="p-2 rounded-lg bg-card/80 text-foreground">
                  <ZoomIn size={18} />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setLightboxOpen(false)}
        >
          <div className="relative max-w-[90vw] max-h-[90vh] flex flex-col items-center gap-3" onClick={(e) => e.stopPropagation()}>
            {/* Close button */}
            <button
              onClick={() => setLightboxOpen(false)}
              className="absolute -top-10 right-0 p-2 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
            >
              <X size={20} />
            </button>

            {/* Full image */}
            <img
              src={fullSizeUrl}
              alt={`Full preview of ${url}`}
              className="max-w-full max-h-[80vh] rounded-lg shadow-2xl border border-border"
              onError={() => setLightboxOpen(false)}
            />

            {/* URL caption */}
            <div className="px-4 py-2 rounded-lg bg-card/90 border border-border">
              <span className="text-sm font-mono text-muted-foreground">{url}</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
