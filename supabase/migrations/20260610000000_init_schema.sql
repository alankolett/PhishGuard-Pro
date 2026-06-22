-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Table: scans
CREATE TABLE scans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users,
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
CREATE TABLE watchlist (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users,
    domain TEXT NOT NULL,
    added_at TIMESTAMPTZ DEFAULT now()
);

-- Optional: Add RLS policies
ALTER TABLE scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE watchlist ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own scans" ON scans
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own scans" ON scans
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own watchlist" ON watchlist
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert to their own watchlist" ON watchlist
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete from their own watchlist" ON watchlist
    FOR DELETE USING (auth.uid() = user_id);
