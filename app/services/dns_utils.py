import dns.resolver

def get_dns_records(domain: str) -> dict:
    records = {"A": [], "MX": [], "TXT": [], "NS": []}
    
    resolver = dns.resolver.Resolver()
    resolver.timeout = 1
    resolver.lifetime = 1

    try:
        answers = resolver.resolve(domain, 'A')
        records["A"] = [rdata.to_text() for rdata in answers]
    except Exception:
        pass

    try:
        answers = resolver.resolve(domain, 'MX')
        records["MX"] = [rdata.to_text() for rdata in answers]
    except Exception:
        pass

    try:
        answers = resolver.resolve(domain, 'TXT')
        records["TXT"] = [rdata.to_text() for rdata in answers]
    except Exception:
        pass

    try:
        answers = resolver.resolve(domain, 'NS')
        records["NS"] = [rdata.to_text() for rdata in answers]
    except Exception:
        pass
        
    return records
