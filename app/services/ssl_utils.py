import socket
import ssl
from datetime import datetime

def get_ssl_info(domain: str) -> dict:
    try:
        context = ssl.create_default_context()
        with socket.create_connection((domain, 443), timeout=5) as sock:
            with context.wrap_socket(sock, server_hostname=domain) as ssock:
                cert = ssock.getpeercert()
                
                not_before = datetime.strptime(cert['notBefore'], '%b %d %H:%M:%S %Y %Z')
                not_after = datetime.strptime(cert['notAfter'], '%b %d %H:%M:%S %Y %Z')
                
                issuer = dict(x[0] for x in cert['issuer'])
                
                return {
                    "valid": True,
                    "issuer": issuer.get('organizationName', 'Unknown'),
                    "not_before": not_before.isoformat(),
                    "not_after": not_after.isoformat(),
                    "version": ssock.version()
                }
    except Exception as e:
        return {
            "valid": False,
            "error": str(e)
        }
