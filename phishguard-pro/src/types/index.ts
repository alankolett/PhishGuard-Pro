export type Verdict = 'safe' | 'suspicious' | 'phishing';

export interface ScanResult {
  id: string;
  url: string;
  threatScore: number;
  verdict: Verdict;
  timestamp: string;
  domainInfo?: DomainInfo;
  sslDetails?: SSLDetails;
  dnsRecords?: DNSRecord[];
  virusTotal?: VirusTotalResult;
  aiExplanation?: string;
}

export interface DomainInfo {
  domain: string;
  registrar: string;
  createdDate: string;
  expiryDate: string;
  ageDays: number;
  organization?: string;
  country?: string;
}

export interface SSLDetails {
  issuer: string;
  subject: string;
  validFrom: string;
  validTo: string;
  isValid: boolean;
  daysRemaining: number;
  signatureAlgorithm: string;
}

export interface DNSRecord {
  type: 'A' | 'MX' | 'TXT' | 'NS' | 'CNAME';
  value: string;
  ttl: number;
}

export interface VirusTotalResult {
  positives: number;
  total: number;
  permalink: string;
  scans: Record<string, { detected: boolean; result: string }>;
}

export interface EmailAnalysis {
  id: string;
  sender: string;
  subject: string;
  links: { url: string; score: number; verdict: Verdict }[];
  urgencyDetected: boolean;
  spoofingRisk: number;
  verdict: Verdict;
  aiExplanation: string;
  headers: Record<string, string>;
}

export interface LiveFeedItem {
  id: string;
  url: string;
  threatScore: number;
  verdict: Verdict;
  timestamp: string;
  source: string;
  country: string;
}

export interface AppSettings {
  virustotalApiKey: string;
  abuseipdbApiKey: string;
  notifications: boolean;
  emailAlerts: boolean;
  webhookUrl: string;
  darkMode: boolean;
  autoScan: boolean;
}

export interface BulkResult {
  id: string;
  url: string;
  score: number;
  verdict: Verdict;
  timestamp: string;
}

export interface DomainIntel {
  domain: string;
  whois: DomainInfo;
  dns: DNSRecord[];
  ssl: SSLDetails;
  ipGeo: {
    ip: string;
    country: string;
    countryCode: string;
    city: string;
    isp: string;
    lat: number;
    lon: number;
  };
  reputation: {
    trustScore: number;
    categories: string[];
    lastSeen: string;
  };
  history: {
    date: string;
    score: number;
    verdict: Verdict;
  }[];
}

export interface HistoryFilter {
  dateFrom?: string;
  dateTo?: string;
  verdict?: Verdict | 'all';
  scoreMin?: number;
  scoreMax?: number;
  search?: string;
}

export interface IPReputationResult {
  ip: string;
  isp: string;
  organization: string;
  hostname: string;
  location: {
    country: string;
    countryCode: string;
    countryFlag: string;
    region: string;
    city: string;
    timezone: string;
    lat: number;
    lon: number;
  };
  network: {
    asn: string;
    bgpPrefix: string;
    isp: string;
    org: string;
  };
  reputation: {
    score: number;
    abuseConfidence: number;
    usageType: 'Data Center' | 'ISP' | 'VPN' | 'Tor Exit Node' | 'Residential' | 'Corporate';
    reportsCount: number;
    tags: string[];
    isTor: boolean;
  };
  reports: Array<{
    date: string;
    category: string;
    comment: string;
  }>;
  ports: number[];
}

export type UsageType = IPReputationResult['reputation']['usageType'];

export interface ToastItem {
  id: string;
  message: string;
  domain: string;
  scanId: string;
  type: 'danger' | 'warning' | 'success';
  createdAt: number;
}

export interface AlertItem {
  id: string;
  domain: string;
  score: number;
  scanId: string;
  timestamp: string;
  read: boolean;
}

export interface ShareSettings {
  publicLinkEnabled: boolean;
  shareId: string | null;
}

export interface UserProfile {
  email: string;
  name: string;
  avatar?: string;
}
