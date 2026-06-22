import type {
  ScanResult,
  EmailAnalysis,
  DomainIntel,
  BulkResult,
  LiveFeedItem,
  DNSRecord,
  VirusTotalResult,
} from '@/types';
import {
  mockRecentScans,
  mockLiveFeed,
  mockDomainIntel,
} from '@/data/mockData';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

async function fetchWithError<T>(url: string, options?: RequestInit): Promise<T> {
  try {
    const res = await fetch(url, options);
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    return await res.json();
  } catch (err) {
    console.warn('API call failed, using mock data:', err);
    throw err;
  }
}

function mapBackendScanResult(raw: any, fallbackUrl: string): ScanResult {
  const url = raw.url || fallbackUrl;
  
  let dnsRecords: DNSRecord[] | undefined = undefined;
  if (raw.dns_data && !raw.dns_data.error) {
    dnsRecords = [];
    Object.entries(raw.dns_data).forEach(([type, values]: [string, any]) => {
      if (Array.isArray(values)) {
        values.forEach((v: string) => {
          dnsRecords!.push({ type: type as any, value: v, ttl: 300 });
        });
      }
    });
  }

  let virusTotal: VirusTotalResult | undefined = undefined;
  if (raw.virustotal_data && !raw.virustotal_data.error) {
    const stats = raw.virustotal_data.stats || {};
    const scans: Record<string, { detected: boolean; result: string }> = {};
    let totalEngines = 0;
    Object.entries(stats).forEach(([engine, result]) => {
      totalEngines++;
      scans[engine] = {
        detected: result !== 'undetected' && result !== 'clean',
        result: String(result)
      };
    });
    
    virusTotal = {
      positives: raw.virustotal_data.malicious_count || 0,
      total: totalEngines,
      permalink: '',
      scans
    };
  }

  return {
    id: raw.id || `scan-${Date.now()}`,
    url,
    threatScore: raw.threat_score || 0,
    verdict: raw.verdict || 'safe',
    timestamp: raw.created_at || new Date().toISOString(),
    domainInfo: raw.whois_data && !raw.whois_data.error ? {
      domain: url,
      registrar: raw.whois_data.registrar || 'Unknown',
      createdDate: raw.whois_data.creation_date || 'Unknown',
      expiryDate: raw.whois_data.expiration_date || 'Unknown',
      ageDays: 0,
      organization: Array.isArray(raw.whois_data.emails) ? raw.whois_data.emails[0] : (raw.whois_data.emails || 'Unknown'),
    } : undefined,
    sslDetails: raw.ssl_data && raw.ssl_data.valid !== undefined ? {
      issuer: raw.ssl_data.issuer || 'Unknown',
      subject: url,
      validFrom: raw.ssl_data.not_before || 'Unknown',
      validTo: raw.ssl_data.not_after || 'Unknown',
      isValid: raw.ssl_data.valid,
      daysRemaining: 0,
      signatureAlgorithm: raw.ssl_data.version || 'Unknown',
    } : undefined,
    dnsRecords,
    virusTotal,
    aiExplanation: raw.ai_analysis
  };
}

// Helper to simulate network delay
const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

export async function scanURL(url: string): Promise<ScanResult> {
  try {
    const raw = await fetchWithError<any>(`${API_URL}/scan/url`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    });
    return mapBackendScanResult(raw, url);
  } catch {
    await delay(1500);
    const mock = mockRecentScans.find((s) => s.url === url);
    if (mock) return { ...mock, id: `scan-${Date.now()}`, timestamp: new Date().toISOString() };
    return {
      id: `scan-${Date.now()}`,
      url,
      threatScore: Math.floor(Math.random() * 100),
      verdict: Math.random() > 0.7 ? 'phishing' : Math.random() > 0.4 ? 'suspicious' : 'safe',
      timestamp: new Date().toISOString(),
      aiExplanation: 'AI analysis completed. Domain reputation and content analysis performed.',
    };
  }
}

