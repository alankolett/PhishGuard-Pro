import requests
from app.core.config import settings

def check_virustotal(url: str) -> dict:
    if not settings.VIRUSTOTAL_API_KEY:
        return {"error": "API key not configured", "malicious_count": 0}
        
    try:
        import base64
        url_id = base64.urlsafe_b64encode(url.encode()).decode().strip("=")
        headers = {"x-apikey": settings.VIRUSTOTAL_API_KEY}
        response = requests.get(f"https://www.virustotal.com/api/v3/urls/{url_id}", headers=headers, timeout=5)
        if response.status_code == 200:
            data = response.json()
            stats = data.get("data", {}).get("attributes", {}).get("last_analysis_stats", {})
            return {
                "malicious_count": stats.get("malicious", 0),
                "suspicious_count": stats.get("suspicious", 0),
                "stats": stats
            }
        return {"error": f"API returned {response.status_code}", "malicious_count": 0}
    except Exception as e:
        return {"error": str(e), "malicious_count": 0}

def check_safe_browsing(url: str) -> dict:
    if not settings.SAFE_BROWSING_API_KEY:
        return {"error": "API key not configured", "is_safe": True}
        
    try:
        api_url = f"https://safebrowsing.googleapis.com/v4/threatMatches:find?key={settings.SAFE_BROWSING_API_KEY}"
        payload = {
            "client": {
                "clientId": "phishguard-pro",
                "clientVersion": "1.0.0"
            },
            "threatInfo": {
                "threatTypes": ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE", "POTENTIALLY_HARMFUL_APPLICATION"],
                "platformTypes": ["ANY_PLATFORM"],
                "threatEntryTypes": ["URL"],
                "threatEntries": [
                    {"url": url}
                ]
            }
        }
        response = requests.post(api_url, json=payload, timeout=5)
        if response.status_code == 200:
            data = response.json()
            matches = data.get("matches", [])
            return {
                "is_safe": len(matches) == 0,
                "matches": matches
            }
        return {"error": f"API returned {response.status_code}", "is_safe": True}
    except Exception as e:
        return {"error": str(e), "is_safe": True}

def get_ip_geolocation(domain: str) -> dict:
    try:
        # Resolve domain to IP first
        import socket
        socket.setdefaulttimeout(5)
        ip = socket.gethostbyname(domain)
        
        # Call ipinfo
        url = f"https://ipinfo.io/{ip}/json"
        if settings.IPINFO_API_KEY:
            url += f"?token={settings.IPINFO_API_KEY}"
            
        response = requests.get(url, timeout=5)
        if response.status_code == 200:
            return response.json()
        return {"error": f"API returned {response.status_code}"}
    except Exception as e:
        return {"error": str(e)}
