import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ScanResult, AppSettings, BulkResult, LiveFeedItem, ToastItem, AlertItem, UserProfile } from '@/types';

interface AppState {
  settings: AppSettings;
  setSettings: (settings: Partial<AppSettings>) => void;
  
  scanHistory: ScanResult[];
  addScan: (scan: ScanResult) => void;
  clearHistory: () => void;
  
  bulkResults: BulkResult[];
  setBulkResults: (results: BulkResult[]) => void;
  
  liveFeed: LiveFeedItem[];
  setLiveFeed: (feed: LiveFeedItem[]) => void;
  
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  
  // Toasts
  toasts: ToastItem[];
  addToast: (toast: Omit<ToastItem, 'id' | 'createdAt'>) => void;
  removeToast: (id: string) => void;
  
  // Alerts
  alerts: AlertItem[];
  addAlert: (alert: Omit<AlertItem, 'id'>) => void;
  markAlertRead: (id: string) => void;
  markAllAlertsRead: () => void;
  
  // User
  user: UserProfile;
  setUser: (user: Partial<UserProfile>) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      settings: {
        virustotalApiKey: '',
        abuseipdbApiKey: '',
        notifications: true,
        emailAlerts: false,
        webhookUrl: '',
        darkMode: true,
        autoScan: false,
      },
      setSettings: (partial) =>
        set((state) => ({ settings: { ...state.settings, ...partial } })),
      
      scanHistory: [],
      addScan: (scan) =>
        set((state) => ({ scanHistory: [scan, ...state.scanHistory] })),
      clearHistory: () => set({ scanHistory: [] }),
      
      bulkResults: [],
      setBulkResults: (results) => set({ bulkResults: results }),
      
      liveFeed: [],
      setLiveFeed: (feed) => set({ liveFeed: feed }),
      
      isDarkMode: true,
      toggleDarkMode: () =>
        set((state) => {
          const newMode = !state.isDarkMode;
          if (newMode) {
            document.documentElement.classList.add('dark');
          } else {
            document.documentElement.classList.remove('dark');
          }
          return { isDarkMode: newMode };
        }),
      
      // Toasts
      toasts: [],
      addToast: (toast) =>
        set((state) => ({
          toasts: [
            ...state.toasts,
            {
              ...toast,
              id: `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              createdAt: Date.now(),
            },
          ],
        })),
      removeToast: (id) =>
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        })),
      
      // Alerts
      alerts: [],
      addAlert: (alert) =>
        set((state) => ({
          alerts: [
            {
              ...alert,
              id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            },
            ...state.alerts,
          ],
        })),
      markAlertRead: (id) =>
        set((state) => ({
          alerts: state.alerts.map((a) =>
            a.id === id ? { ...a, read: true } : a
          ),
        })),
      markAllAlertsRead: () =>
        set((state) => ({
          alerts: state.alerts.map((a) => ({ ...a, read: true })),
        })),
      
      // User
      user: {
        email: 'analyst@phishguard.io',
        name: 'SOC Analyst',
      },
      setUser: (partial) =>
        set((state) => ({ user: { ...state.user, ...partial } })),
    }),
    {
      name: 'phishguard-storage',
      partialize: (state) => ({
        settings: state.settings,
        isDarkMode: state.isDarkMode,
        user: state.user,
        alerts: state.alerts,
      }),
    }
  )
);
