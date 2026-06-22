import React from 'react';
import { Key, Bell, User, Moon } from 'lucide-react';
import { useStore } from '@/store/useStore';

export const Settings: React.FC = () => {
  const { settings, setSettings, isDarkMode, toggleDarkMode } = useStore();

  const Section: React.FC<{ title: string; icon: React.ElementType; children: React.ReactNode }> = ({
    title,
    icon: Icon,
    children,
  }) => (
    <div className="bg-card border border-border rounded-xl p-5 space-y-4">
      <div className="flex items-center gap-2 pb-3 border-b border-border">
        <Icon size={18} className="text-emerald-500" />
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      </div>
      {children}
    </div>
  );

  const InputRow: React.FC<{ label: string; description?: string; children: React.ReactNode }> = ({
    label,
    description,
    children,
  }) => (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <label className="text-sm font-medium text-foreground/90">{label}</label>
        {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
      </div>
      <div className="sm:w-64">{children}</div>
    </div>
  );

  const Toggle: React.FC<{ checked: boolean; onChange: () => void }> = ({ checked, onChange }) => (
    <button
      onClick={onChange}
      className={`relative w-11 h-6 rounded-full transition-colors ${checked ? 'bg-emerald-500' : 'bg-slate-700'}`}
    >
      <span
        className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${checked ? 'translate-x-5' : 'translate-x-0'}`}
      />
    </button>
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Settings</h1>

      <Section title="API Keys" icon={Key}>
        <InputRow label="VirusTotal API Key" description="Used for malware scanning">
          <input
            type="password"
            value={settings.virustotalApiKey}
            onChange={(e) => setSettings({ virustotalApiKey: e.target.value })}
            placeholder="Enter API key..."
            className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground/90 placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/50 font-mono"
          />
        </InputRow>
        <InputRow label="AbuseIPDB API Key" description="IP reputation lookups">
          <input
            type="password"
            value={settings.abuseipdbApiKey}
            onChange={(e) => setSettings({ abuseipdbApiKey: e.target.value })}
            placeholder="Enter API key..."
            className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground/90 placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/50 font-mono"
          />
        </InputRow>
      </Section>

      <Section title="Notifications" icon={Bell}>
        <InputRow label="Enable Notifications" description="Receive desktop alerts">
          <Toggle checked={settings.notifications} onChange={() => setSettings({ notifications: !settings.notifications })} />
        </InputRow>
        <InputRow label="Email Alerts" description="Send alerts to your email">
          <Toggle checked={settings.emailAlerts} onChange={() => setSettings({ emailAlerts: !settings.emailAlerts })} />
        </InputRow>
        <InputRow label="Webhook URL" description="POST scan results to this URL">
          <input
            type="url"
            value={settings.webhookUrl}
            onChange={(e) => setSettings({ webhookUrl: e.target.value })}
            placeholder="https://hooks.example.com/..."
            className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground/90 placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/50 font-mono"
          />
        </InputRow>
      </Section>

      <Section title="Appearance" icon={Moon}>
        <InputRow label="Dark Mode" description="Toggle between dark and light theme">
          <Toggle checked={isDarkMode} onChange={toggleDarkMode} />
        </InputRow>
        <InputRow label="Auto-Scan" description="Automatically scan URLs from clipboard">
          <Toggle checked={settings.autoScan} onChange={() => setSettings({ autoScan: !settings.autoScan })} />
        </InputRow>
      </Section>

      <Section title="Account" icon={User}>
        <InputRow label="Role" description="Your current access level">
          <div className="px-3 py-2 bg-background border border-border rounded-lg text-sm text-muted-foreground font-mono">
            SOC Analyst (Admin)
          </div>
        </InputRow>
        <div className="pt-2">
          <button className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-sm font-medium transition-colors">
            Reset All Data
          </button>
        </div>
      </Section>
    </div>
  );
};
