import type { ScanResult, LiveFeedItem, DomainIntel, BulkResult } from '@/types';

export const mockRecentScans: ScanResult[] = [
  {
    id: 'scan-001',
    url: 'https://secure-bank-update.com/login',
    threatScore: 94,
    verdict: 'phishing',
    timestamp: '2026-06-10T18:42:00Z',
    domainInfo: {
      domain: 'secure-bank-update.com',
      registrar: 'NameCheap, Inc.',
      createdDate: '2026-06-01',
      expiryDate: '2027-06-01',
      ageDays: 9,
      organization: 'Privacy Protection',
      country: 'PA',
    },
    sslDetails: {
      issuer: 'Let\'s Encrypt',
      subject: 'CN=secure-bank-update.com',
      validFrom: '2026-06-02',
      validTo: '2026-09-02',
      isValid: true,
      daysRemaining: 84,
      signatureAlgorithm: 'SHA-256',
    },
    dnsRecords: [
      { type: 'A', value: '185.220.101.42', ttl: 300 },
      { type: 'MX', value: 'mail.secure-bank-update.com', ttl: 3600 },
      { type: 'NS', value: 'dns1.registrar-servers.com', ttl: 86400 },
      { type: 'TXT', value: 'v=spf1 include:_spf.google.com ~all', ttl: 3600 },
    ],
    virusTotal: {
      positives: 12,
      total: 72,
      permalink: 'https://www.virustotal.com/gui/url/abc123',
      scans: {
        'Kaspersky': { detected: true, result: 'phishing' },
        'BitDefender': { detected: true, result: 'malware' },
        'Sophos': { detected: false, result: 'clean' },
      },
    },
    aiExplanation: 'High-risk domain registered recently, impersonating a major bank. SSL certificate is valid but issued by free CA. Multiple VirusTotal engines flag as phishing. Domain age is only 9 days.',
  },
  {
    id: 'scan-002',
    url: 'https://github.com',
    threatScore: 2,
    verdict: 'safe',
    timestamp: '2026-06-10T17:30:00Z',
    domainInfo: {
      domain: 'github.com',
      registrar: 'MarkMonitor Inc.',
      createdDate: '2007-10-09',
      expiryDate: '2027-10-09',
      ageDays: 6865,
      organization: 'GitHub, Inc.',
      country: 'US',
    },
    sslDetails: {
      issuer: 'DigiCert Inc',
      subject: 'CN=github.com',
      validFrom: '2026-03-01',
      validTo: '2027-03-01',
      isValid: true,
      daysRemaining: 264,
      signatureAlgorithm: 'SHA-256',
    },
    dnsRecords: [
      { type: 'A', value: '140.82.121.4', ttl: 60 },
      { type: 'MX', value: 'aspmx.l.google.com', ttl: 3600 },
      { type: 'NS', value: 'dns1.p08.nsone.net', ttl: 86400 },
    ],
    virusTotal: {
      positives: 0,
      total: 72,
      permalink: 'https://www.virustotal.com/gui/url/def456',
      scans: {},
    },
    aiExplanation: 'Established domain with long history. Trusted SSL certificate from DigiCert. No detections on VirusTotal. Safe to browse.',
  },
  {
    id: 'scan-003',
    url: 'https://free-gift-now.xyz/claim',
    threatScore: 67,
    verdict: 'suspicious',
    timestamp: '2026-06-10T16:15:00Z',
    domainInfo: {
      domain: 'free-gift-now.xyz',
      registrar: 'GoDaddy.com, LLC',
      createdDate: '2026-05-20',
      expiryDate: '2027-05-20',
      ageDays: 21,
      organization: 'Domains By Proxy',
      country: 'US',
    },
    sslDetails: {
      issuer: 'Let\'s Encrypt',
      subject: 'CN=free-gift-now.xyz',
      validFrom: '2026-05-21',
      validTo: '2026-08-21',
      isValid: true,
      daysRemaining: 72,
      signatureAlgorithm: 'SHA-256',
    },
    dnsRecords: [
      { type: 'A', value: '104.21.45.12', ttl: 300 },
      { type: 'NS', value: 'bob.ns.cloudflare.com', ttl: 86400 },
    ],
    virusTotal: {
      positives: 3,
      total: 72,
      permalink: 'https://www.virustotal.com/gui/url/ghi789',
      scans: {
        'ESET': { detected: true, result: 'suspicious' },
      },
    },
    aiExplanation: 'Suspicious domain offering free gifts. Recently registered with privacy protection. Some engines flag as suspicious. Exercise caution.',
  },
  {
    id: 'scan-004',
    url: 'https://login.microsoftonline.com',
    threatScore: 5,
    verdict: 'safe',
    timestamp: '2026-06-10T15:00:00Z',
  },
  {
    id: 'scan-005',
    url: 'https://verify-account-now.net/auth',
    threatScore: 89,
    verdict: 'phishing',
    timestamp: '2026-06-10T14:22:00Z',
  },
];

export const mockThreatTrend = [
  { date: 'Jun 04', score: 42 },
  { date: 'Jun 05', score: 38 },
  { date: 'Jun 06', score: 55 },
  { date: 'Jun 07', score: 48 },
  { date: 'Jun 08', score: 62 },
  { date: 'Jun 09', score: 71 },
  { date: 'Jun 10', score: 58 },
];

