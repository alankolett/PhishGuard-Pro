import whois
from datetime import datetime

def get_whois_info(domain: str) -> dict:
    try:
        w = whois.whois(domain)
        creation_date = w.creation_date
        if isinstance(creation_date, list):
            creation_date = creation_date[0]
            
        expiration_date = w.expiration_date
        if isinstance(expiration_date, list):
            expiration_date = expiration_date[0]

        return {
            "registrar": w.registrar,
            "creation_date": creation_date.isoformat() if isinstance(creation_date, datetime) else str(creation_date) if creation_date else None,
            "expiration_date": expiration_date.isoformat() if isinstance(expiration_date, datetime) else str(expiration_date) if expiration_date else None,
            "emails": w.emails
        }
    except Exception as e:
        return {"error": str(e)}
