from datetime import datetime
from urllib.parse import urlparse
import re

def calculate_threat_score(url: str, whois_data: dict, ssl_data: dict, virustotal_data: dict, safe_browsing_data: dict) -> dict:
    score = 0
    reasons = []

    parsed_url = urlparse(url)
    domain = parsed_url.netloc
    if not domain:
        domain = parsed_url.path
        
    # Check if domain is an IP address
    if re.match(r"^(?:[0-9]{1,3}\.){3}[0-9]{1,3}(:\d+)?$", domain):
        score += 20
        reasons.append("IP address used as URL")

    # Domain age < 30 days: +30 points
    if whois_data and "creation_date" in whois_data and whois_data["creation_date"]:
        try:
            creation_date = datetime.fromisoformat(whois_data["creation_date"].split('T')[0])
            age_days = (datetime.now() - creation_date).days
            if age_days < 30:
                score += 30
                reasons.append(f"Domain is very new ({age_days} days old)")
        except Exception:
            pass

    # No SSL or expired SSL: +25 points
    if not ssl_data or not ssl_data.get("valid", False):
        score += 25
        reasons.append("Invalid or missing SSL certificate")
    else:
        # Check expiry
        try:
            not_after = datetime.fromisoformat(ssl_data.get("not_after"))
            if not_after < datetime.now():
                score += 25
                reasons.append("SSL certificate expired")
        except Exception:
            pass

    # VirusTotal flagged: +40 points
    if virustotal_data and virustotal_data.get("malicious_count", 0) > 0:
        score += 40
        reasons.append(f"Flagged by {virustotal_data['malicious_count']} engines on VirusTotal")

    # Safe Browsing flagged
    if safe_browsing_data and not safe_browsing_data.get("is_safe", True):
        score += 50
        reasons.append("Flagged by Google Safe Browsing")

    # Suspicious TLD (.xyz, .tk, .ml, .ga): +15 points
    suspicious_tlds = [".xyz", ".tk", ".ml", ".ga", ".cf", ".gq"]
    if any(domain.endswith(tld) for tld in suspicious_tlds):
        score += 15
        reasons.append("Uses a commonly abused Top Level Domain (TLD)")

    # Many redirects/URL length (proxy for typosquatting / obfuscation in this basic implementation)
    if len(url) > 100:
        score += 10
        reasons.append("Unusually long URL")

    # Cap score at 100
    score = min(score, 100)

    verdict = "safe"
    if score >= 60:
        verdict = "phishing"
    elif score >= 30:
        verdict = "suspicious"

    return {
        "score": score,
        "verdict": verdict,
        "reasons": reasons
    }
