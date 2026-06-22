from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from uuid import UUID

class URLScanRequest(BaseModel):
    url: str

class EmailScanRequest(BaseModel):
    raw_email: str

class BulkScanRequest(BaseModel):
    urls: List[str] = Field(..., max_length=20)

class WatchlistRequest(BaseModel):
    domain: str

class ScanResult(BaseModel):
    id: Optional[UUID] = None
    user_id: Optional[UUID] = None
    url: str
    scan_type: str
    threat_score: int
    verdict: str
    whois_data: Optional[Dict[str, Any]] = None
    dns_data: Optional[Dict[str, Any]] = None
    ssl_data: Optional[Dict[str, Any]] = None
    virustotal_data: Optional[Dict[str, Any]] = None
    ai_analysis: Optional[str] = None
    created_at: Optional[datetime] = None

class WatchlistItem(BaseModel):
    id: UUID
    user_id: UUID
    domain: str
    added_at: datetime

class DomainInfo(BaseModel):
    domain: str
    whois_data: Optional[Dict[str, Any]] = None
    dns_data: Optional[Dict[str, Any]] = None
    ssl_data: Optional[Dict[str, Any]] = None
    ip_geolocation: Optional[Dict[str, Any]] = None
