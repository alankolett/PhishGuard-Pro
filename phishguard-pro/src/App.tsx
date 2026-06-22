import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Sidebar } from '@/components/Sidebar';
import { Topbar } from '@/components/Topbar';
import { ToastContainer } from '@/components/ToastContainer';
import { BackgroundEffects } from '@/components/BackgroundEffects';
import { PageTransition } from '@/components/PageTransition';
import { Dashboard } from '@/pages/Dashboard';
import { URLScanner } from '@/pages/URLScanner';
import { EmailAnalyzer } from '@/pages/EmailAnalyzer';
import { QRScanner } from '@/pages/QRScanner';
import { BulkChecker } from '@/pages/BulkChecker';
import { DomainIntel } from '@/pages/DomainIntel';
import { HistoryPage } from '@/pages/HistoryPage';
import { Settings } from '@/pages/Settings';
import { IPScannerPage } from '@/pages/IPScannerPage';
import { PublicReportPage } from '@/pages/PublicReportPage';

const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-h-screen bg-background text-foreground relative overflow-x-hidden">
    <BackgroundEffects />
    <div className="relative z-10">
      <Sidebar />
      <div className="ml-16 lg:ml-64 transition-all duration-300">
        <Topbar />
        <main className="p-6 max-w-7xl mx-auto">{children}</main>
      </div>
    </div>
    <ToastContainer />
  </div>
);

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();
  return (
    <PageTransition>
      <Routes location={location}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/scan/url" element={<URLScanner />} />
        <Route path="/scan/email" element={<EmailAnalyzer />} />
        <Route path="/scan/qr" element={<QRScanner />} />
        <Route path="/scan/ip" element={<IPScannerPage />} />
        <Route path="/scan/bulk" element={<BulkChecker />} />
        <Route path="/domain/:domain" element={<DomainIntel />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </PageTransition>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public report page — no sidebar, no auth */}
        <Route path="/report/:id" element={<PublicReportPage />} />
        
        {/* Main app with layout */}
        <Route
          path="/*"
          element={
            <MainLayout>
              <AnimatedRoutes />
            </MainLayout>
          }
        />
      </Routes>
    </BrowserRouter>
  );
};
