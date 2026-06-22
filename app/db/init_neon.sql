-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Table: scans
CREATE TABLE IF NOT EXISTS scans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT, -- Changed from UUID REFERENCES auth.users
    url TEXT NOT NULL,
    scan_type TEXT NOT NULL CHECK (scan_type IN ('url', 'email', 'qr', 'bulk')),
    threat_score INTEGER CHECK (threat_score >= 0 AND threat_score <= 100),
    verdict TEXT CHECK (verdict IN ('safe', 'suspicious', 'phishing')),
    whois_data JSONB,
    dns_data JSONB,
    ssl_data JSONB,
    virustotal_data JSONB,
    ai_analysis TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Table: watchlist
CREATE TABLE IF NOT EXISTS watchlist (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT, -- Changed from UUID REFERENCES auth.users
    domain TEXT NOT NULL,
    added_at TIMESTAMPTZ DEFAULT now()
);

-- Note: RLS policies have been removed as this is standard Postgres and we manage auth in the application layer.
