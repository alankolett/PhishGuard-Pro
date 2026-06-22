from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
import asyncio
from urllib.parse import urlparse
from app.models.schemas import URLScanRequest, EmailScanRequest, BulkScanRequest, ScanResult
from app.core.security import get_current_user
from app.db.database import get_db_connection, dictfetchone, get_db_cursor
from app.services.whois_utils import get_whois_info
from app.services.dns_utils import get_dns_records
from app.services.ssl_utils import get_ssl_info
from app.services.apis import check_virustotal, check_safe_browsing
from app.services.analyzer import calculate_threat_score
from app.services.gemini import generate_threat_explanation
from app.services.email_utils import parse_email
from app.services.qr_utils import decode_qr

router = APIRouter()

async def process_url_scan(url: str, user_id: str, scan_type: str = "url") -> ScanResult:
    # 1. Extract domain
    parsed = urlparse(url)
    domain = parsed.netloc or parsed.path

    # 2. Parallel checks (WHOIS, DNS, SSL, APIs)
    loop = asyncio.get_event_loop()
    
    whois_task = loop.run_in_executor(None, get_whois_info, domain)
    dns_task = loop.run_in_executor(None, get_dns_records, domain)
    ssl_task = loop.run_in_executor(None, get_ssl_info, domain)
    vt_task = loop.run_in_executor(None, check_virustotal, url)
    sb_task = loop.run_in_executor(None, check_safe_browsing, url)

    whois_data, dns_data, ssl_data, vt_data, sb_data = await asyncio.gather(
        whois_task, dns_task, ssl_task, vt_task, sb_task
    )

    # 3. Calculate threat score
    threat_info = calculate_threat_score(url, whois_data, ssl_data, vt_data, sb_data)
    
    # 4. Generate AI explanation
    scan_data_for_ai = {
        "url": url,
        "whois": whois_data,
        "ssl": ssl_data,
        "virustotal": vt_data,
        "safe_browsing": sb_data,
        "threat_score": threat_info["score"],
        "reasons": threat_info["reasons"]
    }
    ai_analysis = await loop.run_in_executor(None, generate_threat_explanation, scan_data_for_ai)

    # 5. Save to Database
    db_record = {
        "user_id": user_id,
        "url": url,
        "scan_type": scan_type,
        "threat_score": threat_info["score"],
        "verdict": threat_info["verdict"],
        "whois_data": whois_data,
        "dns_data": dns_data,
        "ssl_data": ssl_data,
        "virustotal_data": vt_data,
        "ai_analysis": ai_analysis
    }
    
    try:
        with get_db_connection() as conn:
            with get_db_cursor(conn) as cur:
                cur.execute(
                    """
                    INSERT INTO scans 
                    (user_id, url, scan_type, threat_score, verdict, whois_data, dns_data, ssl_data, virustotal_data, ai_analysis)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                    RETURNING *
                    """,
                    (
                        user_id,
                        url,
                        scan_type,
                        threat_info["score"],
                        threat_info["verdict"],
                        whois_data,
                        dns_data,
                        ssl_data,
                        vt_data,
                        ai_analysis
                    )
                )
                record = dictfetchone(cur)
        if not record:
            raise Exception("Failed to insert record")
        
        if 'created_at' in record and record['created_at']:
            record['timestamp'] = record['created_at'].isoformat()
        return ScanResult(**record)
    except Exception as e:
        print(f"Error saving to DB: {e}")
        return ScanResult(**db_record)

@router.post("/url", response_model=ScanResult)
async def scan_url(request: URLScanRequest, user_id: str = Depends(get_current_user)):
    return await process_url_scan(request.url, user_id, "url")

@router.post("/email", response_model=ScanResult)
async def scan_email(request: EmailScanRequest, user_id: str = Depends(get_current_user)):
    loop = asyncio.get_event_loop()
    email_data = await loop.run_in_executor(None, parse_email, request.raw_email)
    
    if email_data.get("error"):
        raise HTTPException(status_code=400, detail=email_data["error"])

    urls = email_data.get("urls", [])
    
    url_scans = []
    highest_score = 0
    verdict = "safe"
    
    for url in urls:
        scan_res = await process_url_scan(url, user_id, "email")
        url_scans.append(scan_res)
        if scan_res.threat_score > highest_score:
            highest_score = scan_res.threat_score
            verdict = scan_res.verdict

    prompt_data = {
        "sender": email_data["sender"],
        "subject": email_data["subject"],
        "spf_pass": email_data["spf_pass"],
        "dkim_pass": email_data["dkim_pass"],
        "urgency_detected": email_data["urgency_detected"],
        "urls": [u.url for u in url_scans],
        "highest_url_threat_score": highest_score
    }
    ai_analysis = await loop.run_in_executor(None, generate_threat_explanation, prompt_data)
    
    db_record = {
        "user_id": user_id,
        "url": urls[0] if urls else "No URLs found",
        "scan_type": "email",
        "threat_score": highest_score,
        "verdict": verdict,
        "ai_analysis": ai_analysis
    }
    
    try:
        with get_db_connection() as conn:
            with get_db_cursor(conn) as cur:
                cur.execute(
                    """
                    INSERT INTO scans 
                    (user_id, url, scan_type, threat_score, verdict, ai_analysis)
                    VALUES (%s, %s, %s, %s, %s, %s)
                    RETURNING *
                    """,
                    (
                        user_id,
                        db_record["url"],
                        db_record["scan_type"],
                        db_record["threat_score"],
                        db_record["verdict"],
                        db_record["ai_analysis"]
                    )
                )
                record = dictfetchone(cur)
        if record:
            if 'created_at' in record and record['created_at']:
                record['timestamp'] = record['created_at'].isoformat()
            return ScanResult(**record)
        return ScanResult(**db_record)
    except Exception as e:
        print(f"Error saving to DB: {e}")
        return ScanResult(**db_record)

@router.post("/qr", response_model=ScanResult)
async def scan_qr(file: UploadFile = File(...), user_id: str = Depends(get_current_user)):
    contents = await file.read()
    
    loop = asyncio.get_event_loop()
    url = await loop.run_in_executor(None, decode_qr, contents)
    
    if not url:
        raise HTTPException(status_code=400, detail="Could not decode QR code or no URL found.")
        
    return await process_url_scan(url, user_id, "qr")

@router.post("/bulk", response_model=list[ScanResult])
async def scan_bulk(request: BulkScanRequest, user_id: str = Depends(get_current_user)):
    if len(request.urls) > 20:
        raise HTTPException(status_code=400, detail="Maximum 20 URLs allowed.")
        
    tasks = [process_url_scan(url, user_id, "bulk") for url in request.urls]
    results = await asyncio.gather(*tasks)
    return list(results)

