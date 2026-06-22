from fastapi import APIRouter, Depends
import asyncio
from app.models.schemas import DomainInfo
from app.core.security import get_current_user
from app.services.whois_utils import get_whois_info
from app.services.dns_utils import get_dns_records
from app.services.ssl_utils import get_ssl_info
from app.services.apis import get_ip_geolocation

router = APIRouter()

@router.get("/{domain}", response_model=DomainInfo)
async def get_domain_info(domain: str, user_id: str = Depends(get_current_user)):
    loop = asyncio.get_event_loop()
    
    whois_task = loop.run_in_executor(None, get_whois_info, domain)
    dns_task = loop.run_in_executor(None, get_dns_records, domain)
    ssl_task = loop.run_in_executor(None, get_ssl_info, domain)
    ip_task = loop.run_in_executor(None, get_ip_geolocation, domain)

    try:
        whois_data, dns_data, ssl_data, ip_data = await asyncio.wait_for(
            asyncio.gather(whois_task, dns_task, ssl_task, ip_task),
            timeout=10.0
        )
    except asyncio.TimeoutError:
        return DomainInfo(
            domain=domain,
            whois_data={"error": "Request timed out"},
            dns_data={"error": "Request timed out"},
            ssl_data={"error": "Request timed out"},
            ip_geolocation={"error": "Request timed out"}
        )
    
    return DomainInfo(
        domain=domain,
        whois_data=whois_data,
        dns_data=dns_data,
        ssl_data=ssl_data,
        ip_geolocation=ip_data
    )