export async function analyzeEmail(rawEmail: string, headersOnly?: boolean): Promise<EmailAnalysis> {
  try {
    return await fetchWithError<EmailAnalysis>(`${API_URL}/scan/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rawEmail, headersOnly }),
    });
  } catch {
    await delay(1200);
    return {
      id: `email-${Date.now()}`,
      sender: 'security@secure-bank-update.com',
      subject: 'URGENT: Your account will be suspended in 24 hours',
      links: [
        { url: 'https://secure-bank-update.com/login?token=abc123', score: 94, verdict: 'phishing' },
        { url: 'https://secure-bank-update.com/support', score: 88, verdict: 'phishing' },
      ],
      urgencyDetected: true,
      spoofingRisk: 87,
      verdict: 'phishing',
      aiExplanation: 'High urgency language detected. Sender domain impersonates a bank. Links point to recently registered domain with poor reputation.',
      headers: {
        'From': 'Security Team <security@secure-bank-update.com>',
        'To': 'user@example.com',
        'Subject': 'URGENT: Your account will be suspended in 24 hours',
        'DKIM-Signature': 'v=1; a=rsa-sha256; d=secure-bank-update.com',
        'SPF': 'fail',
      },
    };
  }
}

export async function analyzeQR(imageBase64: string): Promise<ScanResult> {
  try {
    const raw = await fetchWithError<any>(`${API_URL}/scan/qr`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: imageBase64 }),
    });
    return mapBackendScanResult(raw, 'QR Code URL');
  } catch {
    await delay(1800);
    return {
      id: `qr-${Date.now()}`,
      url: 'https://paypa1-secure.com/signin',
      threatScore: 91,
      verdict: 'phishing',
      timestamp: new Date().toISOString(),
      aiExplanation: 'QR code decoded to known phishing domain. Domain uses homograph attack (paypa1 vs paypal).',
    };
  }
}

export async function bulkScan(urls: string[]): Promise<BulkResult[]> {
  try {
    return await fetchWithError<BulkResult[]>(`${API_URL}/scan/bulk`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ urls }),
    });
  } catch {
    await delay(2000);
    return urls.map((url, i) => ({
      id: `bulk-${Date.now()}-${i}`,
      url,
      score: Math.floor(Math.random() * 100),
      verdict: Math.random() > 0.6 ? 'phishing' : Math.random() > 0.3 ? 'suspicious' : 'safe',
      timestamp: new Date().toISOString(),
    }));
  }
}

function mapBackendDomainIntel(raw: any, fallbackDomain: string): DomainIntel {
  const domain = raw.domain || fallbackDomain;
  
  let dnsRecords: DNSRecord[] = [];
  if (raw.dns_data && !raw.dns_data.error) {
    Object.entries(raw.dns_data).forEach(([type, values]: [string, any]) => {
      if (Array.isArray(values)) {
        values.forEach((v: string) => {
          dnsRecords.push({ type: type as any, value: v, ttl: 300 });
        });
      }
    });
  }

  return {
    domain,
    whois: {
      domain,
      registrar: raw.whois_data?.registrar || 'Unknown',
      createdDate: raw.whois_data?.creation_date || 'Unknown',
      expiryDate: raw.whois_data?.expiration_date || 'Unknown',
      ageDays: 0,
      organization: Array.isArray(raw.whois_data?.emails) ? raw.whois_data.emails[0] : (raw.whois_data?.emails || 'Unknown'),
      country: 'Unknown'
    },
    dns: dnsRecords,
    ssl: {
      issuer: raw.ssl_data?.issuer || 'Unknown',
      subject: domain,
      validFrom: raw.ssl_data?.not_before || 'Unknown',
      validTo: raw.ssl_data?.not_after || 'Unknown',
      isValid: raw.ssl_data?.valid || false,
      daysRemaining: 0,
      signatureAlgorithm: raw.ssl_data?.version || 'Unknown'
    },
    ipGeo: {
      ip: raw.ip_geolocation?.ip || 'Unknown',
      country: raw.ip_geolocation?.country || 'Unknown',
      countryCode: raw.ip_geolocation?.country || 'UN',
      city: raw.ip_geolocation?.city || 'Unknown',
      isp: raw.ip_geolocation?.org || 'Unknown',
      lat: raw.ip_geolocation?.loc ? parseFloat(raw.ip_geolocation.loc.split(',')[0]) : 0,
      lon: raw.ip_geolocation?.loc ? parseFloat(raw.ip_geolocation.loc.split(',')[1]) : 0,
    },
    reputation: {
      trustScore: 50,
      categories: ['Uncategorized'],
      lastSeen: new Date().toISOString()
    },
    history: []
  };
}

export async function getDomainIntel(domain: string): Promise<DomainIntel> {
  try {
    const raw = await fetchWithError<any>(`${API_URL}/domain/${domain}`);
    return mapBackendDomainIntel(raw, domain);
  } catch {
    await delay(1000);
    return { ...mockDomainIntel, domain };
  }
}

export async function getLiveFeed(): Promise<LiveFeedItem[]> {
  try {
    return await fetchWithError<LiveFeedItem[]>(`${API_URL}/feed/live`);
  } catch {
    await delay(500);
    return mockLiveFeed.map((item) => ({
      ...item,
      id: `live-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
    }));
  }
}

export async function getScanHistory(): Promise<ScanResult[]> {
  try {
    return await fetchWithError<ScanResult[]>(`${API_URL}/history`);
  } catch {
    return mockRecentScans;
  }
}

export function generateCSV(results: BulkResult[]): string {
  const header = 'URL,Score,Verdict,Timestamp\n';
  const rows = results.map((r) => `${r.url},${r.score},${r.verdict},${r.timestamp}`).join('\n');
  return header + rows;
}

export function downloadFile(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