export const mockLiveFeed: LiveFeedItem[] = [
  { id: 'l1', url: 'https://paypa1-secure.com/signin', threatScore: 91, verdict: 'phishing', timestamp: '2026-06-10T20:18:00Z', source: 'Honeypot', country: 'RU' },
  { id: 'l2', url: 'https://dropbox-share-file.com/download', threatScore: 78, verdict: 'phishing', timestamp: '2026-06-10T20:15:00Z', source: 'User Report', country: 'CN' },
  { id: 'l3', url: 'https://amazon-order-update.info/track', threatScore: 85, verdict: 'phishing', timestamp: '2026-06-10T20:12:00Z', source: 'PhishTank', country: 'US' },
  { id: 'l4', url: 'https://google.com', threatScore: 3, verdict: 'safe', timestamp: '2026-06-10T20:10:00Z', source: 'Auto-Scan', country: 'US' },
  { id: 'l5', url: 'https://apple-id-verify.net/confirm', threatScore: 88, verdict: 'phishing', timestamp: '2026-06-10T20:08:00Z', source: 'User Report', country: 'BR' },
  { id: 'l6', url: 'https://linkedin.com', threatScore: 4, verdict: 'safe', timestamp: '2026-06-10T20:05:00Z', source: 'Auto-Scan', country: 'US' },
  { id: 'l7', url: 'https://crypto-wallet-restore.io/login', threatScore: 95, verdict: 'phishing', timestamp: '2026-06-10T20:02:00Z', source: 'Honeypot', country: 'KP' },
];

export const mockDomainIntel: DomainIntel = {
  domain: 'secure-bank-update.com',
  whois: {
    domain: 'secure-bank-update.com',
    registrar: 'NameCheap, Inc.',
    createdDate: '2026-06-01',
    expiryDate: '2027-06-01',
    ageDays: 9,
    organization: 'Privacy Protection',
    country: 'PA',
  },
  dns: [
    { type: 'A', value: '185.220.101.42', ttl: 300 },
    { type: 'A', value: '185.220.101.43', ttl: 300 },
    { type: 'MX', value: 'mail.secure-bank-update.com', ttl: 3600 },
    { type: 'MX', value: 'mail2.secure-bank-update.com', ttl: 3600 },
    { type: 'NS', value: 'dns1.registrar-servers.com', ttl: 86400 },
    { type: 'NS', value: 'dns2.registrar-servers.com', ttl: 86400 },
    { type: 'TXT', value: 'v=spf1 include:_spf.google.com ~all', ttl: 3600 },
    { type: 'TXT', value: 'google-site-verification=abc123', ttl: 3600 },
  ],
  ssl: {
    issuer: 'Let\'s Encrypt R3',
    subject: 'CN=secure-bank-update.com',
    validFrom: '2026-06-02',
    validTo: '2026-09-02',
    isValid: true,
    daysRemaining: 84,
    signatureAlgorithm: 'SHA-256 with RSA Encryption',
  },
  ipGeo: {
    ip: '185.220.101.42',
    country: 'Netherlands',
    countryCode: 'NL',
    city: 'Amsterdam',
    isp: 'Hostinger International',
    lat: 52.3676,
    lon: 4.9041,
  },
  reputation: {
    trustScore: 12,
    categories: ['Phishing', 'Malware', 'Suspicious'],
    lastSeen: '2026-06-10T20:00:00Z',
  },
  history: [
    { date: '2026-06-01', score: 45, verdict: 'suspicious' },
    { date: '2026-06-03', score: 62, verdict: 'suspicious' },
    { date: '2026-06-05', score: 78, verdict: 'phishing' },
    { date: '2026-06-07', score: 85, verdict: 'phishing' },
    { date: '2026-06-10', score: 94, verdict: 'phishing' },
  ],
};

export const mockBulkResults: BulkResult[] = [
  { id: 'b1', url: 'https://google.com', score: 2, verdict: 'safe', timestamp: '2026-06-10T20:00:00Z' },
  { id: 'b2', url: 'https://paypa1-secure.com', score: 91, verdict: 'phishing', timestamp: '2026-06-10T20:00:00Z' },
  { id: 'b3', url: 'https://github.com', score: 3, verdict: 'safe', timestamp: '2026-06-10T20:00:00Z' },
  { id: 'b4', url: 'https://free-gift-now.xyz', score: 67, verdict: 'suspicious', timestamp: '2026-06-10T20:00:00Z' },
  { id: 'b5', url: 'https://login.microsoftonline.com', score: 5, verdict: 'safe', timestamp: '2026-06-10T20:00:00Z' },
];

export const mockEmailRaw = `Received: from mail-sor-f41.google.com (mail-sor-f41.google.com. [209.85.220.41])
        by mx.google.com with SMTPS id s41sor1234567qwe.12.2026.06.10.18.30.00
        for <user@example.com>
        (Google Transport Security);
        Tue, 10 Jun 2026 18:30:00 -0700 (PDT)
Received: by mail-sor-f41.google.com with SMTP id s41sor1234567qwe.12
        for <user@example.com>; Tue, 10 Jun 2026 18:30:00 -0700 (PDT)
DKIM-Signature: v=1; a=rsa-sha256; c=relaxed/relaxed;
        d=secure-bank-update.com; s=default;
        h=from:to:subject:date;
        bh=abc123def456;
        b=xyz789abc123
From: Security Team <security@secure-bank-update.com>
To: user@example.com
Subject: URGENT: Your account will be suspended in 24 hours
Date: Tue, 10 Jun 2026 18:30:00 -0700
MIME-Version: 1.0
Content-Type: text/html; charset="UTF-8"

<html>
<body>
<h1>Account Verification Required</h1>
<p>Your account has been flagged for unusual activity. Click <a href="https://secure-bank-update.com/login?token=abc123">here</a> to verify immediately.</p>
<p>Failure to verify within 24 hours will result in permanent suspension.</p>
<p>Contact support: <a href="https://secure-bank-update.com/support">support center</a></p>
</body>
</html>`;
