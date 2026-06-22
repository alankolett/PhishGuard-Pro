import email
from email import policy
import re
from typing import List, Dict, Any

def parse_email(raw_email: str) -> Dict[str, Any]:
    try:
        msg = email.message_from_string(raw_email, policy=policy.default)
        
        sender = msg.get('From', '')
        reply_to = msg.get('Reply-To', '')
        subject = msg.get('Subject', '')
        
        # Check SPF/DKIM
        auth_results = msg.get('Authentication-Results', '')
        spf_pass = 'spf=pass' in auth_results.lower() if auth_results else None
        dkim_pass = 'dkim=pass' in auth_results.lower() if auth_results else None
        
        # Get body
        body = ""
        if msg.is_multipart():
            for part in msg.walk():
                content_type = part.get_content_type()
                content_disposition = str(part.get("Content-Disposition"))
                
                if content_type == "text/plain" and "attachment" not in content_disposition:
                    try:
                        payload = part.get_payload(decode=True)
                        if payload:
                            body += payload.decode(errors='ignore')
                    except Exception:
                        pass
                elif content_type == "text/html" and "attachment" not in content_disposition:
                    try:
                        payload = part.get_payload(decode=True)
                        if payload:
                            body += payload.decode(errors='ignore')
                    except Exception:
                        pass
        else:
            try:
                payload = msg.get_payload(decode=True)
                if payload:
                    body = payload.decode(errors='ignore')
            except Exception:
                body = str(msg.get_payload())
                
        # Extract URLs
        url_pattern = re.compile(r'https?://(?:[a-zA-Z]|[0-9]|[$-_@.&+]|[!*\\(\\),]|(?:%[0-9a-fA-F][0-9a-fA-F]))+')
        urls = list(set(re.findall(url_pattern, body)))
        
        # Urgency keywords
        urgency_keywords = ['urgent', 'immediate action required', 'account suspended', 'verify your account', 'password expire', 'update payment']
        urgency_detected = any(keyword in body.lower() or keyword in subject.lower() for keyword in urgency_keywords)
        
        return {
            "sender": sender,
            "reply_to": reply_to,
            "subject": subject,
            "spf_pass": spf_pass,
            "dkim_pass": dkim_pass,
            "urls": urls,
            "urgency_detected": urgency_detected,
            "error": None
        }
    except Exception as e:
        return {"error": str(e)}
